'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Minus, Check, Eye } from 'lucide-react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, updateQuantity, cart } = useCart();
  const [addedFeedback, setAddedFeedback] = useState(false);

  const cartItem = cart.find((i) => i.product.id === product.id);
  const currentQuantityInCart = cartItem?.quantity || 0;
  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = !isOutOfStock && product.stock_quantity <= product.low_stock_threshold;

  const effectivePrice = product.discount_price ?? product.price;
  const hasDiscount = Boolean(product.discount_price && product.discount_price < product.price);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    addToCart(product, 1, false);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 750);
  };

  return (
    <div className="group bg-[#fdfcf9] rounded-2xl border border-stone-200/90 hover:border-emerald-700/60 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden">
      {/* Top Badge Strip */}
      <div className="px-3 pt-2.5 pb-1.5 bg-[#f6f3eb] flex items-center justify-between gap-1.5 min-h-9 border-b border-stone-200/70">
        <div className="flex flex-wrap items-center gap-1">
          {hasDiscount && (
            <span className="bg-amber-300 text-stone-950 text-[11px] font-black uppercase px-2 py-0.5 rounded-full">
              Save रु. {(product.price - (product.discount_price ?? 0)).toLocaleString('en-NP')}
            </span>
          )}
          {product.is_featured && (
            <span className="bg-[#14532d] text-[#fdfcf9] text-[11px] font-bold px-2 py-0.5 rounded-full">
              Popular
            </span>
          )}
        </div>

        <div>
          {isOutOfStock ? (
            <span className="bg-red-100 text-red-900 text-[11px] font-bold px-2 py-0.5 rounded-full">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="bg-amber-100 text-amber-950 text-[11px] font-bold px-2 py-0.5 rounded-full">
              Only {product.stock_quantity} Left
            </span>
          ) : (
            <span className="bg-emerald-100 text-emerald-950 text-[11px] font-bold px-2 py-0.5 rounded-full">
              In Stock
            </span>
          )}
        </div>
      </div>

      {/* Image Thumbnail Link */}
      <Link
        href={`/product/${product.id}`}
        className="relative w-full aspect-4/3 bg-[#f9f6f0] overflow-hidden flex items-center justify-center p-2.5 border-b border-stone-200/70"
      >
        <Image
          src={product.image_url || '/images/products/placeholder.svg'}
          alt={product.name}
          fill
          className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-stone-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="bg-[#fdfcf9]/95 text-stone-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-emerald-800" /> View Details
          </span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-3 bg-[#fdfcf9]">
        <div>
          {product.category_name && (
            <p className="text-[11px] sm:text-xs font-extrabold text-[#14532d] uppercase tracking-wide">
              {product.category_name}
            </p>
          )}

          <Link href={`/product/${product.id}`} className="block mt-1 group-hover:text-[#14532d] transition-colors">
            <h3 className="font-extrabold text-stone-900 text-[15px] sm:text-base leading-snug line-clamp-1">
              {product.name}
            </h3>
            {product.nepali_name && (
              <p className="text-xs sm:text-sm text-stone-700 font-bold line-clamp-1 mt-0.5">
                {product.nepali_name}
              </p>
            )}
          </Link>

          <p className="text-xs sm:text-[13px] text-stone-700 line-clamp-2 mt-1.5 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Pricing and Instant Stepper Control */}
        <div className="pt-2.5 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg sm:text-xl font-black text-[#14532d]">
                रु. {effectivePrice.toLocaleString('en-NP')}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-stone-700">
                / {product.unit}
              </span>
            </div>
            {hasDiscount && (
              <span className="text-xs sm:text-sm text-stone-600 font-medium line-through">
                रु. {product.price.toLocaleString('en-NP')}
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <span className="px-3 py-2 rounded-xl text-xs font-bold bg-stone-200 text-stone-600 cursor-not-allowed">
              Out of Stock
            </span>
          ) : currentQuantityInCart > 0 ? (
            <div className="inline-flex items-center rounded-xl border-2 border-[#14532d] bg-emerald-50 overflow-hidden shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  updateQuantity(product.id, currentQuantityInCart - 1);
                }}
                aria-label={`Remove one ${product.name}`}
                className="w-9 h-9 flex items-center justify-center text-[#14532d] hover:bg-emerald-200/70 transition-colors font-black"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span
                className="min-w-7 text-center text-sm sm:text-base font-black text-stone-900 select-none px-1"
                aria-live="polite"
              >
                {currentQuantityInCart}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  updateQuantity(product.id, currentQuantityInCart + 1);
                }}
                disabled={currentQuantityInCart >= product.stock_quantity}
                aria-label={`Add one more ${product.name}`}
                className="w-9 h-9 flex items-center justify-center text-[#14532d] hover:bg-emerald-200/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors font-black"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex items-center justify-center gap-1.5 min-h-10 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all shadow-xs shrink-0 ${
                addedFeedback
                  ? 'bg-emerald-700 text-[#fdfcf9] scale-95'
                  : 'bg-[#14532d] text-[#fdfcf9] hover:bg-[#166534] active:scale-95'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  Added
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
