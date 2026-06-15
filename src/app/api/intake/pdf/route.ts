import { IntakeError, extractPdfText } from '@/lib/intake';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return Response.json({ error: 'PDF file is required (field: file).' }, { status: 400 });
    }

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return Response.json({ error: 'Only PDF files are supported.' }, { status: 400 });
    }

    console.log('[intake/pdf] Processing file:', file.name, `(${file.size} bytes)`);

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await extractPdfText(buffer, file.name);

    console.log('[intake/pdf] Title:', result.title);
    console.log('[intake/pdf] Extracted', result.rawText.length, 'characters');
    console.log('[intake/pdf] Preview:', result.rawText.slice(0, 300));

    return Response.json(result);
  } catch (error) {
    const message = error instanceof IntakeError ? error.message : 'PDF extraction failed.';
    console.error('[intake/pdf] Error:', message);
    return Response.json({ error: message }, { status: 422 });
  }
}
