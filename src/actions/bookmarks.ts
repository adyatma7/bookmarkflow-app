'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import {
  prismaToUi,
  serializeAiSummary,
  serializeAiTags,
} from '@/lib/bookmark-mapper';
import {
  extractPdfText,
  isSupportedImageType,
  ocrImage,
  scrapeUrl,
} from '@/lib/intake';
import { generateInsight } from '@/ai/flows/generate-insight';
import { SAMPLE_BOOKMARKS } from '@/lib/sample-data';
import type { Bookmark, BookmarkStatus } from '@/types/bookmark';

export async function enrichWithAi(
  bookmarkId: string,
  rawText: string,
  settings?: any
): Promise<Bookmark> {
  console.log(`[bookmarks] Enriching bookmark ${bookmarkId}...`);

  const insight = await generateInsight(rawText, settings);

  if (!insight) {
    const record = await prisma.bookmark.findUniqueOrThrow({ where: { id: bookmarkId } });
    return prismaToUi(record);
  }

  const record = await prisma.bookmark.update({
    where: { id: bookmarkId },
    data: {
      ai_summary: serializeAiSummary({
        shortSummary: insight.shortSummary,
        bulletPoints: insight.bulletPoints,
      }),
    },
  });

  console.log('[bookmarks] AI insight saved for bookmark:', bookmarkId);
  return prismaToUi(record);
}

export async function getBookmarks(): Promise<Bookmark[]> {
  const records = await prisma.bookmark.findMany({
    orderBy: { created_at: 'desc' },
  });
  return records.map(prismaToUi);
}

export async function getBookmarkById(id: string): Promise<Bookmark | null> {
  const record = await prisma.bookmark.findUnique({
    where: { id },
  });
  return record ? prismaToUi(record) : null;
}

export async function searchBookmarks(query: string): Promise<Bookmark[]> {
  if (!query.trim()) {
    return getBookmarks();
  }
  
  const searchTerm = `%${query}%`;
  
  // Using raw query for case-insensitive LIKE search in SQLite
  const records = await prisma.$queryRaw`
    SELECT * FROM Bookmark
    WHERE title LIKE ${searchTerm}
       OR description LIKE ${searchTerm}
       OR raw_text LIKE ${searchTerm}
       OR ai_summary LIKE ${searchTerm}
       OR ai_tags LIKE ${searchTerm}
    ORDER BY created_at DESC
  ` as any[];

  // Convert raw records to the format expected by prismaToUi
  // Note: prisma.$queryRaw returns Date objects as strings in SQLite depending on the adapter,
  // so we might need to handle the date conversion if it differs.
  const formattedRecords = records.map(r => ({
    ...r,
    created_at: new Date(r.created_at),
  }));

  return formattedRecords.map(prismaToUi);
}

export async function submitBookmarkUrl(input: {
  url: string;
  status: BookmarkStatus;
  description?: string;
  tags?: string[];
  settings?: any;
}): Promise<Bookmark> {
  console.log('[bookmarks] Submitting URL:', input.url);

  const intake = await scrapeUrl(input.url);
  console.log('[bookmarks] Intake complete:', intake.rawText.length, 'chars');

  const tags = input.tags ?? [];
  const record = await prisma.bookmark.create({
    data: {
      url: input.url,
      title: intake.title,
      description: input.description ?? "",
      raw_text: intake.rawText,
      kanban_status: input.status,
      ai_tags: serializeAiTags(tags),
    },
  });

  const bookmark = await enrichWithAi(record.id, intake.rawText, input.settings);
  revalidatePath('/');
  return bookmark;
}

export async function submitBookmarkFiles(formData: FormData): Promise<Bookmark> {
  const files = formData.getAll('files') as File[];
  const status = formData.get('status') as BookmarkStatus;
  const description = formData.get('description') as string | null;
  const tagsString = formData.get('tags') as string | null;
  const tags = tagsString ? JSON.parse(tagsString) : [];

  const settingsString = formData.get('settings') as string | null;
  const settings = settingsString ? JSON.parse(settingsString) : null;

  if (!files || files.length === 0) {
    throw new Error('No files provided.');
  }

  console.log(`[bookmarks] Submitting ${files.length} file(s) via FormData`);

  let combinedRawText = '';
  let finalTitle = '';

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    let intake;
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      intake = await extractPdfText(buffer, file.name);
    } else if (isSupportedImageType(file.type)) {
      intake = await ocrImage(buffer, file.type, file.name, settings);
    } else {
      throw new Error(`Unsupported file type: ${file.name}`);
    }

    combinedRawText += intake.rawText + '\n\n';
    
    // Use the title of the first file as the bookmark title
    if (i === 0) {
      finalTitle = intake.title;
    }
  }

  combinedRawText = combinedRawText.trim();
  console.log('[bookmarks] Intake complete. Total chars:', combinedRawText.length);

  const record = await prisma.bookmark.create({
    data: {
      title: finalTitle || 'Multi-File Upload',
      description: description ?? "",
      raw_text: combinedRawText,
      kanban_status: status,
      ai_tags: serializeAiTags(tags),
    },
  });

  const bookmark = await enrichWithAi(record.id, combinedRawText, settings);
  revalidatePath('/');
  return bookmark;
}

export async function updateBookmarkStatus(
  id: string,
  status: BookmarkStatus
): Promise<Bookmark> {
  console.log('[bookmarks] Updating status:', id, '->', status);

  const record = await prisma.bookmark.update({
    where: { id },
    data: { kanban_status: status },
  });

  revalidatePath('/');
  return prismaToUi(record);
}

export async function updateBookmarkDetails(
  id: string,
  input: {
    title: string;
    url?: string;
    description: string;
    status: BookmarkStatus;
    tags: string[];
  }
): Promise<Bookmark> {
  console.log('[bookmarks] Updating details:', id);

  const record = await prisma.bookmark.update({
    where: { id },
    data: {
      title: input.title,
      url: input.url,
      description: input.description,
      kanban_status: input.status,
      ai_tags: serializeAiTags(input.tags),
    },
  });

  revalidatePath('/');
  return prismaToUi(record);
}

export async function deleteBookmark(id: string): Promise<void> {
  console.log('[bookmarks] Deleting bookmark:', id);
  await prisma.bookmark.delete({ where: { id } });
  revalidatePath('/');
}

export async function seedSampleBookmarks(): Promise<Bookmark[]> {
  const existing = await prisma.bookmark.count();
  if (existing > 0) {
    console.log('[bookmarks] Skipping seed — database already has records.');
    return getBookmarks();
  }

  console.log('[bookmarks] Seeding sample bookmarks...');

  for (const sample of SAMPLE_BOOKMARKS) {
    await prisma.bookmark.create({
      data: {
        url: sample.url,
        title: sample.title,
        raw_text: sample.description,
        kanban_status: sample.status,
        ai_tags: serializeAiTags(sample.tags),
        ai_summary: serializeAiSummary(sample.aiSummary),
      },
    });
  }

  revalidatePath('/');
  return getBookmarks();
}
