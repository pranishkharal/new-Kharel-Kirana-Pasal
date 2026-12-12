'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const CONSENT_STORAGE_KEY = 'nkp_storage_consent_v1';

export default function CookieBanner() {
  const { totalItems } = useCart();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const ack = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!ack) {
        setVisible(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const acknowledge = () => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, new Date().toISOString());
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Storage and privacy notice"
      className={`fixed left-3 right-3 sm:left-4 sm:right-auto sm:max-w-md z-30 transition-all ${
        totalItems > 0 ? 'bottom-24' : 'bottom-3'
      }`}
    >
      <div className="bg-[#fdfcf9] text-stone-900 border border-stone-300 rounded-2xl shadow-xl p-3.5 sm:p-4 flex items-start gap-3 text-xs">
        <Cookie className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="flex-1 space-y-2">
          <p className="text-stone-700 leading-relaxed">
            <strong className="text-stone-900">Essential Storage Only:</strong> We only save your shopping bag on this device — zero tracking or ad cookies.{' '}
            <Link href="/privacy#cookies" className="text-[#14532d] font-bold underline">
              Cookie &amp; Privacy Notice
            </Link>
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={acknowledge}
              className="bg-[#14532d] hover:bg-[#166534] text-[#fdfcf9] font-extrabold px-3.5 py-1.5 rounded-lg transition-colors"
            >
              OK, Got It
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={acknowledge}
          aria-label="Dismiss storage notice"
          className="text-stone-500 hover:text-stone-900 p-1 rounded-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
