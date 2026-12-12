import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  Store,
  FileText,
  Heart,
  ExternalLink,
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-12 pb-8 border-t border-stone-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
        {/* Col 1: Brand & Credibility */}
        <div className="space-y-4">
          <div className="relative w-52 h-12 bg-white/95 rounded-lg p-1.5 inline-block">
            <Image
              src="/images/logo.svg"
              alt="New Kharel Kirana Pasal"
              fill
              className="object-contain"
            />
          </div>
          <p className="text-stone-400 text-xs leading-relaxed">
            ९ वर्षभन्दा बढीको स्थानीय विश्वसनीयता र निष्ठा। तुलसीपुर-९ बेलुवा, दाङमा सुपथ मूल्यमा गुणस्तरीय चामल, दाल, शुद्ध तेल तथा दैनिक आवश्यक किराना सामानहरूको भरपर्दो पसल।
          </p>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 p-2.5 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Serving our local Dang community for over 9+ continuous years.</span>
          </div>
        </div>

        {/* Col 2: Shop Location & Landmark */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider text-emerald-400">
            Physical Shop Location
          </h4>
          <div className="space-y-2.5 text-xs text-stone-300">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">New Kharel Kirana Pasal</p>
                <p>Tulsipur-9, Beluwa, Dang, Nepal</p>
                <p className="text-stone-400 text-[11px] mt-1 bg-stone-800/80 p-1.5 rounded">
                  <strong>Landmark:</strong> Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side
                  <br />
                  <span className="text-amber-300/90 font-medium">
                    (पतेया खोला पुल पछि दोगहरे जाने बाटो, देब्रे तर्फ)
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-1">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Daily Counter Hours:</p>
                <p>6:30 AM – 7:30 PM</p>
                <p className="text-[11px] text-stone-400">
                  (Saturday hours subject to change, please call ahead)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Col 3: Direct Contact & Pickup Notice */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider text-emerald-400">
            Direct Contact & Pickup
          </h4>
          <div className="space-y-2 text-xs">
            <p className="text-stone-400">
              Order online in seconds and pick up at our counter to avoid waiting:
            </p>
            <div className="bg-stone-800 p-3 rounded-xl border border-stone-700/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-stone-400">Direct Call / WhatsApp:</span>
                <a
                  href="tel:9848113881"
                  className="font-bold text-amber-300 hover:underline flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  9848113881
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-300">Payment:</span>
                <span className="font-semibold text-emerald-400">Cash or Mobile Banking</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-300">Fulfillment:</span>
                <span className="font-semibold text-white">Shop Pickup Only</span>
              </div>
            </div>

            <a
              href="https://wa.me/9779848113881?text=Namaste%20New%20Kharel%20Kirana%20Pasal,%20I%20have%20an%20inquiry%20regarding%20grocery%20orders."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 w-full bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-2 px-3 rounded-lg text-xs transition-colors"
            >
              Chat on WhatsApp (9848113881)
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Col 4: Quick Links & Legal */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider text-emerald-400">
            Quick Links &amp; Policies
          </h4>
          <ul className="space-y-2 text-xs text-stone-200">
            <li>
              <Link href="/shop" className="hover:text-emerald-300 transition-colors">
                Browse All Grocery Items (सबै किराना)
              </Link>
            </li>
            <li>
              <Link href="/track" className="hover:text-emerald-300 transition-colors flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                Track Pickup Order Status
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-emerald-300 transition-colors">
                Our 9+ Years Heritage &amp; Story
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-emerald-300 transition-colors">
                Contact &amp; Directions
              </Link>
            </li>
            <li className="pt-1 border-t border-stone-800">
              <Link href="/privacy" className="hover:text-amber-300 transition-colors font-medium">
                Privacy Policy &amp; Cookie Notice
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-amber-300 transition-colors font-medium">
                Shop Pickup Terms (No Hidden Fees)
              </Link>
            </li>
            <li>
              <Link href="/privacy#deletion" className="hover:text-amber-300 transition-colors">
                Request Data Deletion
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright & Disclaimer Bar */}
      <div className="max-w-7xl mx-auto px-4 pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-300">
        <p>
          © 2026 <strong>New Kharel Kirana Pasal</strong> (न्यु खरेल किराना पसल). All rights reserved. • रु. 0 Hidden Fees • Essential Bag Storage Only
        </p>
        <p className="flex items-center gap-1">
          Made for the local community of Tulsipur-9, Beluwa, Dang <Heart className="w-3 h-3 text-red-500 fill-red-500" />
        </p>
      </div>
    </footer>
  );
}
