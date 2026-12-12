'use client';

import React, { useState } from 'react';
import { PackagePlus, Check, ShoppingBag, Sparkles } from 'lucide-react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';

interface QuickBundlesProps {
  products: Product[];
}

interface BundleSpec {
  id: string;
  badge: string;
  title: string;
  nepaliTitle: string;
  description: string;
  skus: string[];
  accentBg: string;
  accentText: string;
}

const BUNDLE_SPECS: BundleSpec[] = [
  {
    id: 'bhansa-pack',
    badge: 'Monthly Ration',
    title: 'Bhansa Essential Pack',
    nepaliTitle: 'मासिक भान्सा रसन प्याक',
    description: 'Daily staples — Jeera Masino Rice, Rahar Dal, Mustard Oil & Aayo Nun.',
    skus: ['RICE-JM-25KG', 'DAL-RAHAR-01KG', 'OIL-MUSTARD-01L', 'SPICE-SALT-AAYO-01KG'],
    accentBg: 'bg-emerald-100',
    accentText: 'text-[#14532d]',
  },
  {
    id: 'chiya-khaja-pack',
    badge: 'Tea & Tiffin',
    title: 'Chiya & Khaja Pack',
    nepaliTitle: 'चिया र खाजा प्याक',
    description: 'Evening tea & quick snack essentials — Tokla Tea, White Sugar & Wai Wai.',
    skus: ['TEA-TOKLA-500G', 'SUGAR-WHITE-01KG', 'NOODLE-WAIWAI-75G'],
    accentBg: 'bg-amber-100',
    accentText: 'text-amber-950',
  },
  {
    id: 'puja-care-pack',
    badge: 'Home & Puja',
    title: 'Puja & Home Care Pack',
    nepaliTitle: 'पूजा र सरसफाइ प्याक',
    description: 'Morning puja & clean home essentials — Zed Agarbatti, Surf Excel & Dettol Soap.',
    skus: ['PUJA-AGARBATTI-ZED', 'CLEAN-SURF-EXCEL-01KG', 'CLEAN-DETTOL-SOAP-100G'],
    accentBg: 'bg-stone-200',
    accentText: 'text-stone-900',
  },
];

export default function QuickBundles({ products }: QuickBundlesProps) {
  const { addToCart } = useCart();
  const [addedPackId, setAddedPackId] = useState<string | null>(null);

  const productBySku = new Map<string, Product>();
  for (const p of products) {
    if (p.is_active) {
      productBySku.set(p.sku, p);
    }
  }

  const resolvedPacks = BUNDLE_SPECS.map((spec) => {
    const matched = spec.skus
      .map((sku) => productBySku.get(sku))
      .filter((p): p is Product => Boolean(p && p.stock_quantity > 0));

    const totalPrice = matched.reduce(
      (sum, item) => sum + (item.discount_price ?? item.price),
      0
    );

    return {
      ...spec,
      items: matched,
      totalPrice,
    };
  }).filter((pack) => pack.items.length >= 2);

  if (resolvedPacks.length === 0) {
    return null;
  }

  const handleAddPack = (packId: string, items: Product[]) => {
    for (const item of items) {
      addToCart(item, 1, false);
    }
    setAddedPackId(packId);
    setTimeout(() => {
      setAddedPackId((prev) => (prev === packId ? null : prev));
    }, 1800);
  };

  return (
    <section className="max-w-7xl mx-auto px-4">
      <div className="bg-[#ebe6dc] border border-stone-300/70 rounded-3xl p-5 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#14532d] bg-emerald-100 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              One-Tap Family Basket
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 mt-2">
              Quick Kirana Combo Packs (एक क्लिकमा किराना प्याक)
            </h2>
            <p className="text-sm sm:text-base text-stone-700 mt-1">
              Skip searching item by item — add an entire kitchen basket to your pickup bag with 1 tap, using exact live counter prices.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {resolvedPacks.map((pack) => {
            const isAdded = addedPackId === pack.id;

            return (
              <div
                key={pack.id}
                className="bg-[#fdfcf9] border border-stone-200 rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:border-emerald-700/50 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${pack.accentBg} ${pack.accentText}`}>
                      {pack.badge}
                    </span>
                    <span className="text-xs font-bold text-stone-600">
                      {pack.items.length} In-Stock Items
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-stone-900 mt-3 leading-snug">
                    {pack.title}
                  </h3>
                  <p className="text-sm font-bold text-[#14532d]">
                    {pack.nepaliTitle}
                  </p>
                  <p className="text-xs sm:text-sm text-stone-700 mt-1.5 leading-relaxed">
                    {pack.description}
                  </p>

                  {/* Included Items Breakdown */}
                  <ul className="mt-4 space-y-2 border-t border-stone-200 pt-3">
                    {pack.items.map((item) => {
                      const livePrice = item.discount_price ?? item.price;
                      return (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                        >
                          <span className="text-stone-800 font-semibold truncate">
                            • {item.name}
                          </span>
                          <span className="text-stone-900 font-extrabold shrink-0">
                            रु. {livePrice.toLocaleString('en-NP')}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Live Total + 1-Tap Action */}
                <div className="mt-5 pt-4 border-t border-stone-200 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs sm:text-sm font-bold text-stone-700">
                      Pack Total (Live Store Total):
                    </span>
                    <span className="text-xl font-black text-[#14532d]">
                      रु. {pack.totalPrice.toLocaleString('en-NP')}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddPack(pack.id, pack.items)}
                    className={`w-full min-h-11 px-4 py-2.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-xs ${
                      isAdded
                        ? 'bg-emerald-700 text-[#fdfcf9]'
                        : 'bg-[#14532d] hover:bg-[#166534] text-[#fdfcf9] active:scale-98'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        Added {pack.items.length} Items to Bag ✓
                      </>
                    ) : (
                      <>
                        <PackagePlus className="w-4 h-4" />
                        Add All {pack.items.length} Items
                        <ShoppingBag className="w-4 h-4 opacity-80" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
