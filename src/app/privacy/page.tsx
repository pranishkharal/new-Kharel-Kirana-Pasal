import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, Trash2, Phone, Cookie, FileText } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy, Cookie & Data Notice | New Kharel Kirana Pasal',
  description:
    'How New Kharel Kirana Pasal handles pickup order details, strictly necessary browser storage, and personal data deletion requests.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:py-12 space-y-8">
      <div className="space-y-3 border-b border-stone-300/70 pb-6">
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-[#14532d] px-3.5 py-1 rounded-full text-xs font-extrabold">
          <ShieldCheck className="w-4 h-4" />
          Privacy &amp; Data Protection
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900">
          Privacy Policy &amp; Cookie Notice
        </h1>
        <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
          At <strong>New Kharel Kirana Pasal</strong> (न्यु खरेल किराना पसल), Tulsipur-9, Beluwa, Dang, we collect only the minimum information required to pack your grocery order and verify counter pickup.
        </p>
      </div>

      <section className="bg-[#fdfcf9] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
        <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
          <Lock className="w-5 h-5 text-[#14532d]" />
          1. Data Minimization — What We Collect
        </h2>
        <p className="text-sm text-stone-700 leading-relaxed">
          When you place a Shop Pickup order, we only ask for strictly necessary details:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700">
          <li><strong>Full Name:</strong> So our counter team prepares your order under the right name.</li>
          <li><strong>10-Digit Mobile Phone Number:</strong> For order lookup, confirmation, and counter verification.</li>
          <li><strong>Optional Pickup Notes / Mobile Banking Reference:</strong> Only if you add packing notes or choose QR / Mobile Banking payment verification.</li>
        </ul>
        <p className="text-sm text-stone-700 leading-relaxed">
          We do <strong>not</strong> sell or share your phone number with external advertisers, do not display your full phone number or private notes on public order tracking pages (public tracking masks names and digits), and do not collect home delivery addresses.
        </p>
      </section>

      <section
        id="cookies"
        className="bg-[#fdfcf9] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs scroll-mt-24"
      >
        <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
          <Cookie className="w-5 h-5 text-amber-700" />
          2. Cookies &amp; Browser Storage
        </h2>
        <p className="text-sm text-stone-700 leading-relaxed">
          The customer storefront uses <strong>zero advertising or third-party tracking cookies</strong> and runs no third-party analytics pixels.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700">
          <li>
            <strong>Essential Browser Storage (`localStorage`):</strong> Used strictly to keep items in your Shopping Bag (`nkp_shopping_cart_v1`) and display your own recent order numbers on your device (`nkp_recent_orders_v1`). Clearing browser storage removes these immediately.
          </li>
          <li>
            <strong>Staff Portal Session Cookie:</strong> Protected shop management routes (`/admin`) issue a strictly necessary `HttpOnly` session cookie solely for authorized shop staff authentication.
          </li>
        </ul>
      </section>

      <section className="bg-[#fdfcf9] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
        <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#14532d]" />
          3. Age Eligibility &amp; Communications
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700">
          <li>
            <strong>Household &amp; Adult Shoppers:</strong> This ordering website is intended for adults and household buyers placing store pickup orders. We do not knowingly collect personal profiles from children under age 13 (or applicable local age of consent); minors should browse only with a parent or guardian.
          </li>
          <li>
            <strong>Zero Unsolicited Marketing:</strong> Optional email or phone details are used only when needed for your pickup order or direct inquiry, never for unsolicited promotional lists. If you ever receive any store message in error, reply or call us to opt out immediately.
          </li>
        </ul>
      </section>

      <section
        id="deletion"
        className="bg-[#14532d] text-[#fdfcf9] rounded-3xl p-6 sm:p-8 space-y-4 shadow-md"
        style={{
          backgroundColor: '#14532d',
          backgroundImage: 'linear-gradient(135deg, #14532d 0%, #166534 58%, #115e59 100%)',
        }}
      >
        <h2 className="text-xl font-black text-amber-300 flex items-center gap-2">
          <Trash2 className="w-5 h-5" />
          4. Request Data Access, Correction, or Deletion
        </h2>
        <p className="text-sm text-stone-100 leading-relaxed">
          You may ask to review, update, or remove your saved phone number, name, or notes from active store records at any time (subject only to legal/tax bookkeeping rules for completed paid counter sales).
        </p>
        <div className="bg-[#fdfcf9] text-stone-900 rounded-2xl p-4 sm:p-5 text-sm space-y-1.5">
          <p><strong>Shop:</strong> New Kharel Kirana Pasal (Tulsipur-9, Beluwa, Dang, Nepal)</p>
          <p><strong>Landmark:</strong> Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side</p>
          <p>
            <strong>Phone / WhatsApp for Data Requests:</strong>{' '}
            <a href="tel:9848113881" className="text-[#14532d] font-black hover:underline inline-flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              9848113881
            </a>
          </p>
        </div>
        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/terms"
            className="bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm px-5 py-2.5 rounded-xl transition-colors"
          >
            Read Shop Pickup Terms
          </Link>
          <Link
            href="/shop"
            className="bg-[#fdfcf9] hover:bg-stone-100 text-[#14532d] font-extrabold text-sm px-5 py-2.5 rounded-xl transition-colors"
          >
            Return to Grocery Store
          </Link>
        </div>
      </section>
    </div>
  );
}
