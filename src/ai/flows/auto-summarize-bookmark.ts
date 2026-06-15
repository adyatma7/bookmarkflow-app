'use server';

/**
 * @fileOverview Bookmark summarization via local intake + Ollama insight generation.
 */

import { scrapeUrl } from '@/lib/intake';
import { generateInsight } from '@/ai/flows/generate-insight';
import { z } from 'genkit';

const SummarizeBookmarkInputSchema = z.object({
  url: z.string().describe('The URL of the webpage to summarize.'),
});
export type SummarizeBookmarkInput = z.infer<typeof SummarizeBookmarkInputSchema>;

const SummarizeBookmarkOutputSchema = z.object({
  shortSummary: z.string().describe('A 1-2 sentence summary of the webpage.'),
  bulletPoints: z.array(z.string()).describe('3 key takeaways from the content.'),
  tags: z.array(z.string()).describe('Relevant tags for categorization.'),
});
export type SummarizeBookmarkOutput = z.infer<typeof SummarizeBookmarkOutputSchema>;

export async function summarizeBookmark(
  input: SummarizeBookmarkInput
): Promise<SummarizeBookmarkOutput | null> {
  try {
    console.log('[summarizeBookmark] Scraping URL:', input.url);
    const intake = await scrapeUrl(input.url);
    console.log('[summarizeBookmark] Scraped', intake.rawText.length, 'chars');

    const insight = await generateInsight(intake.rawText);
    if (!insight) return null;

    return {
      shortSummary: insight.shortSummary,
      bulletPoints: insight.bulletPoints,
      tags: [],
    };
  } catch (error) {
    console.error('[summarizeBookmark] Failed:', error);
    return null;
  }
}
