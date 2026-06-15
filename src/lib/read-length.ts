/**
 * @fileOverview Utility for estimating reading length based on text sanitization and word count.
 */

export type ReadLength = string;

export interface ReadLengthResult {
  readLength: ReadLength;
  wordCount: number;
}

/**
 * Calculates word count and estimated reading time.
 * Assumes an average reading speed of 250 words per minute.
 */
export function getReadLengthInfo(text: string | undefined | null): ReadLengthResult {
  if (!text) {
    return { readLength: '< 1 min', wordCount: 0 };
  }

  // Count alphanumeric words
  const words = text.split(/\s+/).filter(word => /[a-zA-Z0-9]/.test(word));
  const wordCount = words.length;

  const minutes = Math.ceil(wordCount / 250);
  let readLength = '';
  
  if (minutes <= 1) {
    readLength = '< 1 min';
  } else {
    readLength = `${minutes} min`;
  }

  return { readLength, wordCount };
}
