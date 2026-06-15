import 'server-only';

import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';
import TurndownService from 'turndown';
import { IntakeError, type IntakeResult } from './types';

const FETCH_TIMEOUT_MS = 15_000;
const USER_AGENT =
  'BookmarkFlow/1.0 (local intake; +https://github.com/bookmarkflow)';

function normalizeUrl(input: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    throw new IntakeError('Invalid URL format.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new IntakeError('Only http and https URLs are supported.');
  }

  return parsed;
}

export async function scrapeUrl(url: string): Promise<IntakeResult> {
  const parsedUrl = normalizeUrl(url);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  let html: string;
  try {
    const response = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new IntakeError(`Failed to fetch URL (${response.status} ${response.statusText}).`);
    }

    html = await response.text();
  } catch (error) {
    if (error instanceof IntakeError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new IntakeError('Request timed out while fetching the URL.');
    }
    throw new IntakeError('Failed to fetch URL.');
  } finally {
    clearTimeout(timeout);
  }

  const dom = new JSDOM(html, { url: parsedUrl.toString() });
  const document = dom.window.document;
  const article = new Readability(document).parse();

  const title = article?.title?.trim() || document.title?.trim() || parsedUrl.hostname;
  
  let rawText = '';
  if (article?.content) {
    const turndownService = new TurndownService({ headingStyle: 'atx' });
    rawText = turndownService.turndown(article.content);
  } else {
    rawText = article?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  if (!rawText) {
    throw new IntakeError('No readable text could be extracted from this page.');
  }

  return {
    title,
    rawText,
    source: 'url',
  };
}
