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
          At <strong>New Kharel Kirana Pasal</strong> (न्यु खरेल किराना पसल), Tulsipur-9, Beluwa, Dang, we use the information you provide to prepare pickup orders and respond to feedback.
        </p>
      </div>

      <section className="bg-[#fdfcf9] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xs">
        <h2 className="text-xl font-black text-stone-900 flex items-center gap-2">
          <Lock className="w-5 h-5 text-[#14532d]" />
          1. Data Minimization — What We Collect
        </h2>
        <p className="text-sm text-stone-700 leading-relaxed">
          You can browse, fill your bag and send feedback without an account. At checkout, sign in with Google or a phone account. We store your name and signup date. Google sign-in also gives us your Google account ID and verified email. Google and phone accounts have separate order histories, even if you use the same pickup number. Owners and admins can see registered accounts, including those without orders.
        </p>
        <p className="text-sm text-stone-700 leading-relaxed">
          For phone signup we store your mobile number, name and a salted password hash. You send a signup code from that number to the shop phone. Your carrier’s SMS rate applies. When connected, the phone forwards your sender number and signup message to the shop server over a private connection for automatic matching. An owner or admin can also check the original text if needed. Codes expire after 30 minutes. We clear expired requests on the next database update. Later sign-ins use your number and password.
        </p>
        <p className="text-sm text-stone-700 leading-relaxed">
          We link your account and, if available, your email to your order. Authorized shop staff can see order details to manage pickup, payments and support. We ask for the following details at checkout.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700">
          <li><strong>Full Name:</strong> So our counter team prepares your order under the right name.</li>
          <li><strong>Required Nepal mobile number</strong> for pickup calls, order lookup and counter verification. We use the number you enter at checkout.</li>
          <li><strong>Optional Pickup Notes / Mobile Banking Reference:</strong> Only if you add packing notes or choose QR / Mobile Banking payment verification.</li>
        </ul>
        <p className="text-sm text-stone-700 leading-relaxed">
          Feedback uses your account name when signed in. If Google provides no name, we form a display name from the part of your email before the @ sign. Guests can leave their name blank. We store the name, message, photos or videos and our reply on the shop server. Only the owner and admins can open attachments. Anyone with your private feedback code can read the message and our reply. Keep the code safe.
        </p>
        <p className="text-sm text-stone-700 leading-relaxed">
          We keep your account and order data for returning visits, pickup support and payment records. You can request review or deletion below. We never sell your details to advertisers.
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
          The sign-in page loads Google Identity Services. Google processes sign-in requests and may use cookies under its{' '}
          <a href="https://policies.google.com/privacy" className="underline">privacy policy</a>. Your Google password stays with Google.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700">
          <li>
            <strong>Customer cookies and local storage.</strong> Temporary cookies help verify Google sign-in for ten minutes and connect phone signup to your browser for up to 30 minutes. A protected session cookie keeps you signed in for up to seven days. Sign out to end the session on this browser. Your shopping bag, saved pack names and contents, and storage notice preference stay in this browser until you remove them. Other people using the same browser can see your saved packs.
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
            We use your contact details for account access, orders and support. We never add you to unsolicited marketing lists.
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
          Contact the shop to request access, corrections or deletion of your account, email, phone, feedback or notes. We may need to retain transaction records for bookkeeping.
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
