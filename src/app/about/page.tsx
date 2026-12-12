import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck,
  Store,
  MapPin,
  Clock,
  Phone,
  Heart,
  Award,
  CheckCircle2,
  Users,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      {/* 1. Header Banner */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-3.5 py-1 rounded-full text-xs font-bold">
          <Award className="w-4 h-4 text-amber-600" />
          ९ वर्षभन्दा बढीको गौरवमय सेवा (Over 9+ Years of Trusted Service)
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-stone-900 leading-tight">
          About New Kharel Kirana Pasal
        </h1>
        <p className="text-base sm:text-lg font-bold text-emerald-800">
          न्यु खरेल किराना पसल — तुलसीपुर-९, बेलुवा, दाङ
        </p>
        <p className="text-sm text-stone-600 leading-relaxed">
          दाङको स्थानीय समुदायलाई विगत ९ वर्षदेखि शुद्ध, ताजा र गुणस्तरीय किराना सामानहरू सुपथ मूल्यमा उपलब्ध गराउँदै आएको तपाईंको आफ्नै पारिवारिक पसल।
        </p>
      </div>

      {/* 2. Story & Shop Owners Section */}
      <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-10 shadow-sm space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Owners Portrait */}
          <div className="lg:col-span-5">
            <div className="relative w-full aspect-4/5 rounded-2xl overflow-hidden border-2 border-emerald-100 shadow-md bg-stone-100">
              <Image
                src="/images/owners.webp"
                alt="Owners of New Kharel Kirana Pasal, Tulsipur-9 Beluwa, Dang"
                fill
                className="object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/90 via-stone-950/40 to-transparent p-4 text-white">
                <span className="inline-block bg-amber-400 text-stone-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full mb-1">
                  Founders &amp; Owners
                </span>
                <p className="font-bold text-sm">New Kharel Kirana Pasal</p>
                <p className="text-[11px] text-emerald-300">
                  Tulsipur-9, Beluwa, Dang • 9+ Years Community Service
                </p>
              </div>
            </div>
          </div>

          {/* Heritage Narrative */}
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              Meet the Family Behind Your Local Store
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900">
              हाम्रो यात्रा र स्थानीय समर्पण (Our Heritage)
            </h2>
            <p className="text-sm text-stone-700 leading-relaxed">
              New Kharel Kirana Pasal was established in Tulsipur-9, Beluwa with a simple and clear purpose: to provide our neighborhood families with uncompromised, clean, and honest grocery essentials every single day.
            </p>
            <p className="text-sm text-stone-700 leading-relaxed">
              For more than 9 continuous years, we have personally served local households at our counter near Pateya Khola Pul. From daily Jeera Masino rice and fresh chakki atta to pure Tori ko tel (mustard oil), aromatic spices, and authentic lentils, our shelves are stocked only with staples we trust for our own family.
            </p>
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 text-xs text-emerald-950 space-y-1">
              <p className="font-bold">Personal Counter Assurance (परिवारिक जिम्मेवारी)</p>
              <p className="text-stone-600">
                Every online pickup order is packed and double-checked personally by us before you arrive, ensuring accurate weights and fresh packages.
              </p>
            </div>
          </div>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-stone-100">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm">सही तौल र शुद्धता (Honest Measure & Purity)</h3>
              <p className="text-xs text-stone-500 mt-1">
                Zero adulteration, accurate certified weights, and sealed quality packaging across all grains and oils.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm">सुपथ स्थानीय मूल्य (Fair Community Pricing)</h3>
              <p className="text-xs text-stone-500 mt-1">
                We believe essential food staples should be affordable to every family in our Dang community.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm">आत्मीय सम्बन्ध (Neighborhood Relationships)</h3>
              <p className="text-xs text-stone-500 mt-1">
                More than customers, our visitors are our neighbors and lifelong friends.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm">डिजिटल सुविधा (Modern Convenience)</h3>
              <p className="text-xs text-stone-500 mt-1">
                Now order your grocery list online ahead of time and collect your ready-packed box at our counter.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Physical Shop Details Card */}
      <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg space-y-6">
        <h3 className="text-xl font-bold text-amber-400">
          Visit Us at Our Physical Store
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-stone-300">
          <div className="space-y-1">
            <p className="font-bold text-white flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-400" /> Exact Location:
            </p>
            <p>Tulsipur-9, Beluwa, Dang, Nepal</p>
            <p className="text-stone-400 text-[11px]">
              Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side
            </p>
          </div>

          <div className="space-y-1">
            <p className="font-bold text-white flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-400" /> Counter Timings:
            </p>
            <p>6:30 AM – 7:30 PM (Daily)</p>
            <p className="text-stone-400 text-[11px]">
              (Saturday hours may vary; please call ahead)
            </p>
          </div>

          <div className="space-y-1">
            <p className="font-bold text-white flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-emerald-400" /> Direct Support:
            </p>
            <p className="text-amber-300 font-bold text-sm">9848113881</p>
            <p className="text-stone-400 text-[11px]">
              Available on Mobile & WhatsApp
            </p>
          </div>
        </div>

        <div className="pt-2 flex gap-3">
          <Link
            href="/shop"
            className="bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs py-3 px-6 rounded-xl shadow-md transition-all"
          >
            Browse Products & Order
          </Link>
          <Link
            href="/contact"
            className="bg-stone-800 hover:bg-stone-700 text-white font-semibold text-xs py-3 px-6 rounded-xl border border-stone-700 transition-colors"
          >
            Get Detailed Directions
          </Link>
        </div>
      </div>
    </div>
  );
}
