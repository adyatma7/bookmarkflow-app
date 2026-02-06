
'use server';

/**
 * @fileOverview A flow that automatically generates a short summary, bullet points, and tags for a bookmarked webpage.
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
  shortSummary: z.string().describe('A 1-2 sentence summary of the webpage.'),
  bulletPoints: z.array(z.string()).describe('3-5 key takeaways from the content.'),
  tags: z.array(z.string()).describe('3-5 relevant tags for categorization.'),
});
export type SummarizeBookmarkOutput = z.infer<typeof SummarizeBookmarkOutputSchema>;

export async function summarizeBookmark(input: SummarizeBookmarkInput): Promise<SummarizeBookmarkOutput | null> {
  try {
    return await summarizeBookmarkFlow(input);
  } catch (error) {
    console.error('summarizeBookmark failed:', error);
    return null;
  }
}

const summarizeBookmarkPrompt = ai.definePrompt({
  name: 'summarizeBookmarkPrompt',
  input: {schema: SummarizeBookmarkInputSchema},
  output: {schema: SummarizeBookmarkOutputSchema},
  prompt: `You are an expert content analyzer. Analyze the webpage at the following URL: {{{url}}}.
  
  Provide:
  1. A very concise 1-2 sentence summary.
  2. Exactly 3-5 bullet points of key takeaways.
  3. 3-5 relevant lowercase tags for organization.
  
  If you cannot access the URL, provide a generic summary based on the domain or return a graceful failure.`,
});

const summarizeBookmarkFlow = ai.defineFlow(
  {
    name: 'summarizeBookmarkFlow',
    inputSchema: SummarizeBookmarkInputSchema,
    outputSchema: SummarizeBookmarkOutputSchema,
  },
  async input => {
    const {output} = await summarizeBookmarkPrompt(input);
    if (!output) throw new Error('No output from AI');
    return output;
  }
);
