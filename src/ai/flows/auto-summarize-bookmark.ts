'use server';

/**
 * @fileOverview A flow that automatically generates a short summary of a bookmarked webpage using the Google Gemini API.
 *
 * - summarizeBookmark - A function that handles the bookmark summarization process.
 * - SummarizeBookmarkInput - The input type for the summarizeBookmark function.
 * - SummarizeBookmarkOutput - The return type for the summarizeBookmark function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeBookmarkInputSchema = z.object({
  url: z.string().describe('The URL of the webpage to summarize.'),
});
export type SummarizeBookmarkInput = z.infer<typeof SummarizeBookmarkInputSchema>;

const SummarizeBookmarkOutputSchema = z.object({
  summary: z.string().describe('A short summary of the webpage content.'),
});
export type SummarizeBookmarkOutput = z.infer<typeof SummarizeBookmarkOutputSchema>;

export async function summarizeBookmark(input: SummarizeBookmarkInput): Promise<SummarizeBookmarkOutput> {
  return summarizeBookmarkFlow(input);
}

const summarizeBookmarkPrompt = ai.definePrompt({
  name: 'summarizeBookmarkPrompt',
  input: {schema: SummarizeBookmarkInputSchema},
  output: {schema: SummarizeBookmarkOutputSchema},
  prompt: `You are an expert web content summarizer. Please provide a concise summary of the content found at the following URL: {{{url}}}. The summary should be no more than 200 words.`,
});

const summarizeBookmarkFlow = ai.defineFlow(
  {
    name: 'summarizeBookmarkFlow',
    inputSchema: SummarizeBookmarkInputSchema,
    outputSchema: SummarizeBookmarkOutputSchema,
  },
  async input => {
    try {
      const {output} = await summarizeBookmarkPrompt(input);
      return output!;
    } catch (e) {
      console.error('Error summarizing bookmark:', e);
      return {summary: 'Failed to generate summary.'};
    }
  }
);
