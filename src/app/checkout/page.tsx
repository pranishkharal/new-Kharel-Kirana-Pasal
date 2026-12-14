'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Store,
  Coins,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  MapPin,
  ShoppingBag,
  Smartphone,
  QrCode,
  Copy,
  Check,
  FileText,
  Printer,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { PaymentMethod, ShopSettings } from '@/types';


export default function CheckoutPage() {
  const { cart, subtotal, totalItems, clearCart } = useCart();

  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [signedInAs, setSignedInAs] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH_AT_SHOP');
  const [paymentBankName, setPaymentBankName] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [pickupConsent, setPickupConsent] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [orderSuccess, setOrderSuccess] = useState<any>(null);

  useEffect(() => {
    fetch('/api/customer')
      .then(response => response.json())
      .then(profile => {
        setCustomerName(previous => previous || profile.name || '');
        setSignedInAs(profile.email || profile.phone || '');
        setCustomerPhone(previous => previous || profile.phone || '');
      })
      .catch(() => {});
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setSettings(data.data);
      })
      .catch(() => {});
  }, []);

  const handleCopyAccount = (acc: string) => {
    navigator.clipboard?.writeText(acc);
    setCopiedAcc(true);
    setTimeout(() => setCopiedAcc(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!customerName.trim()) {
      setErrorMessage('Please enter your full name (तपाईंको पूरा नाम लेख्नुहोस्).');
      return;
    }

    const cleanPhone = customerPhone.trim();
    if (!/^9\d{9}$/.test(cleanPhone)) {
      setErrorMessage('Please provide a valid 10-digit Nepal mobile phone number (e.g., 9848113881).');
      return;
    }

    if (cart.length === 0) {
      setErrorMessage('Your cart is empty. Please add items before placing an order.');
      return;
    }

    if (!pickupConsent) {
      setErrorMessage('Please tick the Shop Pickup Terms & Privacy Notice confirmation box before placing your order.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        customer_name: customerName.trim(),
        customer_phone: cleanPhone,
        customer_notes: customerNotes.trim() || undefined,
        payment_method: paymentMethod,
        payment_bank_name:
          paymentMethod === 'MOBILE_BANKING' && paymentBankName.trim()
            ? paymentBankName.trim()
            : undefined,
        payment_reference:
          paymentMethod === 'MOBILE_BANKING' && paymentReference.trim()
            ? paymentReference.trim()
            : undefined,
        items: cart.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        window.location.replace('/login?next=/checkout');
        return;
      }

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to place pickup order');
      }

      setOrderSuccess(data.data);
      clearCart();
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while creating your order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasBankConfigured = Boolean(
    settings?.bank_account_number || settings?.bank_name || settings?.mobile_banking_qr_url
  );

  // SUCCESS STATE VIEW
  if (orderSuccess) {
    const isMobileBanking = orderSuccess.payment_method === 'MOBILE_BANKING';
    const whatsappMsg = encodeURIComponent(
      `Namaste New Kharel Kirana Pasal, I have placed pickup order ${orderSuccess.order_number} for ${orderSuccess.customer_name} (Total: Rs. ${orderSuccess.total_amount}, Payment: ${
        isMobileBanking
          ? `Mobile Banking${orderSuccess.payment_reference ? ` - Ref: ${orderSuccess.payment_reference}` : ''}`
          : 'Cash at Shop'
      }). Please confirm when ready for pickup.`
    );

    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8 animate-in fade-in duration-300">
        <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-10 shadow-lg text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Pickup Order Confirmed (अर्डर दर्ता भयो)
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
              Thank You, {orderSuccess.customer_name}!
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
              Your grocery pickup order has been recorded. Save your Order Number below to track live packing progress.
            </p>
          </div>

          {/* Unique Order Code Box */}
          <div className="bg-stone-50 border-2 border-dashed border-emerald-600 rounded-2xl p-5 max-w-sm mx-auto space-y-1">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-widest block">
              Your Unique Order Number
            </span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-800 tracking-wider font-mono">
              {orderSuccess.order_number}
            </span>
            <p className="text-[11px] text-stone-500 pt-1">
              Show this number or your phone ({orderSuccess.customer_phone}) at our counter.
            </p>
          </div>

          {/* Order Details Summary */}
          <div className="bg-stone-50 rounded-2xl p-4 sm:p-6 text-left space-y-4 text-xs border border-stone-200">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <span className="font-bold text-stone-700">Total Amount (जम्मा रकम):</span>
              <span className="text-base font-black text-emerald-800">
                रु. {orderSuccess.total_amount?.toLocaleString('en-NP')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-stone-600">
              <div>
                <strong className="text-stone-900">Pickup Location:</strong>
                <p>New Kharel Kirana Pasal</p>
                <p>Tulsipur-9, Beluwa, Dang (Pulchowk, Pateya Khola Pul pachhi)</p>
              </div>

              <div>
                <strong className="text-stone-900">Payment Method & Status:</strong>
                <p className="text-emerald-700 font-bold">
                  {isMobileBanking
                    ? 'Mobile Banking / QR (मोबाइल बैंकिङ)'
                    : 'Cash at Shop Counter (नगद भुक्तानी)'}
                </p>
                <p className="text-amber-700 font-semibold">
                  {orderSuccess.payment_status === 'pending_verification'
                    ? `Pending Bank Verification${orderSuccess.payment_reference ? ` (Ref: ${orderSuccess.payment_reference})` : ''}`
                    : isMobileBanking
                    ? 'Unpaid — Pay via Mobile Banking QR at counter or verify transfer'
                    : 'Unpaid — Pay cash at counter upon collection'}
                </p>
              </div>
            </div>

            {orderSuccess.items && (
              <div className="pt-2 border-t border-stone-200 space-y-1.5">
                <span className="font-bold text-stone-800 block">Ordered Items:</span>
                <ul className="divide-y divide-stone-100">
                  {orderSuccess.items.map((item: any) => (
                    <li key={item.id} className="py-1.5 flex justify-between">
                      <span>
                        {item.product_name} × {item.quantity} {item.unit}
                      </span>
                      <span className="font-semibold text-stone-800">
                        रु. {item.subtotal?.toLocaleString('en-NP')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              href={`/track?number=${orderSuccess.order_number}`}
              className="inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-3 px-6 rounded-xl shadow-md transition-all"
            >
              <FileText className="w-4 h-4" />
              Track Order Live (अर्डर स्थिति हेर्नुहोस्)
            </Link>

            <a
              href={`https://wa.me/9779848113881?text=${whatsappMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs py-3 px-6 rounded-xl shadow-md transition-all"
            >
              Notify Shop on WhatsApp
            </a>

            <Link
              href={`/receipt/${orderSuccess.id}${orderSuccess.receipt_token ? `?token=${encodeURIComponent(orderSuccess.receipt_token)}` : ''}`}
              target="_blank"
              className="inline-flex items-center justify-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs py-3 px-5 rounded-xl border border-stone-300 transition-all"
            >
              <Printer className="w-4 h-4" />
              Order Slip
            </Link>
          </div>

          <p className="text-xs text-stone-400">
            Need immediate help? Call shop counter directly:{' '}
            <a href="tel:9848113881" className="font-bold text-emerald-700 underline">
              9848113881
            </a>
          </p>
        </div>
      </div>
    );
  }

  // EMPTY CART CHECK
  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 bg-stone-100 text-stone-400 rounded-full flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-stone-900">Your Cart is Empty</h1>
        <p className="text-xs text-stone-500">
          You have no items in your cart to checkout. Browse our store to select your grocery items.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/shop"
            className="inline-block bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-6 py-3 rounded-xl shadow-md"
          >
            Browse All Products
          </Link>
          <Link
            href="/track"
            className="inline-block bg-white border border-stone-300 hover:bg-stone-50 text-stone-800 text-xs font-bold px-6 py-3 rounded-xl"
          >
            Track Existing Order
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* 1. Checkout Title & Notice */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
          Shop Pickup Checkout (काउन्टर पिकअप)
        </h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Place your order online in advance. Pay via Cash or Mobile Banking when collecting at our shop in Tulsipur-9, Beluwa.
        </p>
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-2xl flex items-start gap-3 text-xs">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Cannot complete order</p>
            <p>{errorMessage}</p>
          </div>
        </div>
      )}

      {/* 2. Form & Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Customer Info Form (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <Store className="w-5 h-5 text-emerald-700" />
            <h2 className="font-bold text-stone-900 text-base">
              Customer & Payment Details (ग्राहक र भुक्तानी विवरण)
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-950 break-words">
              {signedInAs && <p className="font-bold">Signed in as {signedInAs}</p>}
              We link your order and phone number to this account so staff can contact you about pickup.{' '}
              <Link className="underline" href="/privacy">Privacy policy</Link>
            </div>
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">
                Full Name (तपाईंको पूरा नाम) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Kharel"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50"
              />
            </div>

            {/* Nepal Phone Number */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">
                Nepal Mobile Number (सम्पर्क फोन नम्बर) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-500">
                  +977
                </span>
                <input
                  type="tel"
                  required
                  placeholder="9848113881"
                  autoComplete="tel-national"
                  pattern="9[0-9]{9}"
                  inputMode="numeric"
                  maxLength={10}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full pl-14 pr-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50 font-mono"
                />
              </div>
              <p className="text-[11px] text-stone-400">
                You can also use this phone number later to track your order status.
              </p>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-2.5 pt-1">
              <label className="text-xs font-bold text-stone-700 block">
                Select Payment Option (भुक्तानीको माध्यम छान्नुहोस्) <span className="text-red-500">*</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Cash at Shop */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('CASH_AT_SHOP')}
                  className={`text-left p-4 rounded-2xl border-2 transition-all space-y-1 ${
                    paymentMethod === 'CASH_AT_SHOP'
                      ? 'border-emerald-600 bg-emerald-50/70 shadow-xs'
                      : 'border-stone-200 bg-stone-50/50 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-stone-900 text-xs flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-emerald-700" />
                      Cash at Shop
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'CASH_AT_SHOP'
                          ? 'border-emerald-600 bg-emerald-600'
                          : 'border-stone-300'
                      }`}
                    >
                      {paymentMethod === 'CASH_AT_SHOP' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500">
                    काउन्टरमा सामान हेरेर नगद तिर्नुहोस्।
                  </p>
                </button>

                {/* Mobile Banking */}
                {settings?.mobile_banking_enabled !== false && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('MOBILE_BANKING')}
                    className={`text-left p-4 rounded-2xl border-2 transition-all space-y-1 ${
                      paymentMethod === 'MOBILE_BANKING'
                        ? 'border-emerald-600 bg-emerald-50/70 shadow-xs'
                        : 'border-stone-200 bg-stone-50/50 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-stone-900 text-xs flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-blue-700" />
                        Mobile Banking / QR
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          paymentMethod === 'MOBILE_BANKING'
                            ? 'border-emerald-600 bg-emerald-600'
                            : 'border-stone-300'
                        }`}
                      >
                        {paymentMethod === 'MOBILE_BANKING' && (
                          <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500">
                      मोबाइल बैंकिङ / Fonepay QR बाट भुक्तानी।
                    </p>
                  </button>
                )}
              </div>

              {/* Mobile Banking Details & Optional Reference Box */}
              {paymentMethod === 'MOBILE_BANKING' && (
                <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 space-y-4 text-xs animate-in fade-in">
                  <div className="flex items-start gap-2.5 text-blue-950">
                    <QrCode className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                    <div className="space-y-1.5 flex-1">
                      <p className="font-bold text-sm">
                        Mobile Banking Payment Instructions (मोबाइल बैंकिङ विवरण)
                      </p>

                      {hasBankConfigured ? (
                        <div className="bg-white p-3 rounded-xl border border-blue-200/80 space-y-1.5">
                          {settings?.bank_name && (
                            <p>
                              <strong>Bank Name:</strong> {settings.bank_name}
                              {settings.bank_branch ? ` (${settings.bank_branch})` : ''}
                            </p>
                          )}
                          {settings?.bank_account_name && (
                            <p>
                              <strong>Account Holder:</strong> {settings.bank_account_name}
                            </p>
                          )}
                          {settings?.bank_account_number && (
                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              <span>
                                <strong>Account Number:</strong>{' '}
                                <span className="font-mono font-bold text-blue-900">
                                  {settings.bank_account_number}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyAccount(settings.bank_account_number!)}
                                className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-800 px-2 py-1 rounded-lg font-bold text-[11px]"
                              >
                                {copiedAcc ? (
                                  <>
                                    <Check className="w-3 h-3" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" /> Copy
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                          {settings?.mobile_banking_qr_url && (
                            <div className="pt-3 mt-2 border-t border-stone-200 flex flex-col items-center text-center space-y-2">
                              <span className="text-[11px] font-bold text-blue-900 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                                Scan &amp; Pay Exact Total: रु. {subtotal.toLocaleString('en-NP')}
                              </span>
                              <img
                                src={settings.mobile_banking_qr_url}
                                alt="Shop Mobile Banking QR"
                                className="w-48 h-48 object-contain rounded-xl border border-stone-200 bg-white p-2 shadow-xs"
                              />
                              <p className="text-[11px] text-stone-500">
                                Please mention your Name &amp; Phone in the bank remarks, then enter the Transaction Ref below.
                              </p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-blue-900 leading-relaxed">
                          {settings?.mobile_banking_instructions ||
                            'Scan our shop Mobile Banking / Fonepay QR at the counter when collecting your order, or call 9848113881 for bank account details before transferring.'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Optional Reference Fields if already transferred */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-blue-200/70">
                    <div className="space-y-1">
                      <label className="font-bold text-blue-950 block">
                        Sender Bank / App (वैकल्पिक)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Global IME, NIC Asia, eSewa"
                        value={paymentBankName}
                        onChange={(e) => setPaymentBankName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-blue-200 bg-white focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-blue-950 block">
                        Txn Reference / Remarks (यदि पठाइसक्नुभएको छ भने)
                      </label>
                      <input
                        type="text"
                        placeholder="Leave blank if paying QR at counter"
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-blue-200 bg-white focus:outline-none focus:border-blue-600 font-mono"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-blue-800">
                    Note: Orders are verified manually by shop staff after checking your mobile banking receipt or counter QR scan.
                  </p>
                </div>
              )}
            </div>

            {/* Special Instructions / Notes */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">
                Order Notes / Pickup Time Request (वैकल्पिक कैफियत)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. I will collect after 5:00 PM, please keep in 2 separate sacks..."
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50"
              />
            </div>

            {/* Form Consent Checkbox */}
            <label className="flex items-start gap-2.5 bg-stone-50 border border-stone-200 rounded-xl p-3.5 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={pickupConsent}
                onChange={(e) => setPickupConsent(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 rounded border-stone-300 text-emerald-700 shrink-0"
              />
              <span>
                I confirm this <strong>Shop Pickup</strong> order (zero online/hidden fees) and agree to the{' '}
                <Link href="/terms" className="text-[#14532d] font-bold underline">
                  Shop Pickup Terms
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="text-[#14532d] font-bold underline">
                  Privacy Notice
                </Link>
                .
              </span>
            </label>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-[#114B2F] hover:bg-[#17603C] active:scale-99 text-[#FFFDF9] font-extrabold text-sm py-3.5 px-6 rounded-xl shadow-lg transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Submitting Pickup Order...</span>
                ) : (
                  <>
                    Confirm & Place Shop Pickup Order
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Order Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-bold text-stone-900 text-sm">
                Order Summary ({totalItems} items)
              </h3>
              <Link href="/shop" className="text-xs text-emerald-700 hover:underline">
                Edit Cart
              </Link>
            </div>

            {/* Item List */}
            <div className="divide-y divide-stone-100 max-h-80 overflow-y-auto pr-1">
              {cart.map((item) => {
                const effectivePrice = item.product.discount_price ?? item.product.price;
                const itemTotal = effectivePrice * item.quantity;
                return (
                  <div key={item.product.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative w-10 h-10 rounded-lg bg-stone-50 overflow-hidden shrink-0 border border-stone-200">
                        <Image
                          src={item.product.image_url || '/images/products/placeholder.svg'}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-stone-900 truncate">{item.product.name}</p>
                        <p className="text-stone-500 text-[11px]">
                          {item.quantity} × रु. {effectivePrice.toLocaleString('en-NP')}
                        </p>
                      </div>
                    </div>

                    <span className="font-bold text-stone-900 shrink-0">
                      रु. {itemTotal.toLocaleString('en-NP')}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Subtotal & Total */}
            <div className="border-t border-stone-200 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Cart Subtotal:</span>
                <span>रु. {subtotal.toLocaleString('en-NP')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Fulfillment:</span>
                <span className="font-semibold text-emerald-700">Shop Pickup (Free)</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Service / Hidden Fees:</span>
                <span className="font-semibold text-emerald-700">रु. 0</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Payment:</span>
                <span className="font-semibold text-stone-900">
                  {paymentMethod === 'MOBILE_BANKING' ? 'Mobile Banking / QR' : 'Cash at Shop'}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-stone-900 pt-2 border-t border-stone-200">
                <span>Total Amount:</span>
                <span className="text-emerald-800">रु. {subtotal.toLocaleString('en-NP')}</span>
              </div>
            </div>
          </div>

          {/* Shop Pickup Reminder Card */}
          <div
            className="bg-[#14532d] text-[#fdfcf9] rounded-3xl p-6 shadow-sm space-y-3 text-xs"
            style={{
              backgroundColor: '#14532d',
              backgroundImage: 'linear-gradient(135deg, #14532d 0%, #166534 100%)',
            }}
          >
            <h4 className="font-bold text-amber-400 flex items-center gap-1.5 text-sm">
              <MapPin className="w-4 h-4" />
              Counter Collection Point
            </h4>
            <div className="space-y-1 text-stone-300">
              <p className="font-bold text-white">New Kharel Kirana Pasal</p>
              <p>Tulsipur-9, Beluwa, Dang, Nepal</p>
              <p className="text-[11px] text-stone-400">
                Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side
              </p>
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
              <span className="text-stone-300">Daily Counter Hours:</span>
              <span className="font-bold text-amber-300">6:30 AM – 7:30 PM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
