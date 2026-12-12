'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function FloatingCartBar() {
  const { totalItems, subtotal, setIsCartOpen } = useCart();
  const pathname = usePathname() || '';

  if (totalItems === 0 || pathname.startsWith('/checkout')) {
    return null;
  }

  return (
    <>
      <div className="h-24" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-3 z-40 px-3 sm:px-4 pointer-events-none">
        <div
          className="pointer-events-auto max-w-4xl mx-auto bg-[#14532d] text-[#fdfcf9] border border-emerald-700/70 rounded-2xl shadow-2xl px-4 py-3 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: '#14532d' }}
        >
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-800 border border-emerald-600/60 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-200 uppercase tracking-wide">
                Pickup Bag • {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
              </p>
              <p className="text-base sm:text-lg font-black text-[#fdfcf9]">
                रु. {subtotal.toLocaleString('en-NP')}
                <span className="ml-2 text-xs font-semibold text-amber-200 underline decoration-amber-300/60 group-hover:text-amber-100">
                  View / Edit
                </span>
              </p>
            </div>
          </button>

          <Link
            href="/checkout"
            className="inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl shadow-md transition-colors shrink-0"
          >
            <span>Review &amp; Pickup</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
