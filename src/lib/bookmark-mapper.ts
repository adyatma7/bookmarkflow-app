import type { Bookmark as PrismaBookmark } from '@/generated/prisma/client';
import type { AiSummary, Bookmark, BookmarkStatus } from '@/types/bookmark';
import { getReadLengthInfo } from './read-length';

export function serializeAiSummary(summary: AiSummary): string {
  return JSON.stringify(summary);
}

export function parseAiSummary(aiSummary: string): AiSummary | null {
  if (!aiSummary.trim()) return null;

  try {
    const parsed = JSON.parse(aiSummary) as AiSummary;
    if (parsed.shortSummary && Array.isArray(parsed.bulletPoints)) {
      return parsed;
    }
  } catch {
    return { shortSummary: aiSummary, bulletPoints: [] };
  }

  return null;
}

export function serializeAiTags(tags: string[]): string {
  return tags.filter(Boolean).join(',');
}

export function parseAiTags(aiTags: string): string[] {
  if (!aiTags.trim()) return [];

  try {
    const parsed = JSON.parse(aiTags);
    if (Array.isArray(parsed)) {
      return parsed.filter((tag): tag is string => typeof tag === 'string');
    }
  } catch {
    return aiTags.split(',').map((tag) => tag.trim()).filter(Boolean);
  }

  return [];
}

export function prismaToUi(record: PrismaBookmark): Bookmark {
  const { readLength, wordCount } = getReadLengthInfo(record.raw_text);

  return {
    id: record.id,
    url: record.url ?? '',
    title: record.title,
    description: record.description,
    status: record.kanban_status as BookmarkStatus,
    readLength,
    wordCount,
    tags: parseAiTags(record.ai_tags),
    aiSummary: parseAiSummary(record.ai_summary),
    createdAt: record.created_at,
    updatedAt: record.created_at,
  };
}
