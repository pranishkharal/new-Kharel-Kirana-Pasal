'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Minus, ShoppingBag, Check, ArrowRight } from 'lucide-react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';

export default function ProductDetailActions({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, setIsCartOpen } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isOutOfStock = product.stock_quantity <= 0;
  const effectivePrice = product.discount_price ?? product.price;
  const total = effectivePrice * quantity;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    router.push('/checkout');
  };

  return (
    <div className="space-y-4 pt-2">
      {/* Quantity Selector and Total */}
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-stone-600 uppercase">
            Quantity ({product.unit}):
          </label>
          <div className="flex items-center border border-stone-300 rounded-xl bg-stone-50 overflow-hidden w-fit">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1 || isOutOfStock}
              className="p-2.5 hover:bg-stone-200 text-stone-700 disabled:opacity-40 transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-4 text-sm font-bold text-stone-900 min-w-10 text-center">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
              disabled={quantity >= product.stock_quantity || isOutOfStock}
              className="p-2.5 hover:bg-stone-200 text-stone-700 disabled:opacity-40 transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs text-stone-500 block">Item Subtotal:</span>
          <span className="text-xl font-black text-stone-900">
            रु. {total.toLocaleString('en-NP')}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold text-sm shadow-md transition-all active:scale-98 ${
            isOutOfStock
              ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
              : added
              ? 'bg-emerald-600 text-white'
              : 'bg-emerald-700 hover:bg-emerald-800 text-white'
          }`}
        >
          {added ? (
            <>
              <Check className="w-4 h-4" />
              Added to Cart!
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </>
          )}
        </button>

        <button
          onClick={handleBuyNow}
          disabled={isOutOfStock}
          className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm py-3.5 px-6 rounded-xl shadow-md transition-all active:scale-98 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Order for Pickup
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
