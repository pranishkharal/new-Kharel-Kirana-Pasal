'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Printer, Lock } from 'lucide-react';
import { Order } from '@/types';

function ReceiptContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params?.id as string;
  const token = searchParams.get('token');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (id) {
      const url = token
        ? `/api/orders/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`
        : `/api/orders/${encodeURIComponent(id)}`;
      fetch(url)
        .then(async (res) => {
          if (res.status === 401 || res.status === 403) {
            setDenied(true);
            return;
          }
          const data = await res.json();
          if (data.success) {
            setOrder(data.data);
          }
        })
        .finally(() => setLoading(false));
    }
  }, [id, token]);

  if (loading) {
    return <div className="p-8 text-center text-xs">Loading receipt...</div>;
  }

  if (denied) {
    return (
      <div className="p-8 text-center text-xs text-stone-700 space-y-2 max-w-md mx-auto">
        <Lock className="w-6 h-6 text-red-600 mx-auto" />
        <p className="font-bold text-sm text-stone-900">Protected Order Receipt</p>
        <p>
          Access requires either an authorized staff login or the private verification link provided during checkout.
        </p>
      </div>
    );
  }

  if (!order) {
    return <div className="p-8 text-center text-xs text-red-600">Order not found.</div>;
  }

  return (
    <div className="bg-white min-h-screen p-4 sm:p-8 flex flex-col items-center">
      {/* On-screen controls (hidden in print) */}
      <div className="print:hidden mb-6 flex gap-3">
        <button
          onClick={() => window.print()}
          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md flex items-center gap-2"
        >
          <Printer className="w-4 h-4" />
          Print Receipt Slip (काउन्टर रसिद छाप्नुहोस्)
        </button>
        <button
          onClick={() => window.close()}
          className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold text-xs px-4 py-2.5 rounded-xl"
        >
          Close
        </button>
      </div>

      {/* 80mm Printable Receipt Container */}
      <div className="w-full max-w-sm border border-stone-300 p-6 font-mono text-xs text-stone-900 space-y-4 print:border-none print:p-0">
        {/* Header */}
        <div className="text-center space-y-1 border-b border-dashed border-stone-400 pb-3">
          <h1 className="font-black text-sm uppercase tracking-wider">
            NEW KHAREL KIRANA PASAL
          </h1>
          <p className="text-[11px] font-bold">न्यु खरेल किराना पसल</p>
          <p className="text-[10px]">Tulsipur-9, Beluwa, Dang, Nepal</p>
          <p className="text-[9px]">Pulchowk, Pateya Khola Pul pachhi</p>
          <p className="text-[10px] font-bold">Phone / WhatsApp: 9848113881</p>
          <p className="text-[9px] italic text-stone-500">★ 9+ Years Local Trust ★</p>
        </div>

        {/* Order Info */}
        <div className="border-b border-dashed border-stone-400 pb-2 space-y-0.5 text-[11px]">
          <div className="flex justify-between">
            <span>ORDER NO:</span>
            <span className="font-bold">{order.order_number}</span>
          </div>
          <div className="flex justify-between">
            <span>DATE:</span>
            <span>{new Date(order.created_at).toLocaleDateString('en-NP')}</span>
          </div>
          <div className="flex justify-between">
            <span>TIME:</span>
            <span>{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          <div className="flex justify-between">
            <span>CUSTOMER:</span>
            <span className="font-bold">{order.customer_name}</span>
          </div>
          <div className="flex justify-between">
            <span>PHONE:</span>
            <span>{order.customer_phone}</span>
          </div>
          <div className="flex justify-between">
            <span>FULFILLMENT:</span>
            <span className="font-bold">SHOP PICKUP</span>
          </div>
        </div>

        {/* Items Table */}
        <div className="space-y-1">
          <div className="flex justify-between font-bold border-b border-stone-300 pb-1 text-[10px]">
            <span>ITEM</span>
            <span>QTY</span>
            <span>PRICE</span>
            <span>TOTAL</span>
          </div>

          <div className="divide-y divide-stone-100 text-[11px]">
            {order.items?.map((item) => (
              <div key={item.id} className="py-1 flex justify-between">
                <span className="max-w-[140px] truncate">{item.product_name}</span>
                <span>{item.quantity}</span>
                <span>{item.unit_price}</span>
                <span className="font-bold">{item.subtotal}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="border-t border-dashed border-stone-400 pt-2 space-y-1 text-[11px]">
          <div className="flex justify-between">
            <span>SUBTOTAL:</span>
            <span>रु. {order.subtotal?.toLocaleString('en-NP')}</span>
          </div>
          <div className="flex justify-between font-black text-sm pt-1 border-t border-stone-300">
            <span>TOTAL PAYABLE:</span>
            <span>रु. {order.total_amount?.toLocaleString('en-NP')}</span>
          </div>
          <div className="flex justify-between text-[10px] pt-1">
            <span>METHOD:</span>
            <span className="font-bold uppercase">
              {order.payment_method === 'MOBILE_BANKING' ? 'MOBILE BANKING / QR' : 'CASH AT SHOP'}
            </span>
          </div>
          {order.payment_reference && (
            <div className="flex justify-between text-[10px]">
              <span>TXN REF:</span>
              <span className="font-bold">{order.payment_reference}</span>
            </div>
          )}
          <div className="flex justify-between text-[10px]">
            <span>STATUS:</span>
            <span className="font-bold uppercase">
              {order.payment_status === 'paid'
                ? 'PAID & VERIFIED'
                : order.payment_status === 'pending_verification'
                ? 'PENDING BANK VERIFICATION'
                : 'UNPAID (DUE AT COUNTER)'}
            </span>
          </div>
        </div>

        {/* Footer Notes */}
        <div className="text-center pt-3 border-t border-dashed border-stone-400 text-[10px] space-y-1">
          <p className="font-bold">Thank you for shopping locally!</p>
          <p className="text-[9px]">तपाईंको विश्वास नै हाम्रो पुँजी हो।</p>
          <p className="text-[8px] text-stone-500">Please inspect packed goods at pickup counter.</p>
        </div>
      </div>
    </div>
  );
}

export default function ReceiptPrintPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs">Loading receipt...</div>}>
      <ReceiptContent />
    </Suspense>
  );
}
