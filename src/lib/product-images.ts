import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { detectImageFormatFromBytes } from './sanitize';

export const productImageDir = path.join(process.cwd(), 'data', 'product-images');

export async function storeProductImage(file: FormDataEntryValue) {
  if (!(file instanceof File) || !file.size || file.size > 5 * 1024 * 1024) {
    throw new Error('Choose a JPG, PNG or WebP image up to 5 MB.');
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!detectImageFormatFromBytes(bytes)) {
    throw new Error('Choose a JPG, PNG or WebP image.');
  }

  let image: Buffer;
  try {
    image = await sharp(bytes, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize(1400, 1400, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    throw new Error('This image could not be read. Try a smaller or different photo.');
  }

  const filename = randomUUID() + '.webp';
  const location = path.join(productImageDir, filename);
  await mkdir(productImageDir, { recursive: true });
  await writeFile(location, image, { flag: 'wx' });
  return {
    url: '/api/product-images/' + filename,
    discard: () => unlink(location),
  };
}
