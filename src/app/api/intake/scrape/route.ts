import { IntakeError, scrapeUrl } from '@/lib/intake';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const url = typeof body?.url === 'string' ? body.url.trim() : '';

    if (!url) {
      return Response.json({ error: 'URL is required.' }, { status: 400 });
    }

    console.log('[intake/scrape] Fetching URL:', url);

    const result = await scrapeUrl(url);

    console.log('[intake/scrape] Title:', result.title);
    console.log('[intake/scrape] Extracted', result.rawText.length, 'characters');
    console.log('[intake/scrape] Preview:', result.rawText.slice(0, 300));

    return Response.json(result);
  } catch (error) {
    const message = error instanceof IntakeError ? error.message : 'Scrape failed.';
    console.error('[intake/scrape] Error:', message);
    return Response.json({ error: message }, { status: 422 });
  }
}
