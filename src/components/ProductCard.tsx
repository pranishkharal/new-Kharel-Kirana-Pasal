'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Minus, Check } from 'lucide-react';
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
    <div className="group bg-[#FFFDF9] rounded-2xl border border-stone-200/90 hover:border-[#114B2F]/60 hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden h-full">
      {/* Image Container with only high-signal status badges */}
      <Link
        href={`/product/${product.id}`}
        className="relative w-full aspect-4/3 bg-[#F7F3EB] overflow-hidden flex items-center justify-center p-2 border-b border-stone-200/70"
      >
        <Image
          src={product.image_url || '/images/products/placeholder.svg'}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 48vw, (max-width: 1024px) 30vw, 23vw"
          className="object-contain p-2 group-hover:scale-103 transition-transform duration-300"
        />

        {(hasDiscount || isOutOfStock || isLowStock) && (
          <div className="absolute top-2 right-2 flex flex-wrap items-center justify-end gap-1 pointer-events-none">
            {hasDiscount && (
              <span className="bg-amber-300 text-stone-950 text-[10px] sm:text-[11px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs whitespace-nowrap">
                Save रु. {(product.price - (product.discount_price ?? 0)).toLocaleString('en-NP')}
              </span>
            )}

            {isOutOfStock ? (
              <span className="bg-red-100 text-red-900 border border-red-200 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                Out of Stock
              </span>
            ) : isLowStock ? (
              <span className="bg-amber-100 text-amber-950 border border-amber-300 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                Only {product.stock_quantity} Left
              </span>
            ) : null}
          </div>
        )}
      </Link>

      {/* Clean Card Body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3 bg-[#FFFDF9]">
        <div>
          {product.category_name && (
            <p className="text-[10px] sm:text-[11px] font-extrabold text-[#114B2F] uppercase tracking-wider truncate">
              {product.category_name}
            </p>
          )}

          <Link
            href={`/product/${product.id}`}
            className="block mt-1 group-hover:text-[#114B2F] transition-colors"
          >
            <h3 className="font-extrabold text-[#1B1917] text-[13px] sm:text-[15px] leading-snug line-clamp-2 min-h-[2.4rem]">
              {product.name}
            </h3>
            {product.nepali_name && (
              <p className="text-[11px] sm:text-xs text-stone-600 font-semibold line-clamp-1 mt-0.5">
                {product.nepali_name}
              </p>
            )}
          </Link>
        </div>

        {/* Aligned Pricing & Action Footer */}
        <div className="mt-auto pt-2.5 border-t border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="text-base sm:text-lg font-black text-[#114B2F] whitespace-nowrap">
                रु. {effectivePrice.toLocaleString('en-NP')}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-stone-600 whitespace-nowrap">
                /{product.unit}
              </span>
            </div>
            {hasDiscount && (
              <span className="text-[11px] text-stone-500 font-medium line-through block leading-tight">
                रु. {product.price.toLocaleString('en-NP')}
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <span className="w-full sm:w-auto text-center px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-stone-200 text-stone-600 cursor-not-allowed shrink-0">
              Sold Out
            </span>
          ) : currentQuantityInCart > 0 ? (
            <div className="inline-flex w-full sm:w-auto items-center justify-between sm:justify-start rounded-xl border-2 border-[#114B2F] bg-emerald-50 overflow-hidden shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  updateQuantity(product.id, currentQuantityInCart - 1);
                }}
                aria-label={`Remove one ${product.name}`}
                className="w-8 h-8 sm:h-9 flex items-center justify-center text-[#114B2F] hover:bg-emerald-200/70 transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span
                className="min-w-5 sm:min-w-6 text-center text-xs sm:text-sm font-black text-stone-900 select-none"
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
                className="w-8 h-8 sm:h-9 flex items-center justify-center text-[#114B2F] hover:bg-emerald-200/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex w-full sm:w-auto items-center justify-center gap-1 min-h-8 sm:min-h-9 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all shadow-xs shrink-0 ${
                addedFeedback
                  ? 'bg-emerald-700 text-[#FFFDF9] scale-95'
                  : 'bg-[#114B2F] text-[#FFFDF9] hover:bg-[#17603C] active:scale-95'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Added
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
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
