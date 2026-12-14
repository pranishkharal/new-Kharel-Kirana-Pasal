import { attachmentError, maxFeedbackBytes } from '@/lib/feedback';
import { feedbackId, readFeedback, saveFeedback } from '@/lib/feedback-store';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/sanitize';
import { currentCustomer } from '@/lib/customer';
import { isSameOriginRequest } from '@/lib/security';

function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return fail('Please use the shop feedback form.', 403);
  const lookup = request.headers.get('content-type')?.startsWith('application/json');
  const rate = checkRateLimit('feedback:' + lookup + ':' + getClientIp(request), lookup ? 40 : 6, 600_000);
  if (!rate.allowed) return fail('Too many attempts. Try again in ten minutes.', 429);
  const length = Number(request.headers.get('content-length'));
  if (!length || length > (lookup ? 1024 : maxFeedbackBytes + 65536)) {
    return fail('Please keep attachments under 8 MB total.', 413);
  }

  try {
    if (lookup) {
      const { code } = await request.json();
      if (typeof code !== 'string' || !/^[a-f0-9]{32}$/.test(code)) return fail('Check your private code.');
      const item = await readFeedback(feedbackId(code));
      if (!item) return fail('No feedback found. Check your private code.', 404);
      return Response.json({ message: item.message, reply: item.reply }, {
        headers: { 'Cache-Control': 'private, no-store' },
      });
    }

    const data = await request.formData();
    const message = sanitizeText(data.get('message'), 1501);
    const customer = currentCustomer(request);
    const name = customer ? customer.name || 'Customer' : sanitizeText(data.get('name'), 80);
    const code = data.get('code');
    if (!message || message.length > 1500) return fail('Enter a message of up to 1,500 characters.');
    if (typeof code !== 'string' || !/^[a-f0-9]{32}$/.test(code)) return fail('Invalid feedback code.');
    const files = data.getAll('media').filter((file): file is File => file instanceof File);
    const error = attachmentError(files);
    if (error) return fail(error);

    const id = feedbackId(code);
    if (await readFeedback(id)) return fail('This code was already used. Check your reply.', 409);
    const saved = await saveFeedback({ id, name, message, created: new Date().toISOString(), media: [] }, files);
    if (!saved) return fail('We couldn’t read an attachment. Remove it or choose another file.');
    return Response.json({ success: true }, { status: 201 });
  } catch {
    return fail('Unable to process feedback. Please try again.', 500);
  }
}
