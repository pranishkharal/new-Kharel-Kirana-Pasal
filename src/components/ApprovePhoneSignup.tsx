'use client';

import { useState, type FormEvent } from 'react';
import { MessageSquareText } from 'lucide-react';

export default function ApprovePhoneSignup({ onApproved }: { onApproved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [approved, setApproved] = useState(false);

  async function handleApproval(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setApproved(false);
    setError('');
    try {
      const response = await fetch('/api/admin/customers', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();
      if (!result.success) {
        setError(result.message || 'Unable to approve signup.');
        return;
      }
      form.reset();
      setApproved(true);
      onApproved();
    } catch {
      setError('Could not reach the shop. Refresh and check customer accounts.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-5 text-sm space-y-3">
      <h2 className="flex items-center gap-2 font-extrabold text-emerald-900">
        <MessageSquareText size={18} aria-hidden="true" /> Approve phone signup
      </h2>
      <p className="text-stone-600">Use the original SMS on the shop phone. Enter the sender shown by the phone and the eight digits after NKP within 30 minutes. Ignore forwarded messages and screenshots.</p>
      <form onSubmit={handleApproval} onChange={() => setApproved(false)} autoComplete="off"
        className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] items-end">
        <label className="grid gap-1 text-xs font-bold">SMS sender
          <input name="phone" type="tel" required maxLength={30} placeholder="98XXXXXXXX"
            className="w-full border border-stone-300 rounded-xl bg-stone-50 px-3 py-2.5 text-sm" />
        </label>
        <label className="grid gap-1 text-xs font-bold">Signup code
          <input name="code" inputMode="numeric" required maxLength={12} placeholder="8 digits"
            className="w-full border border-stone-300 rounded-xl bg-stone-50 px-3 py-2.5 text-sm" />
        </label>
        <button disabled={busy} className="rounded-xl bg-emerald-800 px-5 py-2.5 font-bold text-white cursor-pointer disabled:opacity-60">
          {busy ? 'Checking…' : 'Approve signup'}
        </button>
      </form>
      {approved && <p role="status" className="font-semibold text-emerald-800">Account approved. The customer can sign in now. No reply SMS is needed.</p>}
      {error && <p role="alert" className="text-red-800">{error}</p>}
    </section>
  );
}
