import 'server-only';

import Tesseract from 'tesseract.js';
import { IntakeError, type IntakeResult } from './types';
import { ocrWithGlm } from './ocr-glm';

import { ocrWithRemoteApi } from './ocr-remote';

const SUPPORTED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/bmp',
  'image/tiff',
  'image/gif',
]);

export function isSupportedImageType(mimeType: string): boolean {
  return SUPPORTED_IMAGE_TYPES.has(mimeType.toLowerCase());
}

export async function processImageOcr(file: Buffer, mimeType: string, settings: any): Promise<string> {
  // Strategy 1: Remote Colab API (if configured)
  if (settings?.remoteOcrUrl) {
    console.log(`[intake/ocr] Sending image to Remote API: ${settings.remoteOcrUrl}`);
    try {
      const text = await ocrWithRemoteApi(file, mimeType, settings.remoteOcrUrl);
      console.log(`[intake/ocr] Remote API succeeded (${text.split(/\s+/).filter(Boolean).length} words).`);
      return text;
    } catch (err) {
      console.warn('[intake/ocr] Remote API failed, falling back to local OCR:', err);
    }
  }

  // Strategy 2: Local GLM-4V-OCR (if enabled)
  if (settings?.useGlmOcr) {
    console.log('[intake/ocr] Trying local GLM-OCR...');
    try {
      const glmText = await ocrWithGlm(file, mimeType);
      console.log(`[intake/ocr] GLM-OCR succeeded (${glmText.split(/\s+/).filter(Boolean).length} words).`);
      return glmText;
    } catch (err) {
      console.warn('[intake/ocr] GLM-OCR failed, falling back to Tesseract:', err);
    }
  } else {
    console.log('[intake/ocr] Local GLM-OCR is disabled in settings. Skipping.');
  }

  // Strategy 3: Tesseract — fast CPU fallback, great for clean typed text
  console.log('[intake/ocr] Running Tesseract (fallback)...');
  const result = await Tesseract.recognize(file, 'eng', {
    logger: (message) => {
      if (message.status === 'recognizing text') {
        const pct = Math.round((message.progress ?? 0) * 100);
        if (pct % 25 === 0) console.log(`[intake/ocr] Tesseract: ${pct}%`);
      }
    },
  });

  const tesseractText = result.data.text?.trim() ?? '';
  if (!tesseractText) throw new IntakeError('All OCR strategies failed to extract text.');
  return tesseractText;
}

export async function ocrImage(
  file: Buffer,
  mimeType: string,
  filename?: string,
  settings?: any
): Promise<IntakeResult> {
  if (!file.length) {
    throw new IntakeError('Image file is empty.');
  }

  if (!isSupportedImageType(mimeType)) {
    throw new IntakeError(`Unsupported image type: ${mimeType}`);
  }

  let text: string;
  try {
    text = await processImageOcr(file, mimeType, settings);
  } catch (err) {
    console.error('[intake/ocr] All OCR methods failed:', err);
    throw new IntakeError('OCR failed to process the image using all available methods.');
  }

  const rawText = text.replace(/\s+/g, ' ').trim();

  if (!rawText) {
    throw new IntakeError('OCR could not detect any text in the image.');
  }

  const title = filename?.replace(/\.[^.]+$/, '').trim() || 'Scanned Document';

  return {
    title,
    rawText,
    source: 'ocr',
  };
}
