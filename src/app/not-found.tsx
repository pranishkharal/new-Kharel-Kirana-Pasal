import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="inline-flex items-center gap-2 bg-emerald-100 text-[#14532d] px-3.5 py-1 rounded-full text-xs font-extrabold">
        404 • Page Not Found
      </div>

      <h1 className="text-3xl sm:text-4xl font-black text-stone-900">
        Sorry, This Page Could Not Be Found
      </h1>
      <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
        The grocery item or link you opened may have moved. Browse all live in-stock staples from our Tulsipur-9, Beluwa store below.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 bg-[#14532d] hover:bg-[#166534] text-[#fdfcf9] font-extrabold text-sm px-6 py-3 rounded-xl shadow-sm"
        >
          <ShoppingBag className="w-4 h-4" />
          Browse Grocery Store
        </Link>
        <Link
          href="/track"
          className="inline-flex items-center gap-2 bg-[#fdfcf9] hover:bg-stone-100 text-stone-900 font-bold text-sm px-5 py-3 rounded-xl border border-stone-300"
        >
          <Search className="w-4 h-4" />
          Track Order
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-stone-200 hover:bg-stone-300 text-stone-900 font-bold text-sm px-5 py-3 rounded-xl"
        >
          <Home className="w-4 h-4" />
          Home
        </Link>
      </div>
    </div>
  );
}
