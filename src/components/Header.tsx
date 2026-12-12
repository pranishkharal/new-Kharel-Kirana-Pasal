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
  Truck,
  Store,
  FileText,
  ShieldCheck,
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#14532d] focus:text-[#fdfcf9] focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold focus:text-sm focus:shadow-lg"
      >
        Skip to main content
      </a>
      {/* 1. Top Announcement Bar */}
      <div className="bg-emerald-900 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              Tulsipur-9, Beluwa, Dang (Pulchowk, Pateya Khola Pul)
            </span>
            <span className="hidden md:flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-300" />
              Open Daily: 6:30 AM – 7:30 PM
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1 bg-emerald-800/80 px-2 py-0.5 rounded-full text-emerald-200 font-medium">
              <Store className="w-3 h-3 text-amber-300" />
              Shop Pickup Only • Cash &amp; Mobile Banking
            </span>
            <a
              href="tel:9848113881"
              className="flex items-center gap-1 text-amber-300 font-semibold hover:underline"
            >
              <Phone className="w-3.5 h-3.5" />
              9848113881
            </a>
          </div>
        </div>
      </div>

      {/* 2. Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 sm:py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="relative w-52 sm:w-64 h-12 sm:h-14">
            <Image
              src="/images/logo.svg"
              alt="New Kharel Kirana Pasal"
              fill
              priority
              className="object-contain object-left"
            />
          </div>
        </Link>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden lg:flex items-center flex-1 max-w-lg mx-4 relative"
        >
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search rice, dal, oil, spices, snacks... (चामल, दाल, तेल, मसला खोज्नुहोस्)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-24 py-2 text-sm rounded-full border border-stone-300 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 transition-all bg-stone-50/50"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-1.5 rounded-full transition-colors"
            >
              Search
            </button>
          </div>
        </form>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Track Order link */}
          <Link
            href="/track"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-3 py-2 rounded-lg text-stone-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors border border-stone-200"
          >
            <FileText className="w-4 h-4 text-emerald-600" />
            <span className="sm:hidden">Track</span>
            <span className="hidden sm:inline">Track Order</span>
          </Link>

          {/* Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label="View Shopping Cart"
            className="relative flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-full font-medium text-sm transition-all shadow-xs"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <span className="inline-flex items-center justify-center bg-amber-400 text-stone-900 text-xs font-bold w-5 h-5 rounded-full animate-in zoom-in">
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
            className="lg:hidden p-2 text-stone-700 hover:text-stone-900 rounded-lg"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* 3. Desktop Category Navigation */}
      <nav className="hidden lg:block border-t border-stone-100 bg-stone-50/70 text-xs font-medium text-stone-700">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-6 py-2">
          <Link href="/" className="hover:text-emerald-700 transition-colors font-semibold">
            Home
          </Link>
          <Link href="/shop" className="hover:text-emerald-700 transition-colors">
            All Products (सबै सामानहरू)
          </Link>
          <Link href="/shop?category=rice-grains" className="hover:text-emerald-700 transition-colors">
            Rice & Grains (चामल)
          </Link>
          <Link href="/shop?category=pulses-lentils" className="hover:text-emerald-700 transition-colors">
            Pulses (दाल)
          </Link>
          <Link href="/shop?category=cooking-oils" className="hover:text-emerald-700 transition-colors">
            Cooking Oils (खाने तेल)
          </Link>
          <Link href="/shop?category=spices-seasonings" className="hover:text-emerald-700 transition-colors">
            Spices & Salt (मसला)
          </Link>
          <Link href="/shop?category=tea-sugar" className="hover:text-emerald-700 transition-colors">
            Tea &amp; Sugar (चिया र चिनी)
          </Link>
          <Link href="/track" className="text-emerald-700 font-bold hover:text-emerald-800 transition-colors ml-auto">
            Track Order
          </Link>
          <Link href="/about" className="hover:text-emerald-700 transition-colors">
            About 9+ Years
          </Link>
          <Link href="/contact" className="hover:text-emerald-700 transition-colors">
            Contact & Location
          </Link>
        </div>
      </nav>

      {/* 4. Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden bg-white border-t border-stone-200 px-4 py-4 space-y-4 shadow-lg animate-in slide-in-from-top-2"
        >
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search grocery items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-20 py-2 text-sm rounded-lg border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-md"
            >
              Search
            </button>
          </form>

          {/* Navigation Links */}
          <div className="grid grid-cols-2 gap-2 text-sm font-medium text-stone-700 pt-2 border-t border-stone-100">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-50"
            >
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-50 text-emerald-700 font-semibold"
            >
              All Products
            </Link>
            <Link
              href="/shop?category=rice-grains"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-50"
            >
              Rice & Grains
            </Link>
            <Link
              href="/shop?category=pulses-lentils"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-50"
            >
              Pulses & Lentils
            </Link>
            <Link
              href="/shop?category=cooking-oils"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-50"
            >
              Cooking Oils
            </Link>
            <Link
              href="/shop?category=spices-seasonings"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-50"
            >
              Spices & Salt
            </Link>
            <Link
              href="/track"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg bg-emerald-50 text-emerald-800 font-semibold flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              Track Order
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-50"
            >
              Contact & Map
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-stone-50"
            >
              About 9+ Years
            </Link>
          </div>

          {/* Quick Call Button */}
          <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
            <span className="text-xs text-stone-500">Need help with order?</span>
            <a
              href="tel:9848113881"
              className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full"
            >
              <Phone className="w-3.5 h-3.5" />
              Call 9848113881
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
