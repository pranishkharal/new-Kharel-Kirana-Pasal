'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Store } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { stockLimit } from '@/lib/packs';

export default function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, subtotal, totalItems } =
    useCart();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-stone-900/50 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      {/* Drawer Panel */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FFFDF9] shadow-2xl flex flex-col">
          {/* Header */}
          <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between bg-[#F6F2EA]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#114B2F]" />
              <h2 id="cart-drawer-title" className="text-base font-extrabold text-[#1B1917]">
                Your Pickup Bag ({totalItems})
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200/50 transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Shop Pickup Reminder Banner */}
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-start gap-2.5 text-xs text-amber-900">
            <Store className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Shop Pickup Only (काउन्टरमा सामान बुझ्ने)</p>
              <p className="text-amber-800">
                Collect &amp; pay via Cash or Mobile Banking at Tulsipur-9, Beluwa, Dang.
              </p>
            </div>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-stone-100">
            {cart.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-stone-800 font-bold text-base">Your cart is currently empty</h3>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  Browse our fresh rice, lentils, pure mustard oils, and spices to add items.
                </p>
                <Link
                  href="/shop"
                  onClick={() => setIsCartOpen(false)}
                  className="inline-block bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-6 py-2.5 rounded-full shadow-xs"
                >
                  Start Shopping (किनमेल सुरु गर्नुहोस्)
                </Link>
              </div>
            ) : (
              cart.map((item) => {
                const effectivePrice = item.product.discount_price ?? item.product.price;
                const itemTotal = effectivePrice * item.quantity;

                return (
                  <div key={item.product.id} className="py-3.5 flex items-center gap-3">
                    {/* Thumbnail */}
                    <div className="relative w-16 h-16 rounded-lg bg-stone-100 overflow-hidden shrink-0 border border-stone-200">
                      <Image
                        src={item.product.image_url || '/images/products/placeholder.svg'}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-stone-900 truncate">
                        {item.product.name}
                      </h4>
                      {item.product.nepali_name && (
                        <p className="text-xs text-stone-500 truncate">{item.product.nepali_name}</p>
                      )}
                      <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                        रु. {effectivePrice.toLocaleString('en-NP')} / {item.product.unit}
                      </p>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex items-center border border-stone-300 rounded-md bg-stone-50">
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="p-1 hover:bg-stone-200 text-stone-700 rounded-l-md"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-stone-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            disabled={item.quantity >= stockLimit(item.product)}
                            className="p-1 hover:bg-stone-200 text-stone-700 rounded-r-md disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-1 text-stone-400 hover:text-red-600 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Subtotal */}
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-stone-900">
                        रु. {itemTotal.toLocaleString('en-NP')}
                      </p>
                      {item.quantity >= item.product.stock_quantity && (
                        <span className="text-[10px] text-amber-700 bg-amber-50 px-1 py-0.5 rounded">
                          Max Stock
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer with Checkout CTA */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-stone-200 bg-stone-50 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-600">Subtotal</span>
                <span className="font-extrabold text-stone-900 text-lg">
                  रु. {subtotal.toLocaleString('en-NP')}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-stone-500 pb-1">
                <span>Payment Options</span>
                <span className="font-semibold text-emerald-800">Cash or Mobile Banking</span>
              </div>

              <Link
                href="/checkout"
                prefetch={false}
                onClick={() => setIsCartOpen(false)}
                className="w-full flex items-center justify-center gap-2 bg-[#114B2F] hover:bg-[#17603C] text-[#FFFDF9] text-sm font-extrabold py-3 px-4 rounded-xl shadow-md transition-all"
              >
                Proceed to Pickup Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                onClick={() => setIsCartOpen(false)}
                className="w-full text-center text-xs text-stone-500 hover:text-stone-800 py-1"
              >
                Continue Browsing Store
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
