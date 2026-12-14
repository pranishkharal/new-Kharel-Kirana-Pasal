'use client';

import Script from 'next/script';
import Link from 'next/link';
import { ArrowLeft, Smartphone, Store, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import PhoneLogin, { type PhoneSignup } from './PhoneLogin';

interface GoogleButton {
  initialize(options: {
    client_id: string;
    nonce: string;
    callback: (result: { credential: string }) => void;
  }): void;
  renderButton(node: HTMLElement, options: Record<string, string | number>): void;
}

export default function CustomerLogin({ destination }: { destination: '/checkout' | '/track' | '/' }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLDivElement>(null);
  const [config, setConfig] = useState<{ clientId: string; nonce: string }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [signup, setSignup] = useState<PhoneSignup | null>(null);

  // Leave the Google SDK behind when returning to the guest storefront.
  function continueBrowsing() {
    location.replace('/');
  }

  useEffect(() => {
    const panel = dialog.current;
    panel?.showModal();
    const controller = new AbortController();
    fetch('/api/customer?challenge=1', { signal: controller.signal, cache: 'no-store' })
      .then(response => response.json())
      .then(data => {
        if (controller.signal.aborted) return;
        if (data.signedIn) location.replace(destination);
        else if (data.clientId) setConfig(data);
        else setError('Google sign-in is unavailable. You can continue by phone.');
        if (data.signup) setSignup(data.signup);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Could not connect to the shop. Refresh to try again.');
      });
    return () => {
      controller.abort();
      panel?.close();
    };
  }, [destination]);

  async function signIn({ credential }: { credential: string }) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/customer', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      });
      if (!response.ok) throw new Error();
      location.replace(destination);
    } catch {
      setError('Sign-in failed or expired. Refresh the page to try again.');
      setBusy(false);
    }
  }

  function showButton() {
    const google = (window as Window & { google?: { accounts: { id: GoogleButton } } }).google;
    if (!google || !button.current || !config) return;
    google.accounts.id.initialize({ client_id: config.clientId, nonce: config.nonce, callback: signIn });
    google.accounts.id.renderButton(button.current, {
      theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill',
      width: Math.min(360, button.current.clientWidth || 300),
    });
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="login-title"
      aria-describedby="login-details"
      className="market-login"
      onCancel={event => {
        event.preventDefault();
        continueBrowsing();
      }}
    >
      <button type="button" aria-label="Close sign-in" onClick={continueBrowsing}
        className="absolute right-3 top-3 grid size-10 place-items-center rounded-full hover:bg-stone-100 cursor-pointer">
        <X size={19} aria-hidden="true" />
      </button>
      <div hidden={phoneOpen}>
        <span className="market-brand-icon mx-auto"><Store size={24} aria-hidden="true" /></span>
        <p className="mt-4 text-sm font-bold">New Kharel Kirana Pasal</p>
        <h2 id={phoneOpen ? undefined : 'login-title'} className="mt-4 text-3xl font-extrabold tracking-tight">Sign in or sign up</h2>
        <p id={phoneOpen ? undefined : 'login-details'} className="mt-3 text-sm leading-relaxed text-stone-600">
          {destination === '/checkout'
            ? 'Your bag is saved. Sign in to finish your pickup order.'
            : 'Browse freely. Sign in to place pickup orders and track them here.'}
        </p>
        <div className="mt-6 min-h-10">
          <div ref={button} className="flex justify-center" hidden={busy} />
          {config && <Script src="https://accounts.google.com/gsi/client" onReady={showButton} onError={() => setError('Google sign-in could not load. Refresh to try again.')} />}
          {busy && <p role="status">Signing in…</p>}
          {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        </div>
        <button type="button" disabled={busy} onClick={() => setPhoneOpen(true)} className="phone-action mt-3">
          <Smartphone size={17} aria-hidden="true" /> {signup ? 'Finish phone signup' : 'Continue with phone number'}
        </button>
      </div>
      {phoneOpen && <PhoneLogin destination={destination} signup={signup} onSignup={setSignup} back={() => setPhoneOpen(false)} />}
      <button type="button" onClick={continueBrowsing} className="my-3 inline-flex items-center gap-2 px-2 py-3 text-sm font-bold hover:underline cursor-pointer">
        <ArrowLeft size={16} aria-hidden="true" /> Continue browsing
      </button>
      <div className="border-t border-stone-200 pt-4 text-xs leading-relaxed text-stone-600">
        {!phoneOpen && <p>Google shares your name, email and account ID. Phone signup uses one text you send at your carrier’s rate. Use the same sign-in method to see your orders.</p>}
        <div className="flex justify-center gap-5 mt-3 font-bold underline">
          <Link href="/privacy" target="_blank" rel="noopener">Privacy policy</Link>
          <Link href="/terms" target="_blank" rel="noopener">Pickup terms</Link>
        </div>
      </div>
    </dialog>
  );
}
