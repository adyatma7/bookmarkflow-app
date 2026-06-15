import { IntakeError, isSupportedImageType, ocrImage } from '@/lib/intake';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return Response.json({ error: 'Image file is required (field: file).' }, { status: 400 });
    }

    const mimeType = file.type || 'application/octet-stream';
    if (!isSupportedImageType(mimeType)) {
      return Response.json(
        { error: `Unsupported image type: ${mimeType}` },
        { status: 400 }
      );
    }

    console.log('[intake/ocr] Processing image:', file.name, `(${file.size} bytes, ${mimeType})`);

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await ocrImage(buffer, mimeType, file.name);

    console.log('[intake/ocr] Title:', result.title);
    console.log('[intake/ocr] Extracted', result.rawText.length, 'characters');
    console.log('[intake/ocr] Preview:', result.rawText.slice(0, 300));

    return Response.json(result);
  } catch (error) {
    const message = error instanceof IntakeError ? error.message : 'OCR failed.';
    console.error('[intake/ocr] Error:', message);
    return Response.json({ error: message }, { status: 422 });
  }
}
