'use client';

import Image from 'next/image';
import { useEffect, useState, type FormEvent } from 'react';
import type { Feedback } from '@/lib/feedback';

function FeedbackCard({ item, onReply }: { item: Feedback; onReply: (updated: Feedback) => void }) {
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      const response = await fetch('/api/admin/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, reply }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || body.message || 'Could not send reply.');
      onReply(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <article className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4 shadow-sm break-words">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">{item.name || 'Anonymous shopper'}</h2>
        <time className="text-xs text-stone-600" dateTime={item.created}>{new Date(item.created).toLocaleString()}</time>
      </div>
      <p className="whitespace-pre-wrap">{item.message}</p>
      {item.media.length > 0 && <div className="flex flex-wrap gap-3">
        {item.media.map((file, index) => {
          const src = '/api/admin/feedback/' + item.id + '/' + file;
          return file.endsWith('.webp') ? (
            <a key={file} href={src} target="_blank" rel="noopener noreferrer">
              <Image unoptimized width={160} height={160} className="size-40 rounded-xl bg-stone-100 object-contain" src={src} alt={'Open customer photo ' + (index + 1)} />
            </a>
          ) : <video key={file} controls playsInline preload="metadata" className="max-w-full w-72 rounded-xl bg-black" src={src} />;
        })}
      </div>}
      {item.reply ? (
        <div className="rounded-xl bg-emerald-50 p-4">
          <h3 className="font-bold text-emerald-900">Shop reply</h3>
          <p className="whitespace-pre-wrap mt-1">{item.reply}</p>
        </div>
      ) : (
        <form onSubmit={send} className="space-y-3">
          <textarea aria-label="Reply to customer" className="w-full rounded-xl border border-stone-300 p-3" placeholder="Write a reply for the customer…" rows={3} maxLength={1500} required disabled={sending} value={reply} onChange={event => setReply(event.target.value)} />
          <button disabled={sending || !reply.trim()} className="rounded-xl bg-emerald-800 text-white px-4 py-2 font-bold disabled:opacity-50">{sending ? 'Sending…' : 'Send reply'}</button>
          {error && <p role="alert" className="text-red-700">{error}</p>}
        </form>
      )}
    </article>
  );
}

export default function FeedbackInbox() {
  const [items, setItems] = useState<Feedback[]>();
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/admin/feedback', { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setItems(data);
          setError(false);
        }
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [refresh]);

  return (
    <div className="max-w-3xl mx-auto space-y-5 text-stone-900 text-sm">
      <div className="flex justify-between gap-3 items-center">
        <h1 className="text-2xl font-extrabold">Customer feedback</h1>
        <button className="text-emerald-800 font-bold" onClick={() => setRefresh(refresh + 1)}>Refresh</button>
      </div>
      <p>Customers can read your reply using their private code on the Feedback page.</p>
      {error ? <p role="alert">Couldn’t load feedback. Try refreshing.</p> : !items ? <p>Loading…</p> : (
        <p className="font-bold">{items.length ? items.filter(item => !item.reply).length + ' awaiting a reply' : 'No feedback yet.'}</p>
      )}
      {items?.map(item => <FeedbackCard key={item.id} item={item} onReply={updated => {
        setItems(current => current?.map(entry => entry.id === updated.id ? updated : entry));
      }} />)}
    </div>
  );
}
