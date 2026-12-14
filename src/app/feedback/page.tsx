'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, ImagePlus, LockKeyhole, Send, X } from 'lucide-react';
import { attachmentError, attachmentHint, feedbackTypes } from '@/lib/feedback';

const field = 'block mt-2 w-full rounded-xl border border-stone-300 bg-white p-3 font-medium text-base';
const action = 'inline-flex items-center justify-center gap-2 rounded-full bg-[#172f23] text-white px-5 py-3 text-sm font-bold disabled:opacity-50';

function Attachment({ file, remove }: { file: File; remove: () => void }) {
  const preview = useCallback((element: HTMLImageElement | HTMLVideoElement | null) => {
    if (!element) return;
    const url = URL.createObjectURL(file);
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <div className="min-w-0 space-y-2">
      {file.type.startsWith('video/') ? (
        <video className="aspect-square w-full rounded-xl bg-black" controls playsInline ref={preview} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- local file preview has no server URL
        <img width={160} height={160} className="aspect-square w-full rounded-xl object-contain bg-stone-100" ref={preview} alt={file.name} />
      )}
      <button type="button" onClick={remove} aria-label={'Remove ' + file.name} className="inline-flex items-center gap-1 text-xs font-bold text-red-800">
        <X size={15} /> Remove
      </button>
    </div>
  );
}

export default function FeedbackPage() {
  const [checking, setChecking] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [accountName, setAccountName] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [result, setResult] = useState<{ message: string; reply?: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const pendingCode = useRef('');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/customer', { signal: controller.signal, cache: 'no-store' })
      .then(response => response.json())
      .then(profile => setAccountName(profile.signedIn ? profile.name || 'Customer' : ''))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  function changeView(lookup: boolean) {
    setChecking(lookup);
    setError('');
    setResult(undefined);
    setSent(false);
    setCopied(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    setResult(undefined);
    try {
      const data = new FormData();
      if (!checking) {
        if (!pendingCode.current) {
          pendingCode.current = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
        }
        data.set('code', pendingCode.current);
        data.set('message', message);
        if (!accountName) data.set('name', name);
        files.forEach(file => data.append('media', file));
      }
      const response = await fetch('/api/feedback', checking ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim().toLowerCase() }),
      } : { method: 'POST', body: data });
      const body = await response.json();
      if (!response.ok) {
        if (response.status === 409) {
          setCode(pendingCode.current);
          pendingCode.current = '';
          changeView(true);
        }
        setError(body.error || 'Please try again.');
      } else if (checking) {
        setResult(body);
      } else {
        setCode(pendingCode.current);
        pendingCode.current = '';
        setSent(true);
        setFiles([]);
        setMessage('');
        setName('');
      }
    } catch {
      setError('Couldn’t connect to the shop. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pt-8 sm:pt-14 pb-28 space-y-6 text-[#172f23]">
      <div>
        <p lang="ne" className="font-bold text-sm text-emerald-800">तपाईंको सुझाव</p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight my-3">How did we do?</h1>
        <p className="text-stone-600">Tell us about a product, your pickup, or something we could improve.</p>
      </div>
      <section className="bg-white p-5 sm:p-8 border border-stone-200 rounded-3xl shadow-sm space-y-5">
        {sent ? (
          <div className="space-y-4" role="status">
            <h2 className="text-xl font-extrabold flex items-center gap-2"><Check /> Feedback sent</h2>
            <p>Save your private code. Return to Feedback and choose Check reply to read our answer. Anyone with this code can read your message and our reply.</p>
            <div className="rounded-xl bg-lime-50 p-4 flex items-center gap-3 flex-wrap">
              <code className="select-all break-all">{code}</code>
              <button type="button" className="inline-flex gap-2 items-center font-bold text-sm" onClick={async () => {
                try {
                  await navigator.clipboard.writeText(code);
                  setCopied(true);
                  setError('');
                } catch {
                  setError('Select the code above to copy it manually.');
                }
              }}><Copy size={16} /> {copied ? 'Copied' : 'Copy code'}</button>
            </div>
            <button type="button" className={action} onClick={() => changeView(true)}>Check reply</button>
          </div>
        ) : (
          <>
            <div className="flex bg-stone-100 p-1 rounded-full">
              {['Leave feedback', 'Check reply'].map((label, index) => (
                <button key={label} type="button" disabled={busy} aria-pressed={checking === Boolean(index)}
                  onClick={() => changeView(Boolean(index))}
                  className="flex-1 rounded-full py-2.5 font-bold text-sm aria-pressed:bg-white aria-pressed:shadow-sm">{label}</button>
              ))}
            </div>
            <form key={String(checking)} onSubmit={submit}>
              <fieldset disabled={busy} className="space-y-5 min-w-0 text-sm font-bold">
                {checking ? (
                  <label className="block">Private feedback code
                    <input required className={field} autoComplete="off" value={code} onChange={event => {
                      setResult(undefined);
                      setCode(event.target.value);
                    }} />
                  </label>
                ) : (
                  <>
                    {accountName ? (
                      <p className="flex items-center gap-2 break-words font-medium text-stone-600">
                        <Check size={17} className="text-emerald-800 shrink-0" />
                        <span>Sending as <strong className="text-emerald-900">{accountName}</strong></span>
                      </p>
                    ) : (
                      <details>
                        <summary className="cursor-pointer font-medium text-stone-600">Add your name (optional)</summary>
                        <input aria-label="Your name" autoComplete="name" className={field} maxLength={80}
                          value={name} onChange={event => setName(event.target.value)} />
                      </details>
                    )}
                    <label className="block">Your feedback
                      <textarea className={field} required maxLength={1500} rows={4} placeholder="What would you like us to know?" value={message} onChange={event => setMessage(event.target.value)} />
                    </label>
                    <label className="flex flex-col items-center text-center gap-2 rounded-2xl p-5 border border-dashed border-emerald-700 bg-emerald-50 cursor-pointer focus-within:ring-2">
                      <ImagePlus /> Add photos or videos
                      <span className="font-medium text-xs">{attachmentHint}</span>
                      <input className="sr-only" type="file" multiple accept={feedbackTypes.join(',')} onChange={event => {
                        const next = [...files, ...Array.from(event.target.files || [])];
                        event.target.value = '';
                        const problem = attachmentError(next);
                        setError(problem);
                        if (!problem) setFiles(next);
                      }} />
                    </label>
                    {files.length > 0 && <div className="grid grid-cols-3 gap-3">
                      {files.map((file, index) => <Attachment key={file.name + file.lastModified + index} file={file} remove={() => {
                        setFiles(files.filter((_, position) => position !== index));
                        setError('');
                      }} />)}
                    </div>}
                    <p className="flex gap-2 font-medium text-stone-600"><LockKeyhole className="shrink-0" size={17} />Only shop admins can view your attachments. Save the code you receive to check our reply.</p>
                  </>
                )}
                <button className={action} disabled={!checking && !message.trim()}>
                  {!checking && <Send size={16} />}{busy ? 'Please wait…' : checking ? 'Check reply' : 'Send feedback'}
                </button>
              </fieldset>
            </form>
            {result && <div className="space-y-3 break-words" role="status">
              <h2 className="font-bold">Your message</h2>
              <p className="whitespace-pre-wrap">{result.message}</p>
              <div className="bg-lime-50 rounded-xl p-4">
                <h2 className="font-bold mb-2">Shop reply</h2>
                <p className="whitespace-pre-wrap">{result.reply || 'Waiting for the shop to reply. Please check again later.'}</p>
              </div>
            </div>}
          </>
        )}
        {error && <p role="alert" className="text-red-800 text-sm">{error}</p>}
      </section>
    </div>
  );
}
