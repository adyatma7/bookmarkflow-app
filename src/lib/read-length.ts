/**
 * @fileOverview Utility for estimating reading length based on text sanitization and word count.
 */

export type ReadLength = 'Short' | 'Medium' | 'Long';

export interface ReadLengthResult {
  readLength: ReadLength;
  wordCount: number;
}

/**
 * Sanitizes text and calculates word count to estimate reading length.
 * 
 * Rules:
 * 1. Trim whitespace.
 * 2. Split by newline.
 * 3. Remove lines shorter than 20 chars or containing mostly symbols/URLs.
 * 4. Join remaining lines.
 * 5. Count words.
 */
export function getReadLengthInfo(text: string | undefined | null): ReadLengthResult {
  if (!text) {
    return { readLength: 'Short', wordCount: 0 };
  }

  // 1. Trim whitespace
  const trimmed = text.trim();
  if (!trimmed) {
    return { readLength: 'Short', wordCount: 0 };
  }

  // 2. Split by newline
  const lines = trimmed.split(/\r?\n/);

  // 3. Filter lines
  const cleanLines = lines.filter(line => {
    const l = line.trim();
    // Rule: shorter than 20 characters
    if (l.length < 20) return false;

    // Rule: Mostly symbols or URLs
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const hasUrl = urlPattern.test(l);
    
    // Check symbol ratio (non-alphanumeric chars vs total)
    const alphanumericCount = l.replace(/[^a-zA-Z0-9]/g, '').length;
    const symbolRatio = (l.length - alphanumericCount) / l.length;
    
    // If it's a URL or more than 40% symbols, exclude it
    if (hasUrl || symbolRatio > 0.4) return false;

    return true;
  });

  // 4. Join remaining lines
  const cleanText = cleanLines.join(' ');

  // 5. Count words (split on whitespace)
  const words = cleanText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Thresholds
  let readLength: ReadLength = 'Short';
  if (wordCount > 600) {
    readLength = 'Long';
  } else if (wordCount >= 200) {
    readLength = 'Medium';
  }

  return { readLength, wordCount };
}
