import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { productImageDir } from '@/lib/product-images';

export async function GET(_request: Request, context: RouteContext<'/api/product-images/[filename]'>) {
  const { filename } = await context.params;
  if (!/^[a-f0-9-]{36}\.webp$/.test(filename)) {
    return new Response(null, { status: 404 });
  }
  try {
    const image = await readFile(path.join(productImageDir, filename));
    return new Response(new Uint8Array(image), {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
