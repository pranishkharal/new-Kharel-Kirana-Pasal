import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Phone,
  MapPin,
  Clock,
  Store,
  ExternalLink,
  ShieldCheck,
  MessageSquare,
  Navigation,
} from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      {/* 1. Page Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-3.5 py-1 rounded-full text-xs font-bold">
          <MapPin className="w-4 h-4 text-emerald-700" />
          Tulsipur-9, Beluwa, Dang
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-stone-900">
          Contact & Store Location
        </h1>
        <p className="text-sm text-stone-600">
          Visit our physical store to collect your orders, or reach out to us directly via phone or WhatsApp.
        </p>
      </div>

      {/* Store Owners Welcome Banner */}
      <div className="bg-[#fdfcf9] rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center gap-5">
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-emerald-200 shrink-0 bg-stone-100">
          <Image
            src="/images/owners.webp"
            alt="Owners of New Kharel Kirana Pasal"
            fill
            className="object-cover object-center"
          />
        </div>
        <div className="space-y-1.5 text-center sm:text-left">
          <span className="inline-block bg-emerald-50 text-[#14532d] text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full border border-emerald-200">
            Shop Owners • 9+ Years Serving You
          </span>
          <h2 className="text-lg sm:text-xl font-black text-stone-900">
            New Kharel Kirana Pasal (न्यु खरेल किराना पसल)
          </h2>
          <p className="text-sm text-stone-700 leading-relaxed max-w-2xl">
            तपाईंको अर्डर तयार गर्न र काउन्टरमा स्वागत गर्न हामी बिहान ६:३० देखि साँझ ७:३० बजेसम्म सधैं तत्पर छौं। पसल आउने बाटो वा सामान सम्बन्धी कुनै जिज्ञासा भए सिधै{' '}
            <a href="tel:9848113881" className="font-bold text-emerald-700 hover:underline">
              9848113881
            </a>{' '}
            मा फोन गर्नुहोस्।
          </p>
        </div>
      </div>

      {/* 2. Contact Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Phone Card */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-stone-900 text-base">Phone & WhatsApp</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Call us anytime during shop hours for stock checks or order assistance.
            </p>
            <p className="text-lg font-black text-emerald-800">9848113881</p>
          </div>

          <div className="space-y-2 pt-2">
            <a
              href="tel:9848113881"
              className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 rounded-xl transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              Direct Phone Call
            </a>
            <a
              href="https://wa.me/9779848113881?text=Namaste%20New%20Kharel%20Kirana%20Pasal,%20I%20have%20an%20inquiry%20regarding%20grocery%20orders."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs py-2.5 rounded-xl border border-emerald-200 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* Counter Hours Card */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-stone-900 text-base">Counter Hours</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Our counter is open for pickup from early morning to evening.
            </p>
            <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/80 space-y-1 text-xs">
              <div className="flex justify-between font-bold text-stone-800">
                <span>Daily Operating Time:</span>
                <span>6:30 AM – 7:30 PM</span>
              </div>
              <p className="text-[11px] text-stone-500">
                *Saturday hours may vary depending on local schedule. Please call ahead to confirm on Saturdays.
              </p>
            </div>
          </div>

          <div className="pt-2 text-xs text-stone-500 flex items-center gap-1.5">
            <Store className="w-4 h-4 text-emerald-600" />
            <span>Fulfillment: Shop Counter Pickup Only</span>
          </div>
        </div>

        {/* Location & Landmark Card */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-stone-900 text-base">Store Address</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Located right in Beluwa with convenient road access.
            </p>
            <div className="bg-blue-50/60 p-3 rounded-xl border border-blue-200/60 text-xs text-blue-950 space-y-1">
              <p className="font-bold">Tulsipur-9, Beluwa, Dang, Nepal</p>
              <p className="text-[11px] leading-relaxed">
                <strong>Specific Landmark:</strong> Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side
              </p>
              <p className="text-[11px] text-blue-900 font-medium">
                (पतेया खोला पुल पछि दोगहरे जाने बाटो, देब्रे तर्फ)
              </p>
            </div>
          </div>

          <div className="pt-2 text-xs text-stone-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Serving Dang Community for 9+ Years</span>
          </div>
        </div>
      </div>

      {/* 3. Detailed Directions Section */}
      <div
        className="bg-[#14532d] text-[#fdfcf9] rounded-3xl p-8 sm:p-10 shadow-lg space-y-6"
        style={{
          backgroundColor: '#14532d',
          backgroundImage: 'linear-gradient(135deg, #14532d 0%, #166534 58%, #115e59 100%)',
        }}
      >
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-amber-400 text-stone-950 px-3 py-1 rounded-full text-xs font-extrabold">
            <Navigation className="w-3.5 h-3.5" />
            Navigation Guide (पसल आउने बाटो)
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#fdfcf9]">
            How to Reach New Kharel Kirana Pasal
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="bg-[#fdfcf9] text-stone-900 p-5 rounded-2xl space-y-2 shadow-sm">
            <span className="font-black text-[#14532d] text-base block">1. From Tulsipur Pulchowk</span>
            <p className="text-stone-700 leading-relaxed">
              Head towards Beluwa via the main Pulchowk route toward Pateya Khola.
            </p>
          </div>

          <div className="bg-[#fdfcf9] text-stone-900 p-5 rounded-2xl space-y-2 shadow-sm">
            <span className="font-black text-[#14532d] text-base block">2. Cross Pateya Khola Bridge</span>
            <p className="text-stone-700 leading-relaxed">
              Immediately after crossing Pateya Khola Pul (पतेया खोला पुल), take the road leading towards Dhakeri/Doghre.
            </p>
          </div>

          <div className="bg-[#fdfcf9] text-stone-900 p-5 rounded-2xl space-y-2 shadow-sm">
            <span className="font-black text-[#14532d] text-base block">3. Immediate Left Hand Side</span>
            <p className="text-stone-700 leading-relaxed">
              New Kharel Kirana Pasal is situated prominently on the left side of the street.
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-emerald-700/60 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-stone-100">
            If you need help finding us while on the road, call directly: <strong className="text-amber-300 font-black">9848113881</strong>
          </p>
          <a
            href="tel:9848113881"
            className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm py-3 px-5 rounded-xl transition-all shadow-md"
          >
            <Phone className="w-4 h-4" />
            Call Shop Now
          </a>
        </div>
      </div>
    </div>
  );
}
