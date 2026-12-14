'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Store,
  AlertCircle,
  Coins,
  Printer,
  ChevronRight,
  X,
  Phone,
  RefreshCw,
} from 'lucide-react';
import { Order, OrderStatus, PaymentStatus } from '@/types';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const url = filterStatus !== 'all' ? `/api/orders?status=${filterStatus}` : '/api/orders';
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [filterStatus]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          notes: `Status changed to ${newStatus} by shop staff`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback(`Order status updated to ${newStatus}`);
        fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(data.data);
        }
      }
    } catch (err: any) {
      alert('Error updating status: ' + err.message);
    } finally {
      setActionLoading(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handlePaymentChange = async (orderId: string, newPaymentStatus: PaymentStatus) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payment_status: newPaymentStatus,
          updated_by: 'cashier',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback(`Payment recorded as ${newPaymentStatus}`);
        fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(data.data);
        }
      }
    } catch (err: any) {
      alert('Error updating payment: ' + err.message);
    } finally {
      setActionLoading(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.toLowerCase().trim();
    return (
      o.order_number.toLowerCase().includes(term) ||
      o.customer_name.toLowerCase().includes(term) ||
      o.customer_phone.includes(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* 1. Header & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-stone-900">
            Order Fulfillment Pipeline (अर्डर व्यवस्थापन)
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Track, prepare, confirm counter pickups, and record physical cash counter payments.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="inline-flex items-center gap-1.5 bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Pipeline
        </button>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold animate-in fade-in">
          {feedback}
        </div>
      )}

      {/* 2. Filters & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'all', label: 'All Orders' },
            { id: 'pending', label: 'Pending' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'preparing', label: 'Preparing' },
            { id: 'ready_for_pickup', label: 'Ready for Pickup' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                filterStatus === tab.id
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <input
            type="text"
            placeholder="Search order #, customer, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* 3. Orders Table & Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Orders Table (7 cols or full width) */}
        <div className={`${selectedOrder ? 'lg:col-span-7' : 'lg:col-span-12'} bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Order #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-stone-400">
                      No orders found matching the filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className={`hover:bg-stone-50/80 cursor-pointer transition-colors ${
                        selectedOrder?.id === order.id ? 'bg-emerald-50/60' : ''
                      }`}
                    >
                      <td className="p-4 font-mono font-bold text-stone-900">
                        {order.order_number}
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-stone-900">{order.customer_name}</p>
                        <p className="text-stone-400 text-[11px] font-mono">{order.customer_phone}</p>
                      </td>
                      <td className="p-4 text-stone-600">
                        {order.items?.length || 0} items
                      </td>
                      <td className="p-4 font-bold text-stone-900">
                        रु. {order.total_amount.toLocaleString('en-NP')}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            order.status === 'pending'
                              ? 'bg-amber-100 text-amber-900'
                              : order.status === 'confirmed'
                              ? 'bg-purple-100 text-purple-900'
                              : order.status === 'preparing'
                              ? 'bg-blue-100 text-blue-900'
                              : order.status === 'ready_for_pickup'
                              ? 'bg-emerald-100 text-emerald-900 font-black'
                              : order.status === 'completed'
                              ? 'bg-stone-200 text-stone-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {order.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="block text-[10px] font-bold text-stone-500">
                          {order.payment_method === 'MOBILE_BANKING' ? 'Mobile Banking' : 'Cash'}
                        </span>
                        <span
                          className={`font-semibold text-[11px] ${
                            order.payment_status === 'paid'
                              ? 'text-emerald-700'
                              : order.payment_status === 'pending_verification'
                              ? 'text-blue-700 font-bold'
                              : 'text-amber-700'
                          }`}
                        >
                          {order.payment_status === 'paid'
                            ? 'Paid'
                            : order.payment_status === 'pending_verification'
                            ? 'Verify Bank Ref'
                            : 'Unpaid'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOrder(order);
                          }}
                          className="text-emerald-700 hover:text-emerald-900 font-bold text-xs"
                        >
                          Details &gt;
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Order Detailed Action Card (5 cols) */}
        {selectedOrder && (
          <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/80 p-6 shadow-md space-y-6 animate-in slide-in-from-right-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                  Order Operations
                </span>
                <h3 className="text-xl font-black text-stone-900 font-mono">
                  {selectedOrder.order_number}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Details */}
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80 space-y-1 text-xs">
              <p>
                <strong>Customer Name:</strong> {selectedOrder.customer_name}
                {selectedOrder.customer_email && <span className="block break-all">{selectedOrder.customer_email}</span>}
              </p>
              <p>
                <strong>Phone Number:</strong>{' '}
                <a href={`tel:${selectedOrder.customer_phone}`} className="text-emerald-700 font-bold hover:underline">
                  {selectedOrder.customer_phone}
                </a>
              </p>
              {selectedOrder.customer_notes && (
                <p className="text-amber-900 bg-amber-50 p-2 rounded-lg border border-amber-200 mt-2">
                  <strong>Customer Note:</strong> {selectedOrder.customer_notes}
                </p>
              )}
              <div className="pt-2 border-t border-stone-200/80 mt-2">
                <Link
                  href={`/admin/customers?search=${encodeURIComponent(selectedOrder.customer_phone)}`}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                >
                  Track This Customer&apos;s Full Payment &amp; Order Ledger &rarr;
                </Link>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                Order Items ({selectedOrder.items?.length || 0})
              </h4>
              <div className="divide-y divide-stone-100 text-xs max-h-48 overflow-y-auto">
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} className="py-2 flex justify-between items-center">
                    <div>
                      <p className="font-bold text-stone-800">{item.product_name}</p>
                      <p className="text-stone-400 text-[11px]">
                        {item.quantity} {item.unit} × रु. {item.unit_price.toLocaleString('en-NP')}
                      </p>
                    </div>
                    <span className="font-bold text-stone-900">
                      रु. {item.subtotal.toLocaleString('en-NP')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-stone-200 flex justify-between font-black text-stone-900 text-sm">
                <span>Total Amount:</span>
                <span className="text-emerald-800">
                  रु. {selectedOrder.total_amount.toLocaleString('en-NP')}
                </span>
              </div>
            </div>

            {/* Quick Status Action Buttons */}
            <div className="space-y-3 pt-2 border-t border-stone-100">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                Update Fulfillment Status
              </h4>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => handleStatusChange(selectedOrder.id, 'confirmed')}
                  disabled={actionLoading || selectedOrder.status === 'confirmed'}
                  className="bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold py-2 px-3 rounded-xl border border-purple-200 transition-colors disabled:opacity-40"
                >
                  ✓ Confirm Order
                </button>

                <button
                  onClick={() => handleStatusChange(selectedOrder.id, 'preparing')}
                  disabled={actionLoading || selectedOrder.status === 'preparing'}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold py-2 px-3 rounded-xl border border-blue-200 transition-colors disabled:opacity-40"
                >
                  📦 Packing Items
                </button>

                <button
                  onClick={() => handleStatusChange(selectedOrder.id, 'ready_for_pickup')}
                  disabled={actionLoading || selectedOrder.status === 'ready_for_pickup'}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold py-2 px-3 rounded-xl border border-amber-200 transition-colors disabled:opacity-40"
                >
                  🔔 Ready for Pickup
                </button>

                <button
                  onClick={() => handleStatusChange(selectedOrder.id, 'completed')}
                  disabled={actionLoading || selectedOrder.status === 'completed'}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-3 rounded-xl shadow-xs transition-colors disabled:opacity-40"
                >
                  ✓ Complete & Handover
                </button>
              </div>

              {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'completed' && (
                <button
                  onClick={() => {
                    const reason = prompt('Please enter cancellation reason (stock will be restored automatically):');
                    if (reason) {
                      handleStatusChange(selectedOrder.id, 'cancelled');
                    }
                  }}
                  className="w-full text-red-600 hover:text-red-800 text-xs font-semibold py-1.5"
                >
                  Cancel Order & Restore Inventory
                </button>
              )}
            </div>

            {/* Payment Recording */}
            <div className="space-y-2.5 pt-2 border-t border-stone-100">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center justify-between">
                <span>
                  {selectedOrder.payment_method === 'MOBILE_BANKING'
                    ? 'Mobile Banking Verification'
                    : 'Cash Counter Payment'}
                </span>
                <span
                  className={
                    selectedOrder.payment_status === 'paid'
                      ? 'text-emerald-700'
                      : selectedOrder.payment_status === 'pending_verification'
                      ? 'text-blue-700'
                      : 'text-amber-700'
                  }
                >
                  {selectedOrder.payment_status.replace(/_/g, ' ').toUpperCase()}
                </span>
              </h4>

              {selectedOrder.payment_method === 'MOBILE_BANKING' && (
                <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 text-xs text-blue-950 space-y-1">
                  <p>
                    <strong>Method:</strong> Mobile Banking / QR
                  </p>
                  {selectedOrder.payment_bank_name && (
                    <p>
                      <strong>Customer Bank/App:</strong> {selectedOrder.payment_bank_name}
                    </p>
                  )}
                  <p>
                    <strong>Reference ID:</strong>{' '}
                    <span className="font-mono font-bold">
                      {selectedOrder.payment_reference || 'Will scan QR at counter'}
                    </span>
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => handlePaymentChange(selectedOrder.id, 'paid')}
                  disabled={actionLoading || selectedOrder.payment_status === 'paid'}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 rounded-xl transition-colors disabled:opacity-40"
                >
                  {selectedOrder.payment_method === 'MOBILE_BANKING'
                    ? 'Verify & Mark Paid'
                    : 'Mark Cash Paid'}
                </button>
                <button
                  onClick={() => handlePaymentChange(selectedOrder.id, 'unpaid')}
                  disabled={actionLoading || selectedOrder.payment_status === 'unpaid'}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs py-2 rounded-xl transition-colors disabled:opacity-40"
                >
                  Mark Unpaid
                </button>
              </div>
            </div>

            {/* Printable Counter Slip */}
            <div className="pt-2">
              <a
                href={`/receipt/${selectedOrder.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-stone-800 hover:bg-stone-900 text-white text-xs font-bold py-2.5 rounded-xl transition-colors"
              >
                <Printer className="w-4 h-4" />
                Open & Print Physical Counter Receipt Slip
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
