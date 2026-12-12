'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home, Phone } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled page boundary error:', error?.digest || 'unknown');
  }, [error]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto border border-amber-300">
        <AlertTriangle className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
          Something Went Wrong (पृष्ठ खोल्न समस्या भयो)
        </h1>
        <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
          We encountered a temporary issue loading this page. Your saved shopping bag is safe. Please try again or call our Beluwa shop counter directly.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 bg-[#14532d] hover:bg-[#166534] text-[#fdfcf9] font-extrabold text-sm px-5 py-3 rounded-xl shadow-sm transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>

        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-[#fdfcf9] hover:bg-stone-100 text-stone-900 font-bold text-sm px-5 py-3 rounded-xl border border-stone-300 transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Homepage
        </Link>

        <a
          href="tel:9848113881"
          className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm px-5 py-3 rounded-xl transition-colors"
        >
          <Phone className="w-4 h-4" />
          Call 9848113881
        </a>
      </div>
    </div>
  );
}
