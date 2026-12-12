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


export default async function HomePage() {
  const settings = await getShopSettings();
  const categories = await getCategories();
  const featuredProducts = await getProducts({ featuredOnly: true });
  const allStaples = await getProducts({ inStockOnly: true });

  return (
    <div className="space-y-12 sm:space-y-16 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white pt-10 pb-14 sm:pt-14 sm:pb-20 shadow-md">
        {/* Decorative background glows */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 bg-emerald-800/80 border border-emerald-600/50 px-3.5 py-1.5 rounded-full text-xs font-semibold text-emerald-200">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>9+ Years Serving Tulsipur-9, Beluwa Community</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                Fresh & Trusted <br className="hidden sm:inline" />
                <span className="text-emerald-400">Nepali Groceries</span>{' '}
                <span className="text-amber-400 block sm:inline font-extrabold text-2xl sm:text-5xl lg:text-6xl">
                  at Fair Prices
                </span>
              </h1>

              <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                तुलसीपुर-९ बेलुवा, दाङमा ९ वर्षदेखि तपाईंको दैनिक भान्साको भरपर्दो साथी। शुद्ध चामल, दाल, तोरीको तेल, चक्की आटा, मसला तथा दैनिक उपभोग्य किराना सामानहरू अनलाइन रोज्नुहोस् र पसलको काउन्टरबाट तुरुन्त बुझ्नुहोस्।
              </p>

              {/* Key Highlights Tags */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 text-xs">
                <span className="bg-stone-800/90 text-stone-200 px-3 py-1.5 rounded-lg border border-stone-700/80 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-amber-400" />
                  Shop Pickup Only
                </span>
                <span className="bg-stone-800/90 text-stone-200 px-3 py-1.5 rounded-lg border border-stone-700/80 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-emerald-400" />
                  Cash at Counter
                </span>
                <span className="bg-stone-800/90 text-stone-200 px-3 py-1.5 rounded-lg border border-stone-700/80 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  6:30 AM – 7:30 PM
                </span>
              </div>

              {/* Call to Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  href="/shop"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-sm px-6 py-3.5 rounded-xl shadow-lg transition-all active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Browse Grocery Store (सामान रोज्नुहोस्)
                </Link>

                <Link
                  href="/track"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-stone-800/80 hover:bg-stone-800 text-white font-semibold text-sm px-5 py-3.5 rounded-xl border border-stone-700 transition-colors"
                >
                  Track Pickup Order
                  <ArrowRight className="w-4 h-4 text-emerald-400" />
                </Link>
              </div>

              {/* Hotline Phone callout */}
              <div className="pt-2 text-xs text-stone-400 flex items-center justify-center lg:justify-start gap-2">
                <span>Direct Shop Support:</span>
                <a
                  href="tel:9848113881"
                  className="font-bold text-amber-300 hover:underline flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  9848113881
                </a>
              </div>
            </div>

            {/* Right Card / Visual Showcase */}
            <div className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <h3 className="font-extrabold text-white text-lg">
                      New Kharel Kirana Pasal
                    </h3>
                    <p className="text-emerald-300 text-xs font-medium">
                      न्यु खरेल किराना पसल • Tulsipur-9 Beluwa
                    </p>
                  </div>
                  <span className="bg-emerald-600/80 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                    9+ Yrs Trust
                  </span>
                </div>

                {/* Counter Pickup Quick Summary */}
                <div className="space-y-3 text-xs text-stone-200">
                  <div className="flex items-start gap-3 bg-stone-900/40 p-3 rounded-xl border border-white/5">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white">Physical Counter Location</p>
                      <p className="text-stone-300 text-[11px]">
                        Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-stone-900/40 p-3 rounded-xl border border-white/5">
                    <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white">Pickup Timings</p>
                      <p className="text-stone-300 text-[11px]">
                        Daily 6:30 AM – 7:30 PM (Saturday hours may vary)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 bg-stone-900/40 p-3 rounded-xl border border-white/5">
                    <PackageCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white">How To Collect</p>
                      <p className="text-stone-300 text-[11px]">
                        Order online, receive order number, show at counter, inspect items & pay cash.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/shop"
                    className="flex items-center justify-between w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs py-3 px-4 rounded-xl transition-all shadow-md"
                  >
                    <span>View Today&apos;s Available Kirana Stock</span>
                    <ChevronRight className="w-4 h-4" />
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
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-sm sm:text-base">९+ वर्षको विश्वसनीयता</h4>
              <p className="text-xs sm:text-[13px] text-stone-600 mt-1 leading-relaxed">
                More than 9 years of honest, dependable grocery service in Beluwa, Dang.
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-sm sm:text-base">शुद्ध तथा ताजा सामान</h4>
              <p className="text-xs sm:text-[13px] text-stone-600 mt-1 leading-relaxed">
                Carefully sourced Jeera rice, authentic mustard oils, pulses, and quality flours.
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-sm sm:text-base">झन्झटरहित काउन्टर पिकअप</h4>
              <p className="text-xs sm:text-[13px] text-stone-600 mt-1 leading-relaxed">
                Order in advance online. Your bag will be packed and waiting for pickup.
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-sm sm:text-base">पारदर्शी कारोबार</h4>
              <p className="text-xs sm:text-[13px] text-stone-600 mt-1 leading-relaxed">
                100% transparent pricing. Inspect your items and pay via Cash or Mobile Banking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 pb-4">
          <div>
            <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-wider">
              Browse by Department
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 mt-0.5">
              Shop Grocery Categories (सामानका वर्गहरू)
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs sm:text-sm font-bold text-emerald-800 hover:text-emerald-900 inline-flex items-center gap-1 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200"
          >
            Explore All Items ({allStaples.length})
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-2xl p-4 border border-stone-200 hover:border-emerald-600 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-stone-900 text-sm sm:text-base group-hover:text-emerald-800 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-stone-700 font-semibold mt-0.5">
                  {cat.nepali_name}
                </p>
              </div>

              <div className="mt-4 pt-2 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-600">
                <span>{cat.product_count ?? 0} Items</span>
                <ChevronRight className="w-4 h-4 text-emerald-700 group-hover:translate-x-0.5 transition-all" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 pb-4">
          <div>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
              Special Picks
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-0.5">
              Featured & Popular Staples (लोकप्रिय किराना सामानहरू)
            </h2>
          </div>
          <Link
            href="/shop?featured=true"
            className="text-xs sm:text-sm font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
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
      <section className="bg-stone-100 py-12 sm:py-16 border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Simple 3-Step Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              How Shop Pickup Works (काउन्टरबाट सामान बुझ्ने तरिका)
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm">
              Save time standing in line at the shop. Place your order on your phone, and collect your packed goods at your convenience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3 relative">
              <span className="w-8 h-8 rounded-full bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center">
                1
              </span>
              <h3 className="font-bold text-stone-900 text-base">
                Select Your Items Online
              </h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Add rice sacks, lentils, spices, tea, and cooking oils to your cart. Choose exact quantities and review server-verified prices.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3 relative">
              <span className="w-8 h-8 rounded-full bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center">
                2
              </span>
              <h3 className="font-bold text-stone-900 text-base">
                Instant Order Confirmation
              </h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Submit your phone number and name. You immediately receive a unique Order Number (e.g. <strong>NKP-2026-0001</strong>). We begin packing right away.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3 relative">
              <span className="w-8 h-8 rounded-full bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center">
                3
              </span>
              <h3 className="font-bold text-stone-900 text-base">
                Inspect, Pay Cash & Collect
              </h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Visit our physical shop at Tulsipur-9, Beluwa, show your order number at the counter, verify your packed goods, and pay cash.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PHYSICAL SHOP SPOTLIGHT & DIRECTIONS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 bg-amber-400 text-stone-950 px-3 py-1 rounded-full text-xs font-bold">
                <MapPin className="w-3.5 h-3.5" />
                Physical Store Landmark
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Visit New Kharel Kirana Pasal in Beluwa, Dang
              </h2>

              <p className="text-stone-300 text-xs sm:text-sm leading-relaxed">
                हाम्रो पसल तुलसीपुर-९ बेलुवा, दाङ (पुलचोक, पतेया खोला पुल पछि दोगहरे जाने बाटो, देब्रे तर्फ) मा अवस्थित छ। बिहान ६:३० देखि साँझ ७:३० बजेसम्म पसल खुला रहन्छ।
              </p>

              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 space-y-2 text-xs">
                <p>
                  <strong>Address:</strong> Tulsipur-9, Beluwa, Dang, Nepal
                </p>
                <p>
                  <strong>Landmark:</strong> Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side
                </p>
                <p>
                  <strong>Counter Hours:</strong> 6:30 AM – 7:30 PM (Daily)
                </p>
                <p>
                  <strong>Call / WhatsApp:</strong>{' '}
                  <a href="tel:9848113881" className="text-amber-300 font-bold hover:underline">
                    9848113881
                  </a>
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href="tel:9848113881"
                  className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs py-3 px-5 rounded-xl shadow-md transition-all"
                >
                  <Phone className="w-4 h-4" />
                  Call 9848113881
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-stone-800 hover:bg-stone-700 text-white font-semibold text-xs py-3 px-5 rounded-xl border border-stone-600 transition-colors"
                >
                  Detailed Directions & Map Info
                </Link>
              </div>
            </div>

            {/* Owners & Heritage Portrait Showcase */}
            <div className="bg-white/5 border border-white/15 rounded-3xl p-4 sm:p-5 space-y-4 shadow-xl">
              <div className="relative w-full aspect-4/3 sm:aspect-16/10 rounded-2xl overflow-hidden border border-white/15 bg-stone-900">
                <Image
                  src="/images/owners.webp"
                  alt="Owners of New Kharel Kirana Pasal, Tulsipur-9 Beluwa Dang"
                  fill
                  className="object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/90 via-stone-950/40 to-transparent p-4">
                  <span className="inline-block bg-amber-400 text-stone-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1">
                    ★ 9+ Years Serving Beluwa
                  </span>
                  <h3 className="font-extrabold text-base sm:text-lg text-white">
                    Shop Owners — New Kharel Kirana Pasal
                  </h3>
                  <p className="text-[11px] text-emerald-300 font-medium">
                    खरेल परिवार • नौ वर्षभन्दा बढीको इमान्दार र आत्मीय सेवा
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-left text-xs">
                <div className="bg-white/10 p-3 rounded-xl">
                  <span className="text-amber-400 font-bold block text-xs sm:text-sm">Cash &amp; Mobile Banking</span>
                  <span className="text-stone-300 text-[11px]">Transparent settlement at pickup</span>
                </div>
                <div className="bg-white/10 p-3 rounded-xl">
                  <span className="text-emerald-400 font-bold block text-xs sm:text-sm">Personal Care</span>
                  <span className="text-stone-300 text-[11px]">Every order packed by our family</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
