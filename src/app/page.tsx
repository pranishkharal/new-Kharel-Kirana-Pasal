import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck,
  Store,
  Clock,
  MapPin,
  Phone,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  PackageCheck,
  Coins,
  ChevronRight,
} from 'lucide-react';
import { getCategories, getProducts, getShopSettings } from '@/lib/data-store';
import ProductCard from '@/components/ProductCard';
import QuickBundles from '@/components/QuickBundles';
import { getCategoryVisual } from '@/components/CategoryIcon';


export default async function HomePage() {
  const settings = await getShopSettings();
  const categories = await getCategories();
  const featuredProducts = await getProducts({ featuredOnly: true });
  const allStaples = await getProducts({ inStockOnly: true });

  return (
    <div className="space-y-10 sm:space-y-14 pb-12">
      {/* 1. HERO SECTION */}
      <section
        className="relative overflow-hidden bg-[#114B2F] text-[#FFFDF9] pt-7 pb-9 sm:pt-10 sm:pb-12 shadow-md"
        style={{
          backgroundColor: '#114B2F',
          backgroundImage: 'linear-gradient(135deg, #114B2F 0%, #17603C 58%, #115E59 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 bg-[#0c3b1e] border border-emerald-500/60 px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-amber-200">
                <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                <span>9+ Years Serving Tulsipur-9, Beluwa Community</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-[#fdfcf9]">
                Fresh &amp; Trusted <br className="hidden sm:inline" />
                <span className="text-emerald-200">Nepali Groceries</span>{' '}
                <span className="text-amber-300 block sm:inline font-black text-2xl sm:text-5xl lg:text-6xl">
                  at Fair Prices
                </span>
              </h1>

              <p className="text-stone-100 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
                तुलसीपुर-९ बेलुवा, दाङमा ९ वर्षदेखि तपाईंको दैनिक भान्साको भरपर्दो साथी। शुद्ध चामल, दाल, तोरीको तेल, चक्की आटा, मसला तथा दैनिक उपभोग्य किराना सामानहरू अनलाइन रोज्नुहोस् र पसलको काउन्टरबाट तुरुन्त बुझ्नुहोस्।
              </p>

              {/* Key Highlights Tags */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 text-xs sm:text-sm font-semibold">
                <span className="bg-[#0c3b1e] text-[#fdfcf9] px-3.5 py-2 rounded-xl border border-emerald-600/60 flex items-center gap-2">
                  <Store className="w-4 h-4 text-amber-300 shrink-0" />
                  Shop Pickup Only
                </span>
                <span className="bg-[#0c3b1e] text-[#fdfcf9] px-3.5 py-2 rounded-xl border border-emerald-600/60 flex items-center gap-2">
                  <Coins className="w-4 h-4 text-emerald-300 shrink-0" />
                  Cash &amp; QR at Counter
                </span>
                <span className="bg-[#0c3b1e] text-[#fdfcf9] px-3.5 py-2 rounded-xl border border-emerald-600/60 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-300 shrink-0" />
                  6:30 AM – 7:30 PM
                </span>
              </div>

              {/* Call to Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  href="/shop"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm sm:text-base px-6 py-3.5 rounded-xl shadow-lg transition-all active:scale-95"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Browse Grocery Store (सामान रोज्नुहोस्)
                </Link>

                <Link
                  href="/track"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#fdfcf9] hover:bg-stone-100 text-[#14532d] font-extrabold text-sm sm:text-base px-5 py-3.5 rounded-xl shadow-md transition-colors"
                >
                  Track Pickup Order
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Hotline Phone callout */}
              <div className="pt-2 text-sm text-emerald-100 flex items-center justify-center lg:justify-start gap-2 font-medium">
                <span>Direct Shop Support:</span>
                <a
                  href="tel:9848113881"
                  className="font-black text-amber-300 hover:underline flex items-center gap-1.5 text-base"
                >
                  <Phone className="w-4 h-4" />
                  9848113881
                </a>
              </div>
            </div>

            {/* Right Card / Solid High-Contrast Counter Summary */}
            <div className="lg:col-span-5">
              <div className="bg-[#fdfcf9] text-stone-900 border-2 border-emerald-200 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-stone-200 pb-4 gap-3">
                  <div>
                    <h3 className="font-black text-stone-900 text-lg sm:text-xl">
                      {settings.shop_name || 'New Kharel Kirana Pasal'}
                    </h3>
                    <p className="text-[#14532d] text-xs sm:text-sm font-bold">
                      {settings.shop_name_nepali || 'न्यु खरेल किराना पसल'} • {settings.address || 'Tulsipur-9, Beluwa'}
                    </p>
                  </div>
                  <span className="bg-[#14532d] text-[#fdfcf9] text-xs font-extrabold px-3 py-1 rounded-full shrink-0">
                    9+ Yrs Trust
                  </span>
                </div>

                {/* Counter Pickup Quick Summary */}
                <div className="space-y-3 text-xs sm:text-sm text-stone-700">
                  <div className="flex items-start gap-3 bg-[#f4f1ea] p-3.5 rounded-xl border border-stone-200/80">
                    <MapPin className="w-5 h-5 text-[#14532d] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-stone-900">Physical Counter Location</p>
                      <p className="text-stone-700 leading-relaxed mt-0.5">
                        {settings.landmark || 'Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-[#f4f1ea] p-3.5 rounded-xl border border-stone-200/80">
                    <Clock className="w-5 h-5 text-[#14532d] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-stone-900">Pickup Timings</p>
                      <p className="text-stone-700 leading-relaxed mt-0.5">
                        {settings.weekly_off_notes || `Daily ${settings.opening_time || '6:30 AM'} – ${settings.closing_time || '7:30 PM'} (Saturday hours may vary)`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-[#f4f1ea] p-3.5 rounded-xl border border-stone-200/80">
                    <PackageCheck className="w-5 h-5 text-[#14532d] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-stone-900">How To Collect</p>
                      <p className="text-stone-700 leading-relaxed mt-0.5">
                        {settings.pickup_instructions || 'Order online, receive order number, show at counter, inspect items & pay.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-1">
                  <Link
                    href="/shop"
                    className="flex items-center justify-between w-full bg-[#14532d] hover:bg-[#166534] text-[#fdfcf9] font-extrabold text-sm py-3.5 px-4 rounded-xl transition-all shadow-md"
                  >
                    <span>View Today&apos;s Available Kirana Stock</span>
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4 CORE PILLARS OF TRUST */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-[#fdfcf9] p-5 rounded-2xl border border-stone-200/90 shadow-xs flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-[#14532d] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-stone-900 text-sm sm:text-base">९+ वर्षको विश्वसनीयता</h4>
              <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                More than 9 years of honest, dependable grocery service in Beluwa, Dang.
              </p>
            </div>
          </div>

          <div className="bg-[#fdfcf9] p-5 rounded-2xl border border-stone-200/90 shadow-xs flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-stone-900 text-sm sm:text-base">शुद्ध तथा ताजा सामान</h4>
              <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                Carefully sourced Jeera rice, authentic mustard oils, pulses, and quality flours.
              </p>
            </div>
          </div>

          <div className="bg-[#fdfcf9] p-5 rounded-2xl border border-stone-200/90 shadow-xs flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-stone-900 text-sm sm:text-base">झन्झटरहित काउन्टर पिकअप</h4>
              <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                Order in advance online. Your bag will be packed and waiting for pickup.
              </p>
            </div>
          </div>

          <div className="bg-[#fdfcf9] p-5 rounded-2xl border border-stone-200/90 shadow-xs flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-[#14532d] flex items-center justify-center shrink-0">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-stone-900 text-sm sm:text-base">पारदर्शी कारोबार</h4>
              <p className="text-xs sm:text-sm text-stone-700 mt-1 leading-relaxed">
                100% transparent pricing. Inspect your items and pay via Cash or Mobile Banking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-300/70 pb-4">
          <div>
            <span className="text-xs font-extrabold text-[#14532d] uppercase tracking-wider">
              Browse by Department
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 mt-0.5">
              Shop Grocery Categories (सामानका वर्गहरू)
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs sm:text-sm font-extrabold text-[#14532d] hover:text-[#166534] inline-flex items-center gap-1 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200"
          >
            Explore All Items ({allStaples.length})
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {categories.map((cat) => {
            const { Icon, badgeBg, badgeText } = getCategoryVisual(cat.slug);
            const itemCount = cat.product_count ?? 0;
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group bg-[#FFFDF9] rounded-2xl p-4 border border-stone-200/90 hover:border-[#114B2F] hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className={`w-10 h-10 rounded-xl ${badgeBg} ${badgeText} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-stone-900 text-sm sm:text-base group-hover:text-[#114B2F] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-700 font-semibold mt-0.5">
                    {cat.nepali_name}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-stone-200/80 flex items-center justify-between text-xs font-bold text-stone-700">
                  <span>{itemCount === 1 ? '1 Item' : `${itemCount} Items`}</span>
                  <ChevronRight className="w-4 h-4 text-[#114B2F] group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3.5 ONE-TAP FAMILY KIRANA COMBO PACKS */}
      <QuickBundles products={allStaples} />

      {/* 4. FEATURED PRODUCTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-300/70 pb-4">
          <div>
            <span className="text-xs font-extrabold text-amber-800 uppercase tracking-wider">
              Special Picks
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 mt-0.5">
              Featured &amp; Popular Staples (लोकप्रिय किराना सामानहरू)
            </h2>
          </div>
          <Link
            href="/shop?featured=true"
            className="text-xs sm:text-sm font-extrabold text-[#14532d] hover:text-[#166534] inline-flex items-center gap-1"
          >
            See All Featured
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {featuredProducts.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. 3-STEP SHOP PICKUP PROCESS */}
      <section className="bg-[#ebe6dc] py-12 sm:py-16 border-y border-stone-300/70">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold text-[#14532d] uppercase tracking-wider">
              Simple 3-Step Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900">
              How Shop Pickup Works (काउन्टरबाट सामान बुझ्ने तरिका)
            </h2>
            <p className="text-stone-700 text-sm sm:text-base">
              Save time standing in line at the shop. Place your order on your phone, and collect your packed goods at your convenience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#fdfcf9] p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3 relative">
              <span className="w-9 h-9 rounded-full bg-[#14532d] text-[#fdfcf9] font-black text-base flex items-center justify-center">
                1
              </span>
              <h3 className="font-extrabold text-stone-900 text-base sm:text-lg">
                Select Your Items Online
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                Add rice sacks, lentils, spices, tea, and cooking oils to your bag. Choose exact quantities and review server-verified NPR prices.
              </p>
            </div>

            <div className="bg-[#fdfcf9] p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3 relative">
              <span className="w-9 h-9 rounded-full bg-[#14532d] text-[#fdfcf9] font-black text-base flex items-center justify-center">
                2
              </span>
              <h3 className="font-extrabold text-stone-900 text-base sm:text-lg">
                Instant Order Confirmation
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                Submit your phone number and name. You immediately receive a unique Order Number (e.g. <strong>NKP-2026-0001</strong>). We begin packing right away.
              </p>
            </div>

            <div className="bg-[#fdfcf9] p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3 relative">
              <span className="w-9 h-9 rounded-full bg-[#14532d] text-[#fdfcf9] font-black text-base flex items-center justify-center">
                3
              </span>
              <h3 className="font-extrabold text-stone-900 text-base sm:text-lg">
                Inspect, Pay &amp; Collect
              </h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                Visit our physical shop at Tulsipur-9, Beluwa, show your order number at the counter, verify your packed goods, and pay Cash or via QR.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PHYSICAL SHOP SPOTLIGHT & DIRECTIONS */}
      <section className="max-w-7xl mx-auto px-4">
        <div
          className="bg-[#14532d] text-[#fdfcf9] rounded-3xl p-6 sm:p-10 shadow-xl overflow-hidden relative"
          style={{
            backgroundColor: '#14532d',
            backgroundImage: 'linear-gradient(135deg, #14532d 0%, #166534 58%, #115e59 100%)',
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 bg-amber-400 text-stone-950 px-3 py-1 rounded-full text-xs font-extrabold">
                <MapPin className="w-3.5 h-3.5" />
                Physical Store Landmark
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[#fdfcf9]">
                Visit New Kharel Kirana Pasal in Beluwa, Dang
              </h2>

              <p className="text-stone-100 text-sm sm:text-base leading-relaxed">
                हाम्रो पसल तुलसीपुर-९ बेलुवा, दाङ (पुलचोक, पतेया खोला पुल पछि दोगहरे जाने बाटो, देब्रे तर्फ) मा अवस्थित छ। बिहान ६:३० देखि साँझ ७:३० बजेसम्म पसल खुला रहन्छ।
              </p>

              <div className="bg-[#fdfcf9] text-stone-900 p-5 rounded-2xl border border-emerald-200 space-y-2.5 text-sm shadow-sm">
                <p>
                  <strong className="text-[#14532d]">Address:</strong> {settings.address || 'Tulsipur-9, Beluwa, Dang, Nepal'}
                </p>
                <p>
                  <strong className="text-[#14532d]">Landmark:</strong> {settings.landmark || 'Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side'}
                </p>
                <p>
                  <strong className="text-[#14532d]">Counter Hours:</strong> {settings.opening_time || '6:30 AM'} – {settings.closing_time || '7:30 PM'} (Daily)
                </p>
                <p>
                  <strong className="text-[#14532d]">Call / WhatsApp:</strong>{' '}
                  <a href="tel:9848113881" className="text-[#14532d] font-black hover:underline">
                    {settings.phone || '9848113881'}
                  </a>
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href="tel:9848113881"
                  className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm py-3 px-5 rounded-xl shadow-md transition-all"
                >
                  <Phone className="w-4 h-4" />
                  Call 9848113881
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-[#fdfcf9] hover:bg-stone-100 text-[#14532d] font-extrabold text-sm py-3 px-5 rounded-xl transition-colors"
                >
                  Detailed Directions &amp; Map Info
                </Link>
              </div>
            </div>

            {/* Owners & Heritage Portrait Showcase */}
            <div className="bg-[#0c3b1e] border border-emerald-600/50 rounded-3xl p-4 sm:p-5 space-y-4 shadow-xl">
              <div className="relative w-full aspect-4/3 rounded-2xl overflow-hidden border border-emerald-500/40 bg-stone-900">
                <Image
                  src="/images/owners.webp"
                  alt="Owners of New Kharel Kirana Pasal, Tulsipur-9 Beluwa Dang"
                  fill
                  sizes="(max-width: 1024px) 92vw, 45vw"
                  className="object-cover object-center"
                />
                <div
                  className="absolute inset-x-0 bottom-0 pt-8 pb-3 px-4"
                  style={{
                    background: 'linear-gradient(to top, rgba(12, 10, 9, 0.92), rgba(12, 10, 9, 0.4), transparent)',
                  }}
                >
                  <span className="inline-block bg-amber-400 text-stone-950 text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1">
                    ★ 9+ Years Serving Beluwa
                  </span>
                  <h3 className="font-extrabold text-base sm:text-lg text-[#fdfcf9]">
                    Shop Owners — New Kharel Kirana Pasal
                  </h3>
                  <p className="text-xs text-emerald-200 font-semibold">
                    खरेल परिवार • नौ वर्षभन्दा बढीको इमान्दार र आत्मीय सेवा
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left text-xs sm:text-sm">
                <div className="bg-[#fdfcf9] text-stone-900 p-3.5 rounded-xl">
                  <span className="text-[#14532d] font-black block">Cash &amp; Mobile Banking</span>
                  <span className="text-stone-700 text-xs font-medium">Transparent settlement at pickup</span>
                </div>
                <div className="bg-[#fdfcf9] text-stone-900 p-3.5 rounded-xl">
                  <span className="text-[#14532d] font-black block">Personal Care</span>
                  <span className="text-stone-700 text-xs font-medium">Every order packed by our family</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
