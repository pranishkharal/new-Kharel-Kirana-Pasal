'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  CheckCircle2,
  Store,
  AlertCircle,
  FileText,
  RefreshCw,
  Smartphone,
  Coins,
  Printer,
  Clock,
  Phone,
  QrCode,
} from 'lucide-react';
import { Order, OrderStatus, ShopSettings } from '@/types';

const RECENT_ORDERS_STORAGE_KEY = 'nkp_recent_orders_v1';

function OrderTrackerContent() {
  const searchParams = useSearchParams();
  const initialQuery =
    searchParams.get('number') ||
    searchParams.get('query') ||
    searchParams.get('phone') ||
    '';

  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [matchedOrders, setMatchedOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState('');

  // Load recent orders saved in browser and shop settings
  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setSettings(data.data);
      })
      .catch(() => {});

    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_ORDERS_STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) {
        setRecentOrders(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchOrders = async (searchStr: string, silent = false) => {
    if (!searchStr.trim()) return;
    if (!silent) setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/orders/track?query=${encodeURIComponent(searchStr.trim())}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Order not found');
      }

      const list: Order[] = data.orders || (data.data ? [data.data] : []);
      setMatchedOrders(list);
      setActiveQuery(searchStr.trim());

      setSelectedOrder((prev) => {
        if (prev) {
          const updatedSame = list.find((o) => o.id === prev.id);
          if (updatedSame) return updatedSame;
        }
        return list[0] || null;
      });
    } catch (err: any) {
      if (!silent) {
        setError(err.message || 'Failed to find order');
        setMatchedOrders([]);
        setSelectedOrder(null);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      fetchOrders(initialQuery);
    }
  }, [initialQuery]);

  // Live auto-refresh every 15s when an order is open and not final
  useEffect(() => {
    if (!autoRefresh || !activeQuery || !selectedOrder) return;
    if (selectedOrder.status === 'completed' || selectedOrder.status === 'cancelled') return;

    const timer = setInterval(() => {
      fetchOrders(activeQuery, true);
    }, 15000);

    return () => clearInterval(timer);
  }, [autoRefresh, activeQuery, selectedOrder?.status]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders(queryInput);
  };

  const getStatusStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return 0;
      case 'confirmed':
        return 1;
      case 'preparing':
        return 2;
      case 'ready_for_pickup':
        return 3;
      case 'completed':
        return 4;
      case 'cancelled':
        return -1;
      default:
        return 0;
    }
  };

  const steps = [
    { title: 'Pending', nepali: 'अर्डर दर्ता', desc: 'Received online' },
    { title: 'Confirmed', nepali: 'पुष्टि भयो', desc: 'Shop acknowledged' },
    { title: 'Preparing', nepali: 'प्याक गरिँदै', desc: 'Gathering staples' },
    { title: 'Ready for Pickup', nepali: 'काउन्टरमा तयार', desc: 'Visit shop now' },
    { title: 'Completed', nepali: 'सम्पन्न भयो', desc: 'Collected & paid' },
  ];

  const currentStep = selectedOrder ? getStatusStepIndex(selectedOrder.status) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* 1. Header */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-3.5 py-1 rounded-full text-xs font-bold">
          <FileText className="w-4 h-4 text-emerald-700" />
          Live Shop Pickup Tracking
        </div>
        <h1 className="text-3xl font-black text-stone-900">
          Track Your Grocery Order (अर्डर स्थिति हेर्नुहोस्)
        </h1>
        <p className="text-xs sm:text-sm text-stone-600">
          Enter your <strong>Order Number</strong> (e.g. <code>NKP-2026-0001</code>) <strong>OR</strong> your <strong>10-digit Phone Number</strong> to check live packing status.
        </p>
      </div>

      {/* 2. Search Box + Recent Device Orders */}
      <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs max-w-xl mx-auto space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Order # (NKP-2026-0001) or Phone (9848113881)"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50 font-mono"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow-md disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {/* Recent Device Orders Pills */}
        {recentOrders.length > 0 && (
          <div className="pt-2 border-t border-stone-100 space-y-2">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
              Recent Orders on This Device:
            </span>
            <div className="flex flex-wrap gap-2">
              {recentOrders.slice(0, 5).map((ro) => (
                <button
                  key={ro.order_number}
                  type="button"
                  onClick={() => {
                    setQueryInput(ro.order_number);
                    fetchOrders(ro.order_number);
                  }}
                  className={`text-xs px-3 py-1.5 rounded-xl border font-mono font-bold transition-colors ${
                    selectedOrder?.order_number === ro.order_number
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-stone-50 hover:bg-emerald-50 text-stone-700 border-stone-200'
                  }`}
                >
                  {ro.order_number} • रु. {Number(ro.total_amount).toLocaleString('en-NP')}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-xl text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}
      </div>

      {/* Multiple Orders Selector (if phone matched multiple orders) */}
      {matchedOrders.length > 1 && (
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2">
          <p className="text-xs font-bold text-stone-700">
            Found {matchedOrders.length} orders for &ldquo;{activeQuery}&rdquo; — select one to inspect:
          </p>
          <div className="flex flex-wrap gap-2">
            {matchedOrders.map((o) => (
              <button
                key={o.id}
                onClick={() => setSelectedOrder(o)}
                className={`text-xs px-3.5 py-2 rounded-xl border font-semibold transition-all ${
                  selectedOrder?.id === o.id
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
                }`}
              >
                <span className="font-mono font-bold">{o.order_number}</span> •{' '}
                <span>{o.status.replace(/_/g, ' ').toUpperCase()}</span> •{' '}
                <span>रु. {o.total_amount.toLocaleString('en-NP')}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Selected Order Details Display */}
      {selectedOrder && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Main Status Header Card */}
          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <span className="text-[11px] font-bold text-stone-400 uppercase tracking-widest">
                  Order Number
                </span>
                <h2 className="text-2xl font-black text-emerald-800 font-mono">
                  {selectedOrder.order_number}
                </h2>
                <p className="text-xs text-stone-500">
                  Customer: <strong>{selectedOrder.customer_name}</strong> • Phone: {selectedOrder.customer_phone}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedOrder.status === 'cancelled' ? (
                  <span className="bg-red-100 text-red-800 text-xs font-bold px-3 py-1.5 rounded-full">
                    Cancelled (रद्द भएको)
                  </span>
                ) : selectedOrder.status === 'ready_for_pickup' ? (
                  <span className="bg-amber-100 text-amber-900 text-xs font-bold px-3.5 py-1.5 rounded-full border border-amber-300 animate-pulse flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-amber-700" />
                    Ready for Pickup (काउन्टरमा तयार छ)
                  </span>
                ) : selectedOrder.status === 'completed' ? (
                  <span className="bg-emerald-100 text-emerald-900 text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    Completed & Paid
                  </span>
                ) : (
                  <span className="bg-blue-50 text-blue-800 text-xs font-bold px-3 py-1.5 rounded-full border border-blue-200">
                    Status: {selectedOrder.status.replace(/_/g, ' ').toUpperCase()}
                  </span>
                )}

                <button
                  onClick={() => fetchOrders(activeQuery || selectedOrder.order_number)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-emerald-700 bg-stone-100 hover:bg-emerald-50 px-3 py-1.5 rounded-full transition-colors"
                  title="Refresh live status"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
            </div>

            {/* Live Auto-Refresh Bar */}
            {selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' && (
              <div className="flex items-center justify-between text-[11px] text-stone-500 bg-stone-50 px-3.5 py-2 rounded-xl border border-stone-200/70">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  Live status updates automatically every 15 seconds.
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  Auto-Refresh
                </label>
              </div>
            )}

            {/* Visual Step Progress Bar */}
            {selectedOrder.status !== 'cancelled' && (
              <div className="py-2">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {steps.map((s, idx) => {
                    const isDone = idx <= currentStep;
                    const isCurrent = idx === currentStep;
                    return (
                      <div
                        key={s.title}
                        className={`p-3 rounded-2xl border text-center transition-all ${
                          isCurrent
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm scale-102'
                            : isDone
                            ? 'bg-emerald-50/80 text-emerald-900 border-emerald-200'
                            : 'bg-stone-50 text-stone-400 border-stone-200'
                        }`}
                      >
                        <span className="text-[10px] font-bold block uppercase tracking-wider">
                          Step {idx + 1}
                        </span>
                        <p className="font-extrabold text-xs mt-0.5">{s.title}</p>
                        <p className={`text-[11px] ${isCurrent ? 'text-emerald-200' : 'text-stone-500'}`}>
                          {s.nepali}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Status History Timeline */}
            {selectedOrder.status_history && selectedOrder.status_history.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-stone-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Status Activity Timeline
                </h3>
                <div className="space-y-2">
                  {selectedOrder.status_history.map((h) => (
                    <div
                      key={h.id}
                      className="bg-stone-50 p-3 rounded-xl border border-stone-200/80 flex items-start justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-stone-900 uppercase text-[11px]">
                          {h.status.replace(/_/g, ' ')}
                        </span>
                        <p className="text-stone-600 mt-0.5">{h.notes}</p>
                      </div>
                      <span className="text-[10px] text-stone-400 shrink-0 ml-2">
                        {new Date(h.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Itemized Order Breakdown & Payment Status */}
          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-stone-900 text-sm">
                Packed Items in Order
              </h3>
              {(selectedOrder as any).receipt_token && (
                <Link
                  href={`/receipt/${selectedOrder.id}?token=${encodeURIComponent((selectedOrder as any).receipt_token)}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 hover:text-emerald-700 bg-stone-100 px-3 py-1.5 rounded-lg"
                >
                  <Printer className="w-3.5 h-3.5" />
                  View / Print Slip
                </Link>
              )}
            </div>

            <div className="divide-y divide-stone-100 text-xs">
              {selectedOrder.items?.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-stone-900 text-sm">
                      {item.product_name}
                    </span>
                    <p className="text-stone-500 text-xs">
                      {item.quantity} {item.unit} × रु. {item.unit_price.toLocaleString('en-NP')}
                    </p>
                  </div>
                  <span className="font-bold text-stone-900 text-sm">
                    रु. {item.subtotal.toLocaleString('en-NP')}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-200 pt-3 flex items-center justify-between text-base font-black text-stone-900">
              <span>Total Amount:</span>
              <span className="text-emerald-800 text-lg">
                रु. {selectedOrder.total_amount?.toLocaleString('en-NP')}
              </span>
            </div>

            {/* Payment Method & Verification Details */}
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-stone-500 flex items-center gap-1.5">
                  {selectedOrder.payment_method === 'MOBILE_BANKING' ? (
                    <Smartphone className="w-4 h-4 text-blue-700" />
                  ) : (
                    <Coins className="w-4 h-4 text-emerald-700" />
                  )}
                  Payment Method:
                </span>
                <span className="font-bold text-stone-900">
                  {selectedOrder.payment_method === 'MOBILE_BANKING'
                    ? 'Mobile Banking / QR'
                    : 'Cash at Shop Counter'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-stone-500">Payment Status:</span>
                <span
                  className={`font-bold ${
                    selectedOrder.payment_status === 'paid'
                      ? 'text-emerald-700'
                      : selectedOrder.payment_status === 'pending_verification'
                      ? 'text-blue-700'
                      : 'text-amber-700'
                  }`}
                >
                  {selectedOrder.payment_status === 'paid'
                    ? 'Paid & Verified'
                    : selectedOrder.payment_status === 'pending_verification'
                    ? 'Pending Mobile Banking Verification'
                    : selectedOrder.payment_method === 'MOBILE_BANKING'
                    ? 'Unpaid (Pay QR at counter or verify transfer)'
                    : 'Unpaid (Pay Cash at Counter)'}
                </span>
              </div>

              {selectedOrder.payment_reference && (
                <div className="flex items-center justify-between">
                  <span className="text-stone-500">Transaction Reference:</span>
                  <span className="font-mono font-bold text-stone-800">
                    {selectedOrder.payment_reference}
                    {selectedOrder.payment_bank_name ? ` (${selectedOrder.payment_bank_name})` : ''}
                  </span>
                </div>
              )}

              {selectedOrder.payment_method === 'MOBILE_BANKING' &&
                selectedOrder.payment_status !== 'paid' &&
                (settings?.mobile_banking_qr_url || settings?.bank_account_number) && (
                  <div className="mt-3 pt-3 border-t border-stone-200 flex flex-col items-center text-center space-y-2 bg-white p-4 rounded-xl">
                    <span className="font-bold text-blue-900 flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-blue-700" />
                      Scan Shop Payment QR (रु. {selectedOrder.total_amount.toLocaleString('en-NP')})
                    </span>
                    {settings?.mobile_banking_qr_url && (
                      <img
                        src={settings.mobile_banking_qr_url}
                        alt="Shop Mobile Banking QR"
                        className="w-44 h-44 object-contain rounded-lg border border-stone-200 p-1"
                      />
                    )}
                    {settings?.bank_account_number && (
                      <p className="text-[11px] text-stone-600">
                        {settings.bank_name ? `${settings.bank_name} • ` : ''}
                        Acc: <strong className="font-mono">{settings.bank_account_number}</strong>
                      </p>
                    )}
                  </div>
                )}
            </div>
          </div>

          {/* Counter Pickup Instructions Card */}
          <div className="bg-emerald-950 text-white rounded-3xl p-6 sm:p-8 space-y-4 text-xs">
            <h3 className="font-bold text-amber-400 text-sm flex items-center gap-2">
              <Store className="w-4 h-4" />
              Counter Collection Directions & Support
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-stone-300">
              <div>
                <strong className="text-white">Shop Address:</strong>
                <p>New Kharel Kirana Pasal</p>
                <p>Tulsipur-9, Beluwa, Dang, Nepal</p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side
                </p>
              </div>

              <div>
                <strong className="text-white">Operating Hours & Support:</strong>
                <p>Daily 6:30 AM – 7:30 PM (Saturday hours may vary)</p>
                <a
                  href="tel:9848113881"
                  className="text-amber-300 font-bold mt-1 inline-flex items-center gap-1 hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Direct Call: 9848113881
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderTrackerPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto py-16 text-center text-xs text-stone-500">
          Loading order tracker...
        </div>
      }
    >
      <OrderTrackerContent />
    </Suspense>
  );
}
