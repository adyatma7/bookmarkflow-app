import 'server-only';

import { ai } from '@/ai/genkit';
import { getOllamaModelId } from '@/ai/model-router';
import { IntakeError } from './types';

/**
 * Max dimensions for GLM-4V-OCR.
 * GLM-4V was trained on images up to ~1120×1120.
 * Sending a 3000px tall screenshot bloats the token count and causes loops.
 * We resize to fit within this box while preserving aspect ratio.
 */
const MAX_SIDE_PX = 1120;

/**
 * Chunk tall images into vertical strips so GLM can handle them page-by-page.
 * Each chunk is MAX_SIDE_PX tall at most.
 */
const CHUNK_HEIGHT_PX = MAX_SIDE_PX;

/**
 * Preprocess the image buffer with sharp:
 * - Resize so neither side exceeds MAX_SIDE_PX (for single images)
 * - Convert to JPEG for smaller payload (GLM handles JPEG fine)
 * Returns { chunks: Buffer[], mimeType: 'image/jpeg' }
 */
async function preprocessImage(
  fileBuffer: Buffer,
  mimeType: string
): Promise<{ chunks: Buffer[]; mime: string }> {
  try {
    const sharp = (await import('sharp')).default;
    const img = sharp(fileBuffer);
    const meta = await img.metadata();

    const w = meta.width ?? 800;
    const h = meta.height ?? 600;

    // If image is within bounds, just convert and return as single chunk
    if (w <= MAX_SIDE_PX && h <= MAX_SIDE_PX) {
      const buf = await img
        .jpeg({ quality: 90 })
        .toBuffer();
      return { chunks: [buf], mime: 'image/jpeg' };
    }

    // Scale down width if too wide first
    const scale = w > MAX_SIDE_PX ? MAX_SIDE_PX / w : 1;
    const scaledW = Math.round(w * scale);
    const scaledH = Math.round(h * scale);

    const resized = sharp(fileBuffer).resize(scaledW, scaledH, { fit: 'inside' });

    // If height after scaling is still tall, chunk it
    if (scaledH > CHUNK_HEIGHT_PX) {
      const chunks: Buffer[] = [];
      let top = 0;
      while (top < scaledH) {
        const chunkH = Math.min(CHUNK_HEIGHT_PX, scaledH - top);
        const chunk = await resized
          .clone()
          .extract({ left: 0, top, width: scaledW, height: chunkH })
          .jpeg({ quality: 90 })
          .toBuffer();
        chunks.push(chunk);
        top += chunkH;
      }
      console.log(`[ocr-glm] Split tall image (${scaledW}×${scaledH}) into ${chunks.length} chunk(s).`);
      return { chunks, mime: 'image/jpeg' };
    }

    // Fits after scaling
    const buf = await resized.jpeg({ quality: 90 }).toBuffer();
    return { chunks: [buf], mime: 'image/jpeg' };
  } catch (err) {
    // If sharp fails (e.g. unsupported format), pass original through untouched
    console.warn('[ocr-glm] sharp preprocessing failed, using raw buffer:', err);
    return { chunks: [fileBuffer], mime: mimeType };
  }
}

/**
 * Validate that the OCR output text is not a hallucination loop.
 * Returns the cleaned text, or throws if invalid.
 */
function validateOcrOutput(raw: string): string {
  // Strip markdown fences the model might wrap around output
  const text = raw.replace(/```[\w]*\n?/g, '').replace(/```/g, '').trim();

  if (!text || text.replace(/\s/g, '').length === 0) {
    throw new Error('GLM-OCR returned empty output.');
  }

  const words = text.split(/\s+/).filter(Boolean);

  // Real word check: count tokens that contain at least one letter or digit.
  // Catches garbage output like ": , : ," which has "words" but no actual content.
  const realWords = words.filter(w => /[a-zA-Z0-9]/.test(w));
  if (realWords.length < 5) {
    throw new Error(
      `GLM-OCR output has only ${realWords.length} real word(s) — likely punctuation garbage or empty recognition.`
    );
  }

  // Ratio-based repetition check: if any single word/token makes up >40% of the output, it's looping.
  // Apply to any output with >5 real words.
  const freq: Record<string, number> = {};
  for (const w of realWords) freq[w.toLowerCase()] = (freq[w.toLowerCase()] ?? 0) + 1;
  const maxFreq = Math.max(...Object.values(freq));
  if (realWords.length > 5 && maxFreq / realWords.length > 0.4) {
    throw new Error(
      `GLM-OCR hallucinated a repetition loop (top token: ${maxFreq}/${realWords.length} words).`
    );
  }

  // Unique word diversity check
  if (realWords.length > 10) {
    const unique = new Set(realWords.map(w => w.toLowerCase()));
    if (unique.size <= 3) {
      throw new Error('GLM-OCR output has too few unique words — likely a loop.');
    }
  }

  return text;
}

/**
 * Run GLM-4V-OCR on a single image buffer chunk.
 * Uses the model's trained trigger prompt: "Text Recognition:"
 */
async function ocrChunk(chunkBuffer: Buffer, mime: string): Promise<string> {
  const base64Data = chunkBuffer.toString('base64');
  const dataUrl = `data:${mime};base64,${base64Data}`;

  const { text } = await ai.generate({
    model: getOllamaModelId('GLM-OCR'),
    // "Text Recognition:" is the exact phrase GLM-4V-OCR was fine-tuned on.
    // Do not rephrase this prompt — the model was specifically trained to respond to it.
    prompt: [
      { text: 'Text Recognition:' },
      { media: { url: dataUrl } },
    ],
    config: {
      temperature: 0,        // deterministic — reduces hallucination
      maxOutputTokens: 2048, // enough for a full page, stops runaway loops
    },
  });

  return validateOcrOutput(text);
}

/**
 * Uses GLM-4V-OCR (via Ollama) to extract text from an image.
 * Preprocesses the image (resize + chunk) before sending to the model.
 */
export async function ocrWithGlm(fileBuffer: Buffer, mimeType: string): Promise<string> {
  try {
    const { chunks, mime } = await preprocessImage(fileBuffer, mimeType);

    const results: string[] = [];
    for (let i = 0; i < chunks.length; i++) {
      if (chunks.length > 1) {
        console.log(`[ocr-glm] OCR chunk ${i + 1}/${chunks.length}...`);
      }
      const chunkText = await ocrChunk(chunks[i], mime);
      results.push(chunkText);
    }

    const combined = results.join('\n\n').trim();
    if (!combined) throw new Error('GLM-OCR produced no usable text across all chunks.');

    return combined;
  } catch (err) {
    console.error('[intake/ocr-glm] Failed:', err);
    throw new IntakeError('GLM-OCR failed to process the image.');
  }
}
