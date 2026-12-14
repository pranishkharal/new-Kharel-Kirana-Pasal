'use client';

import { ArrowLeft, Check, Copy, Eye, EyeOff, MessageSquareText } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

export interface PhoneSignup {
  phone: string;
  shop: string;
  code: string;
  expires: number;
}

interface Props {
  destination: string;
  signup: PhoneSignup | null;
  onSignup: (signup: PhoneSignup | null) => void;
  back: () => void;
}

function submitPhone(body: object, signal?: AbortSignal) {
  return fetch('/api/customer/phone', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal,
  });
}

export default function PhoneLogin({ destination, signup, onSignup, back }: Props) {
  const [register, setRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!signup) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function checkApproval() {
      try {
        const response = await submitPhone({ action: 'check' }, controller.signal);
        if (controller.signal.aborted) return;
        if (response.status === 200) {
          location.replace(destination);
          return;
        }
        if (response.status === 410) {
          onSignup(null);
          setRegister(false);
          setError('The signup window closed. If your number was verified, sign in below.');
          return;
        }
        if (response.status !== 202) throw new Error();
        setError('');
      } catch {
        if (controller.signal.aborted) return;
        setError('Reconnecting to the shop. You don’t need to send another text.');
      }
      timer = setTimeout(checkApproval, 6000);
    }
    checkApproval();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [destination, signup, onSignup]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await submitPhone({ ...values, action: register ? 'signup' : 'login' });
      const result = await response.json();
      if (result.success) {
        location.replace(destination);
        return;
      }
      if (result.signup) {
        setCopied(false);
        onSignup(result.signup);
      } else {
        setError(result.message || 'Please try again.');
      }
    } catch {
      setError('Could not connect to the shop. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setRegister(!register);
    setShowPassword(false);
    setError('');
  }

  const message = signup ? 'NKP ' + signup.code : '';

  return (
    <div className="phone-login">
      <button type="button" onClick={back} disabled={busy} className="inline-flex items-center gap-1.5 text-sm font-bold cursor-pointer hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Sign-in options
      </button>
      <h2 id="login-title" className="mt-5 text-2xl font-extrabold tracking-tight">
        {signup ? 'Send one text to the shop' : register ? 'Create a phone account' : 'Sign in with your phone'}
      </h2>
      {signup ? (
        <>
          <p id="login-details" className="mt-2 text-sm text-stone-600">
            From <strong>{signup.phone}</strong>, send the message below to <strong>{signup.shop}</strong>. Choose SMS instead of chat or RCS, then tap Send.
          </p>
          <div className="my-4 flex items-center justify-between gap-2 rounded-2xl bg-white p-4 border border-stone-200">
            <strong className="font-mono text-xl tracking-wide select-all">{message}</strong>
            <button type="button" aria-label={copied ? 'Copied' : 'Copy SMS text'} className="cursor-pointer p-1"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(message);
                  setCopied(true);
                } catch {
                  setError('Select and copy the message above.');
                }
              }}>
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
          <p className="mb-3 text-sm text-stone-700">Your carrier’s SMS rate applies. Send it once and come back here.</p>
          <a className="phone-action" href={'sms:+977' + signup.shop + '?body=' + encodeURIComponent(message)}>
            <MessageSquareText size={17} aria-hidden="true" /> Open SMS app
          </a>
          <p role="status" className="mt-4 text-sm font-bold">Waiting for SMS verification…</p>
          <p className="mt-1 text-sm text-stone-600">
            This code expires at {new Date(signup.expires).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.
            This page will continue automatically when verified. If there’s a delay, contact the shop before sending another text.
          </p>
          <button type="button" className="mt-3 font-bold text-sm underline cursor-pointer" onClick={() => {
            onSignup(null);
            setRegister(false);
            setError('');
          }}>Go to phone sign-in</button>
        </>
      ) : (
        <>
          <p id="login-details" className="mt-2 text-sm text-stone-600">
            {register
              ? 'You’ll send one SMS to verify your number. Your carrier’s rate applies. Future sign-ins use your password.'
              : 'Use your Nepal mobile number and password. No SMS is needed to sign in.'}
          </p>
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            {register && <label>Full name
              <input required name="name" autoComplete="name" maxLength={80} />
            </label>}
            <label>Mobile number
              <input required name="phone" type="tel" autoComplete="username" maxLength={30} placeholder="98XXXXXXXX" />
            </label>
            <div className="relative">
              <label>{register ? 'Create a password' : 'Password'}
                <input key={register ? 'new' : 'current'} required name="password" type={showPassword ? 'text' : 'password'}
                  autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 10 : 1}
                  maxLength={128} placeholder={register ? 'At least 10 characters' : undefined} />
              </label>
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1 bottom-0 grid size-11 place-items-center cursor-pointer text-stone-600"
                onClick={() => setShowPassword(value => !value)}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <button disabled={busy} className="phone-action mt-1">
              {busy ? 'Please wait…' : register ? 'Get signup code' : 'Sign in'}
            </button>
          </form>
          <p className="mt-4 text-sm text-center">
            {register ? 'Already registered? ' : 'New to the shop? '}
            <button type="button" disabled={busy} className="font-bold underline cursor-pointer" onClick={switchMode}>
              {register ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
    </div>
  );
}
