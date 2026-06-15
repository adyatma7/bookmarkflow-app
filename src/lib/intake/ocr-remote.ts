import 'server-only';

import { IntakeError } from './types';

/**
 * Sends the image buffer to a remote Google Colab / custom API endpoint for OCR.
 * Expects the API to accept a multipart/form-data POST with a "file" field,
 * and return JSON like: { "text": "extracted text here" }
 */
export async function ocrWithRemoteApi(
  fileBuffer: Buffer,
  mimeType: string,
  apiUrl: string
): Promise<string> {
  try {
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: mimeType });
    formData.append('file', blob, 'image.jpg');

    const response = await fetch(apiUrl, {
      method: 'POST',
      body: formData,
      // Short timeout because Colab might be asleep or unreachable
      signal: AbortSignal.timeout(60000), 
    });

    if (!response.ok) {
      throw new Error(`Remote API returned status ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data || typeof data.text !== 'string') {
      throw new Error('Remote API did not return a valid { "text": "..." } JSON structure.');
    }

    const cleanText = data.text.trim();
    if (!cleanText) {
      throw new Error('Remote API returned empty text.');
    }

    return cleanText;
  } catch (err) {
    console.error(`[intake/ocr-remote] Failed to process image with remote API at ${apiUrl}:`, err);
    throw new IntakeError('Remote OCR API failed.');
  }
}
