import { inbox, saveReply } from '@/lib/feedback-store';
import { requireAdminAuth } from '@/lib/security';
import { sanitizeText } from '@/lib/sanitize';

export async function GET(request: Request) {
  const auth = requireAdminAuth(request, ['owner', 'admin']);
  if ('response' in auth) return auth.response;
  return Response.json(await inbox());
}

export async function POST(request: Request) {
  const auth = requireAdminAuth(request, ['owner', 'admin']);
  if ('response' in auth) return auth.response;
  const body = await request.json();
  const reply = sanitizeText(body.reply, 1501);
  if (typeof body.id !== 'string' || !reply || reply.length > 1500) {
    return Response.json({ error: 'Enter a reply up to 1,500 characters.' }, { status: 400 });
  }
  const item = await saveReply(body.id, reply);
  if (!item) return Response.json({ error: 'Feedback unavailable.' }, { status: 404 });
  if (item.reply !== reply) {
    return Response.json({ error: 'Already answered. Refresh to see the reply.' }, { status: 409 });
  }
  return Response.json(item);
}
