'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Phone,
  Clock,
  MapPin,
  ShoppingBag,
  Search,
  Menu,
  X,
  Store,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function Header() {
  const router = useRouter();
  const { totalItems, setIsCartOpen } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-stone-200/90 shadow-xs w-full max-w-[100vw] overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#114B2F] focus:text-[#FFFDF9] focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold focus:text-sm focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* 1. Compact Store Info Bar */}
      <div className="bg-[#114B2F] text-[#FFFDF9] text-[11px] sm:text-xs py-1.5 px-3 sm:px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex items-center gap-1 font-medium truncate">
              <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate">Tulsipur-9, Beluwa, Dang</span>
            </span>
            <span className="hidden md:flex items-center gap-1 text-emerald-100 shrink-0">
              <Clock className="w-3.5 h-3.5 text-emerald-300" />
              6:30 AM – 7:30 PM
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1 bg-white/10 px-2.5 py-0.5 rounded-full text-emerald-100 font-semibold">
              <Store className="w-3 h-3 text-amber-300" />
              Shop Pickup • Cash &amp; QR
            </span>
            <a
              href="tel:9848113881"
              className="flex items-center gap-1 text-amber-300 font-bold hover:underline"
            >
              <Phone className="w-3.5 h-3.5" />
              9848113881
            </a>
          </div>
        </div>
      </div>

      {/* 2. Main Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo (constrained on 390px mobile so right actions never overflow) */}
        <Link href="/" className="flex items-center shrink-0 min-w-0">
          <div className="relative w-40 sm:w-52 h-10 sm:h-12">
            <Image
              src="/images/logo.svg"
              alt="New Kharel Kirana Pasal"
              fill
              sizes="(max-width: 640px) 160px, 208px"
              priority
              className="object-contain object-left"
            />
          </div>
        </Link>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden lg:flex items-center flex-1 max-w-md mx-2 relative"
        >
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search rice, dal, oil... (चामल, दाल, तेल खोज्नुहोस्)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-20 py-2 text-xs sm:text-sm rounded-full border border-stone-300 focus:border-[#114B2F] bg-[#F6F2EA]/70 text-stone-900 placeholder:text-stone-500"
            />
            <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 bg-[#114B2F] hover:bg-[#17603C] text-[#FFFDF9] text-xs font-bold px-3.5 py-1.5 rounded-full transition-colors"
            >
              Search
            </button>
          </div>
        </form>

        {/* Primary Desktop Links (single clean set — no duplicate Track Order) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 text-xs font-bold text-stone-700 shrink-0">
          <Link href="/shop" className="hover:text-[#114B2F] transition-colors">
            Shop
          </Link>
          <Link href="/track" className="hover:text-[#114B2F] transition-colors">
            Track Order
          </Link>
          <Link href="/about" className="hover:text-[#114B2F] transition-colors">
            About
          </Link>
          <Link href="/contact" className="hover:text-[#114B2F] transition-colors">
            Contact
          </Link>
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="View Shopping Bag"
            className="relative inline-flex items-center gap-1.5 bg-[#114B2F] hover:bg-[#17603C] text-[#FFFDF9] px-3 sm:px-3.5 py-2 rounded-full font-bold text-xs sm:text-sm transition-all shadow-xs"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            {totalItems > 0 && (
              <span className="inline-flex items-center justify-center bg-amber-400 text-stone-950 text-[11px] font-black min-w-5 h-5 px-1 rounded-full">
                {totalItems}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="lg:hidden p-2 text-stone-800 hover:text-stone-950 hover:bg-stone-200/60 rounded-lg shrink-0"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* 3. Slim Single-Row Department Quick-Strip (Desktop) */}
      <nav
        aria-label="Grocery departments"
        className="hidden lg:block border-t border-stone-200/70 bg-[#F6F2EA]/80 text-xs font-semibold text-stone-700"
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-5 py-1.5 overflow-x-auto no-scrollbar whitespace-nowrap">
          <Link href="/shop" className="text-[#114B2F] font-extrabold hover:underline">
            All Groceries
          </Link>
          <Link href="/shop?category=rice-grains" className="hover:text-[#114B2F] transition-colors">
            Rice &amp; Grains
          </Link>
          <Link href="/shop?category=pulses-lentils" className="hover:text-[#114B2F] transition-colors">
            Pulses &amp; Dal
          </Link>
          <Link href="/shop?category=flours-grains" className="hover:text-[#114B2F] transition-colors">
            Atta &amp; Flours
          </Link>
          <Link href="/shop?category=cooking-oils" className="hover:text-[#114B2F] transition-colors">
            Cooking Oils &amp; Ghee
          </Link>
          <Link href="/shop?category=spices-seasonings" className="hover:text-[#114B2F] transition-colors">
            Spices &amp; Salt
          </Link>
          <Link href="/shop?category=tea-sugar" className="hover:text-[#114B2F] transition-colors">
            Tea &amp; Sugar
          </Link>
          <Link href="/shop?category=biscuits-snacks" className="hover:text-[#114B2F] transition-colors">
            Snacks &amp; Noodles
          </Link>
          <Link href="/shop?category=puja-rituals" className="hover:text-[#114B2F] transition-colors">
            Puja Essentials
          </Link>
          <Link href="/shop?category=cleaning-care" className="hover:text-[#114B2F] transition-colors">
            Home Care
          </Link>
        </div>
      </nav>

      {/* 4. Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden bg-[#FFFDF9] border-t border-stone-200 px-4 py-4 space-y-4 shadow-lg"
        >
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search rice, dal, oil, spices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-20 py-2.5 text-sm rounded-xl border border-stone-300 bg-[#F6F2EA]/70 text-stone-900"
            />
            <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#114B2F] text-[#FFFDF9] text-xs font-bold px-3 py-1.5 rounded-lg"
            >
              Search
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2 text-sm font-bold text-stone-800 pt-2 border-t border-stone-200">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-100 text-[#114B2F]"
            >
              All Groceries
            </Link>
            <Link
              href="/track"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-100 text-[#114B2F]"
            >
              Track Order
            </Link>
            <Link
              href="/checkout"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-100"
            >
              Pickup Checkout
            </Link>
            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">
              About 9+ Years
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg hover:bg-stone-100">
              Contact &amp; Map
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
