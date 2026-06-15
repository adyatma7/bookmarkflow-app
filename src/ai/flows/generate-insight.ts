'use server';

/**
 * Generates a concise AI insight from extracted raw text using the local Ollama model.
 */

import { ai } from '@/ai/genkit';
import { getActiveModelName, getOllamaModelId } from '@/ai/model-router';
import { z } from 'genkit';

/** Keep input small for 4GB VRAM — phi4-mini handles ~8k chars comfortably, but we'll bump to 32k for multi-page. */
const MAX_INPUT_CHARS = 32_000;

const GenerateInsightInputSchema = z.object({
  rawText: z.string().describe('The extracted text content to analyze.'),
});

const GenerateInsightOutputSchema = z.object({
  shortSummary: z.string().describe('A 1-2 sentence summary of the content.'),
  bulletPoints: z
    .array(z.string())
    .describe('Key bullet points.'),
});

export type GenerateInsightInput = z.infer<typeof GenerateInsightInputSchema>;
export type GenerateInsightOutput = z.infer<typeof GenerateInsightOutputSchema>;

export async function generateInsight(
  rawText: string,
  settings?: any
): Promise<GenerateInsightOutput | null> {
  const trimmed = rawText.trim();
  if (!trimmed) {
    console.error('[generateInsight] Empty rawText provided.');
    return null;
  }

  const text =
    trimmed.length > MAX_INPUT_CHARS
      ? trimmed.slice(0, MAX_INPUT_CHARS)
      : trimmed;

  if (text.length < trimmed.length) {
    console.log(
      `[generateInsight] Truncated input from ${trimmed.length} to ${text.length} chars.`
    );
  }

  // 1. Try Remote API if configured
  if (settings?.remoteInsightUrl) {
    console.log(`[generateInsight] Sending to Remote API: ${settings.remoteInsightUrl}`);
    try {
      const response = await fetch(settings.remoteInsightUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: text }),
        signal: AbortSignal.timeout(60000), // 60s timeout
      });

      if (!response.ok) {
        throw new Error(`Remote API returned status ${response.status}`);
      }

      const data = await response.json();
      if (data?.shortSummary && Array.isArray(data?.bulletPoints)) {
        console.log('[generateInsight] Remote API succeeded.');
        return {
          shortSummary: data.shortSummary,
          bulletPoints: data.bulletPoints,
        };
      } else {
        throw new Error('Remote API returned invalid JSON structure.');
      }
    } catch (error) {
      console.warn('[generateInsight] Remote API failed, falling back to local model:', error);
    }
  }

  // 2. Fallback to Local Genkit Model
  console.log('[generateInsight] Model:', getOllamaModelId());
  console.log('[generateInsight] Active model name:', getActiveModelName());
  console.log('[generateInsight] Input length:', text.length);
  console.log('[generateInsight] Preview:', text.slice(0, 200));

  try {
    const result = await generateInsightFlow({ rawText: text });
    console.log('[generateInsight] Summary:', result.shortSummary);
    console.log('[generateInsight] Bullets:', result.bulletPoints.length);
    return result;
  } catch (error) {
    console.error('[generateInsight] Failed:', error);
    return null;
  }
}

const generateInsightFlow = ai.defineFlow(
  {
    name: 'generateInsightFlow',
    inputSchema: GenerateInsightInputSchema,
    outputSchema: GenerateInsightOutputSchema,
  },
  async (input) => {
    const { text } = await ai.generate({
      model: getOllamaModelId(),
      config: { maxOutputTokens: 400 },
      prompt: `Analyze the following website text. Provide a 1-2 sentence summary and at least 1 key takeaway.
      
      You MUST return your answer as a raw JSON object with exactly this format:
      {
        "shortSummary": "Your concise 1-2 sentence summary here",
        "bulletPoints": ["key point 1"]
      }
      
      CRITICAL: Keep your response extremely concise. Each bullet point MUST be under 15 words.
      Do NOT return the JSON schema definition. Do NOT wrap the response in markdown code blocks. Return ONLY the raw JSON object.
      
      CONTENT:
      ${input.rawText}
      `,
    });

    try {
      const firstBrace = text.indexOf('{');
      const lastBrace = text.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        const jsonBlock = text.slice(firstBrace, lastBrace + 1);
        const parsed = JSON.parse(jsonBlock);
        
        // Handle the edge case where the model returns a JSON schema instead of the actual data
        if (parsed.properties && parsed.properties.shortSummary) {
          const schemaSummary = typeof parsed.properties.shortSummary === 'string' 
            ? parsed.properties.shortSummary 
            : parsed.properties.shortSummary.description;
            
          const schemaBullets = Array.isArray(parsed.properties.bulletPoints)
            ? parsed.properties.bulletPoints
            : (parsed.properties.bulletPoints?.items?.default || parsed.properties.bulletPoints?.default || []);
            
          if (schemaSummary) {
            return {
              shortSummary: schemaSummary,
              bulletPoints: Array.isArray(schemaBullets) ? schemaBullets : []
            };
          }
        }
        
        return {
          shortSummary: parsed.shortSummary || "Summary generated",
          bulletPoints: Array.isArray(parsed.bulletPoints) ? parsed.bulletPoints : []
        };
      }
      throw new Error("No JSON object found");
    } catch (error) {
      console.error("Failed to parse local AI JSON. Falling back to intelligent text extraction. Text was:", text);
      
      // Intelligent Plain Text Fallback
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      const bulletPoints: string[] = [];
      const summaryLines: string[] = [];
      
      for (const line of lines) {
        if (/^[-*]\s/.test(line) || /^\d+\.\s/.test(line)) {
          bulletPoints.push(line.replace(/^[-*\d.]+\s*/, ''));
        } else if (!line.toLowerCase().includes('summary') && !line.toLowerCase().includes('takeaway')) {
          summaryLines.push(line);
        }
      }
      
      const shortSummary = summaryLines.join(' ').trim();
      
      return {
        shortSummary: shortSummary || "Extracted from document.",
        bulletPoints: bulletPoints
      };
    }
  }
);
