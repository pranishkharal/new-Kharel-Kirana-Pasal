import { feedbackFile } from '@/lib/feedback-store';
import { requireAdminAuth } from '@/lib/security';

export async function GET(request: Request, context: RouteContext<'/api/admin/feedback/[id]/[filename]'>) {
  const auth = requireAdminAuth(request, ['owner', 'admin']);
  if ('response' in auth) return auth.response;
  const { id, filename } = await context.params;
  const bytes = await feedbackFile(id, filename);
  if (!bytes) return new Response(null, { status: 404 });
  const type = filename.endsWith('.webp') ? 'image/webp' : filename.endsWith('.mp4') ? 'video/mp4' : 'video/webm';
  const headers = new Headers({
    'Content-Type': type,
    'Cache-Control': 'private, no-store',
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
  });
  const range = request.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/);
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Math.min(Number(range[2]), bytes.length - 1) : bytes.length - 1;
  if (start > end) return new Response(null, { status: 416 });
  if (range) headers.set('Content-Range', `bytes ${start}-${end}/${bytes.length}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(new Uint8Array(bytes.subarray(start, end + 1)), { status: range ? 206 : 200, headers });
}
