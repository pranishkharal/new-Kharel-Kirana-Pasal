import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { detectImageFormatFromBytes } from './sanitize';
import type { Feedback } from './feedback';

const root = path.join(process.cwd(), 'data', 'feedback');
export const validFeedbackId = /^[a-f0-9]{64}$/;

export function feedbackId(code: string) {
  return createHash('sha256').update(code).digest('hex');
}

async function prepareFile(file: File) {
  const bytes = Buffer.from(await file.arrayBuffer());
  if (detectImageFormatFromBytes(bytes)) {
    const data = await sharp(bytes, { limitInputPixels: 50_000_000 })
      .rotate().resize(1800, 1800, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 }).toBuffer();
    return { ext: 'webp', data };
  }
  if (file.type === 'video/mp4' && bytes.toString('ascii', 4, 8) === 'ftyp' &&
      bytes.includes('moov') && bytes.includes('mdat') && bytes.includes('vide')) {
    return { ext: 'mp4', data: bytes };
  }
  if (file.type === 'video/webm' && bytes.toString('hex', 0, 4) === '1a45dfa3' &&
      bytes.subarray(0, 128).includes('webm') && bytes.includes('V_')) {
    return { ext: 'webm', data: bytes };
  }
  throw new Error('Unsupported file');
}

export async function saveFeedback(item: Feedback, files: File[]) {
  const attachments = [];
  try {
    for (const file of files) attachments.push(await prepareFile(file));
  } catch {
    return false;
  }

  // Publish the message and all of its files together.
  const staging = path.join(root, '.pending-' + randomUUID());
  await mkdir(staging, { recursive: true });
  try {
    for (const [index, file] of attachments.entries()) {
      const filename = index + '.' + file.ext;
      await writeFile(path.join(staging, filename), file.data);
      item.media.push(filename);
    }
    await writeFile(path.join(staging, 'message.json'), JSON.stringify(item));
    await rename(staging, path.join(root, item.id));
    return true;
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

export async function readFeedback(id: string): Promise<Feedback | null> {
  if (!validFeedbackId.test(id)) return null;
  const dir = path.join(root, id);
  let item: Feedback;
  try {
    item = JSON.parse(await readFile(path.join(dir, 'message.json'), 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
  try {
    item.reply = await readFile(path.join(dir, 'reply', 'text'), 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  return item;
}

export async function inbox() {
  await mkdir(root, { recursive: true });
  const ids = (await readdir(root)).filter(id => validFeedbackId.test(id));
  const items = await Promise.all(ids.map(readFeedback));
  return items.filter((item): item is Feedback => !!item)
    .sort((a, b) => Number(!!a.reply) - Number(!!b.reply) || b.created.localeCompare(a.created));
}

export async function saveReply(id: string, reply: string) {
  const item = await readFeedback(id);
  if (!item || item.reply) return item;
  const dir = path.join(root, id);
  const pending = path.join(dir, '.reply-' + randomUUID());
  await mkdir(pending);
  try {
    await writeFile(path.join(pending, 'text'), reply);
    await rename(pending, path.join(dir, 'reply'));
  } catch (error) {
    if (!(await readFeedback(id))?.reply) throw error;
  } finally {
    await rm(pending, { recursive: true, force: true });
  }
  return readFeedback(id);
}

export async function feedbackFile(id: string, filename: string) {
  const item = await readFeedback(id);
  if (!item?.media.includes(filename)) return null;
  return readFile(path.join(root, id, filename));
}
