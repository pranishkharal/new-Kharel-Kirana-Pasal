'use client';

import { useState } from 'react';
import { Smartphone } from 'lucide-react';

export interface ReceiverStatus {
  phone: string;
  endpoint?: string;
  paired: boolean;
  lastReceived?: string;
}

export default function SmsReceiverSetup({ status, onChange }: {
  status: ReceiverStatus;
  onChange: (receiver: ReceiverStatus) => void;
}) {
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function configure(action: 'pair' | 'disconnect') {
    if (status.paired && !confirm('This will disable the current phone key immediately. Continue?')) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/customers', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Could not update the connection.');
      setSecret(result.key || '');
      onChange(result.receiver);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
      <h2 className="flex items-center gap-2 font-extrabold"><Smartphone size={18} /> Automatic SMS verification</h2>
      <p className="mt-2">{status.lastReceived
        ? 'Last signup or test SMS received on ' + new Date(status.lastReceived).toLocaleString() + '.'
        : status.paired ? 'Key created. Waiting for the first signup or test SMS.'
        : 'Connect the shop phone once to approve matching signups automatically.'}</p>
      <details className="mt-3">
        <summary className="cursor-pointer font-bold">Connect Android phone {status.phone}</summary>
        <ol className="list-decimal space-y-3 pl-5 mt-4 leading-relaxed break-words">
          <li>Use a dedicated shop Android with this SIM. Connect it to the same private Tailscale network as the shop computer. Keep both online.</li>
          <li>On the shop computer, keep the site running on port 3011. Start <code>npm run sms:bridge</code> once per session and follow the Tailscale Serve prompt. Keep the terminal open. After Serve is enabled, use the private receiver address below.
            {status.endpoint
              ? <code className="block bg-white rounded p-2 mt-1 break-all select-all">{status.endpoint}</code>
              : <strong> Refresh after starting the receiver to see the address.</strong>}
          </li>
          <li>In <a className="underline" href="https://llamalab.com/automate/" target="_blank" rel="noopener">Automate</a>, create a flow. Connect Flow beginning to SMS received. Select the shop SIM, leave the sender filter open, and save the phone number output as <code>sender</code> and message as <code>msg</code>.</li>
          <li>Add Expression true with this filter. Loop NO back to SMS received. Only YES goes to HTTP request.
            <code className="block bg-white rounded p-2 mt-1 break-all select-all">{'matches(msg, "NKP ([0-9]\\{8}|TEST)") != null'}</code>
          </li>
          <li>Choose POST with the private address from step 2, content type <code>application/json</code>. Turn off redirects and keep certificate checks enabled. Use expression mode for the request body and headers.
            <code className="block bg-white rounded p-2 mt-1 break-all select-all">{'jsonEncode({"sender": sender, "message": msg})'}</code>
            <code className="block bg-white rounded p-2 mt-1 break-all select-all">{'{"Authorization": "Bearer ' + (secret || 'YOUR_KEY') + '"}'}</code>
            <div className="flex gap-3 mt-3 flex-wrap">
              <button type="button" disabled={busy} className="rounded-lg bg-emerald-900 px-3 py-2 text-white font-bold cursor-pointer" onClick={() => configure('pair')}>
                {status.paired ? 'Replace key' : 'Create phone key'}
              </button>
              {secret && <button type="button" className="font-bold underline" onClick={() => setSecret('')}>Hide key</button>}
              {status.paired && <button type="button" disabled={busy} className="text-red-800 font-bold underline" onClick={() => configure('disconnect')}>Disconnect</button>}
            </div>
            {secret && <p className="font-bold mt-1">Copy the complete header above to the shop phone now. Keep it private. Anyone with this key can approve signups.</p>}
            {error && <p role="alert" className="text-red-800">{error}</p>}
          </li>
          <li>Loop HTTP request back to SMS received. Use Failure catch to return to SMS received after a connection error. Start the flow and grant receive-SMS permission. Send <code>NKP TEST</code> from another Nepal number by SMS, then refresh here to check the time. Carrier rates apply. No reply text is sent.</li>
        </ol>
      </details>
    </section>
  );
}
