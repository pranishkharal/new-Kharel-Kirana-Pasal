'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function FloatingCartBar() {
  const { totalItems, subtotal, isCartOpen, setIsCartOpen } = useCart();
  const pathname = usePathname() || '';

  if (totalItems === 0 || isCartOpen || pathname.startsWith('/checkout')) {
    return null;
  }

  return (
    <>
      <div className="h-28" aria-hidden="true" />
      <div className="fixed bottom-3 right-3 left-3 sm:left-auto sm:right-5 sm:max-w-md z-40 pointer-events-none">
        <div
          className="pointer-events-auto w-full bg-[#114B2F] text-[#FFFDF9] border border-emerald-700/70 rounded-2xl shadow-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3"
          style={{ backgroundColor: '#114B2F' }}
        >
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2.5 sm:gap-3 text-left group min-w-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-800 border border-emerald-600/60 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-emerald-200 uppercase tracking-wide truncate">
                <span className="hidden sm:inline">Pickup </span>Bag • {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
              </p>
              <p className="text-sm sm:text-lg font-black text-[#FFFDF9] truncate">
                रु. {subtotal.toLocaleString('en-NP')}
                <span className="ml-2 text-xs font-semibold text-amber-200 underline decoration-amber-300/60 group-hover:text-amber-100">
                  Edit
                </span>
              </p>
            </div>
          </button>

          <Link
            href="/checkout"
            prefetch={false}
            className="inline-flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs sm:text-sm px-3.5 sm:px-5 py-2.5 rounded-xl shadow-md transition-colors shrink-0"
          >
            <span>Review &amp; Pickup</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
