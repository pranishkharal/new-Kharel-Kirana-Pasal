import React from 'react';
import Link from 'next/link';
import { Store, Coins, CheckCircle2, Phone, FileText } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shop Pickup Terms & Policies | New Kharel Kirana Pasal',
  description:
    'Official shop pickup terms, counter payment transparency, and cancellation notice for New Kharel Kirana Pasal, Beluwa, Dang.',
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:py-12 space-y-8">
      <div className="space-y-3 border-b border-stone-300/70 pb-6">
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-[#14532d] px-3.5 py-1 rounded-full text-xs font-extrabold">
          <FileText className="w-4 h-4" />
          Shop Terms &amp; Transparency
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900">
          Shop Pickup Terms &amp; Policies
        </h1>
        <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
          Clear, simple neighborhood store rules for ordering groceries online and collecting them from <strong>New Kharel Kirana Pasal</strong>, Tulsipur-9, Beluwa, Dang.
        </p>
        <p className="text-sm text-stone-700">
          Browse and add groceries to your bag for free. To place a pickup order, sign in with Google or your phone number at checkout and provide a reachable 10-digit Nepal mobile number. We link each order to your account as described in our <Link href="/privacy" className="underline">privacy policy</Link>.
          {' '}To create a phone account, send one SMS from your own number. We match the sender and code to verify your signup. Your mobile plan determines the cost of sending a text. The shop charges no signup fee. Use your password for later phone sign-ins.
        </p>
      </div>

      <section className="bg-[#fdfcf9] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-3 shadow-xs">
        <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
          <Store className="w-5 h-5 text-[#14532d]" />
          1. Shop Pickup Fulfillment Only
        </h2>
        <p className="text-sm text-stone-700 leading-relaxed">
          This website currently operates on a <strong>Shop Pickup Only</strong> basis. Home delivery is not offered at checkout. Orders are prepared for in-person collection at our counter: Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side (Daily 6:30 AM – 7:30 PM; Saturday hours may vary).
        </p>
      </section>

      <section className="bg-[#fdfcf9] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-3 shadow-xs">
        <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
          <Coins className="w-5 h-5 text-amber-700" />
          2. Transparent NPR Pricing &amp; Zero Hidden Fees
        </h2>
        <p className="text-sm text-stone-700 leading-relaxed">
          All product totals are recalculated server-side in Nepali Rupees (रु.) using live store catalog pricing. We charge <strong>रु. 0 extra online handling, packing, or service fees</strong>. Prices shown at checkout match what is settled at the counter.
        </p>
      </section>

      <section className="bg-[#fdfcf9] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-3 shadow-xs">
        <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-[#14532d]" />
          3. Inspection, Payment &amp; Order Cancellation / Changes
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-stone-700">
          <li>
            <strong>Cash at Shop Counter:</strong> Show your unique order number at the counter, inspect your packed groceries in person, and pay cash upon satisfaction.
          </li>
          <li>
            <strong>Mobile Banking / QR Verification:</strong> If paying via shop QR/bank transfer, authorized staff manually verify receipt in the shop account before final handover.
          </li>
          <li>
            <strong>Cancellations &amp; Stock Adjustments:</strong> You may modify or cancel an uncollected order free of charge before pickup by calling{' '}
            <a href="tel:9848113881" className="font-bold text-[#14532d] hover:underline">
              9848113881
            </a>
            . All post-pickup exchanges follow in-person counter inspection by shop management.
          </li>
        </ul>
      </section>

      <div className="bg-[#ebe6dc] border border-stone-300/70 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-sm text-stone-800">
          <p className="font-black text-stone-900">Questions about your order or privacy?</p>
          <p className="text-stone-700">Call our shop counter directly at 9848113881.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/privacy"
            className="bg-[#fdfcf9] hover:bg-stone-100 border border-stone-300 text-stone-900 font-bold text-sm px-4 py-2.5 rounded-xl"
          >
            Privacy &amp; Cookie Notice
          </Link>
          <Link
            href="/shop"
            className="bg-[#14532d] hover:bg-[#166534] text-[#fdfcf9] font-extrabold text-sm px-5 py-2.5 rounded-xl flex items-center gap-1.5"
          >
            <Phone className="w-4 h-4 hidden" />
            Browse Store
          </Link>
        </div>
      </div>
    </div>
  );
}
