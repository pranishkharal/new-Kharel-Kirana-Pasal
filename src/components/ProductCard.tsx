'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Check, ShoppingBag, Eye } from 'lucide-react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, cart } = useCart();
  const [addedAnimation, setAddedAnimation] = useState(false);

  const cartItem = cart.find((i) => i.product.id === product.id);
  const currentQuantityInCart = cartItem?.quantity || 0;
  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = !isOutOfStock && product.stock_quantity <= product.low_stock_threshold;

  const effectivePrice = product.discount_price ?? product.price;
  const hasDiscount = Boolean(product.discount_price && product.discount_price < product.price);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    addToCart(product, 1);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 900);
  };

  return (
    <div className="group bg-white rounded-2xl border border-stone-200/80 hover:border-emerald-500/50 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden relative">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 items-start">
        {hasDiscount && (
          <span className="bg-amber-500 text-stone-950 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow-xs">
            Save रु. {(product.price - (product.discount_price ?? 0)).toLocaleString('en-NP')}
          </span>
        )}
        {product.is_featured && (
          <span className="bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
            Popular
          </span>
        )}
      </div>

      {/* Stock Status Badge */}
      <div className="absolute top-3 right-3 z-10">
        {isOutOfStock ? (
          <span className="bg-stone-200 text-stone-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
            Out of Stock
          </span>
        ) : isLowStock ? (
          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
            Only {product.stock_quantity} Left
          </span>
        ) : (
          <span className="bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-200/60">
            In Stock
          </span>
        )}
      </div>

      {/* Image Thumbnail Link */}
      <Link
        href={`/product/${product.id}`}
        className="relative w-full aspect-4/3 bg-stone-50 overflow-hidden flex items-center justify-center p-4"
      >
        <Image
          src={product.image_url || '/images/products/placeholder.svg'}
          alt={product.name}
          fill
          className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-stone-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="bg-white/90 text-stone-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" /> View Details
          </span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Category Tag */}
          {product.category_name && (
            <p className="text-[11px] font-medium text-emerald-700 uppercase tracking-wide">
              {product.category_name}
            </p>
          )}

          {/* Product Title */}
          <Link href={`/product/${product.id}`} className="block mt-0.5 group-hover:text-emerald-700 transition-colors">
            <h3 className="font-bold text-stone-900 text-sm sm:text-base line-clamp-1">
              {product.name}
            </h3>
            {product.nepali_name && (
              <p className="text-xs text-stone-500 font-medium line-clamp-1">
                {product.nepali_name}
              </p>
            )}
          </Link>

          <p className="text-xs text-stone-500 line-clamp-2 mt-1">
            {product.description}
          </p>
        </div>

        {/* Pricing and Action Button */}
        <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-black text-emerald-800">
                रु. {effectivePrice.toLocaleString('en-NP')}
              </span>
              <span className="text-[11px] font-medium text-stone-500">
                / {product.unit}
              </span>
            </div>
            {hasDiscount && (
              <span className="text-xs text-stone-400 line-through">
                रु. {product.price.toLocaleString('en-NP')}
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={isOutOfStock || currentQuantityInCart >= product.stock_quantity}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 ${
              isOutOfStock
                ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                : addedAnimation
                ? 'bg-emerald-600 text-white scale-95'
                : currentQuantityInCart > 0
                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                : 'bg-emerald-700 text-white hover:bg-emerald-800 active:scale-95'
            }`}
          >
            {addedAnimation ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Added
              </>
            ) : currentQuantityInCart > 0 ? (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                In Cart ({currentQuantityInCart})
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
