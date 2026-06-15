import 'server-only';

import { PDFParse } from 'pdf-parse';
import { IntakeError, type IntakeResult } from './types';

/** Minimum chars to consider a PDF as having embedded digital text. */
export const MIN_DIGITAL_PDF_CHARS = 50;

async function parsePdfBuffer(buffer: Buffer) {
  const parser = new PDFParse({ data: buffer });
  try {
    const [textResult, infoResult] = await Promise.all([
      parser.getText(),
      parser.getInfo(),
    ]);
    return {
      text: textResult.text,
      info: infoResult.info as { Title?: string } | undefined,
    };
  } finally {
    await parser.destroy();
  }
}

export async function extractPdfText(
  file: Buffer,
  filename?: string
): Promise<IntakeResult> {
  if (!file.length) {
    throw new IntakeError('PDF file is empty.');
  }

  let parsed: Awaited<ReturnType<typeof parsePdfBuffer>>;
  try {
    parsed = await parsePdfBuffer(file);
  } catch (err) {
    console.error('[intake/extract-pdf] Failed to parse PDF:', err);
    throw new IntakeError('Failed to parse PDF. The file may be corrupted or password-protected.');
  }

  let rawText = parsed.text?.replace(/\s+/g, ' ').trim() ?? '';

  if (rawText.length < MIN_DIGITAL_PDF_CHARS) {
    throw new IntakeError(
      'PDF contains little or no embedded text. It appears to be scanned. Please convert the PDF to images and upload the images directly to use GLM-OCR.'
    );
  }

  const title =
    parsed.info?.Title?.trim() ||
    filename?.replace(/\.pdf$/i, '').trim() ||
    'Untitled PDF';

  return {
    title,
    rawText,
    source: 'pdf',
  };
}
