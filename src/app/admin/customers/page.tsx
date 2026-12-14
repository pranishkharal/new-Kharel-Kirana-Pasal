'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Users,
  Search,
  Coins,
  Smartphone,
  CheckCircle2,
  Clock,
  Phone,
  MessageSquare,
  Download,
  RefreshCw,
  X,
  Printer,
  AlertCircle,
} from 'lucide-react';
import { CustomerPaymentSummary, PaymentStatus } from '@/types';
import ApprovePhoneSignup from '@/components/ApprovePhoneSignup';
import SmsReceiverSetup, { type ReceiverStatus } from '@/components/SmsReceiverSetup';

function AdminCustomersContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [customers, setCustomers] = useState<CustomerPaymentSummary[]>([]);
  const [accounts, setAccounts] = useState<Array<{ name: string; email?: string; phone?: string; joined: string }>>([]);
  const [canApprove, setCanApprove] = useState(false);
  const [receiver, setReceiver] = useState<ReceiverStatus>();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'unpaid' | 'pending_verification' | 'paid'>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerPaymentSummary | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchCustomers = async (searchOverride?: string) => {
    setLoading(true);
    try {
      const q = searchOverride !== undefined ? searchOverride : searchQuery;
      const params = new URLSearchParams();
      if (q.trim()) params.set('search', q.trim());
      if (paymentFilter !== 'all') params.set('paymentFilter', paymentFilter);

      const res = await fetch(`/api/admin/customers?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        const list: CustomerPaymentSummary[] = data.data || [];
        setCustomers(list);
        setAccounts(data.accounts || []);
        setCanApprove(Array.isArray(data.accounts));
        setReceiver(data.receiver);
        setSelectedCustomer((prev) => {
          if (prev) {
            const refreshed = list.find((c) => c.phone === prev.phone);
            if (refreshed) return refreshed;
          }
          if (q.trim() && list.length === 1) return list[0];
          return prev ? list.find((c) => c.phone === prev.phone) || null : null;
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [paymentFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers();
  };

  const handleUpdateOrderPayment = async (orderId: string, newStatus: PaymentStatus) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payment_status: newStatus,
          updated_by: 'owner_customer_ledger',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback(`Payment updated to ${newStatus.toUpperCase()}`);
        await fetchCustomers();
      }
    } catch (err: any) {
      alert('Failed to update payment: ' + err.message);
    } finally {
      setActionLoading(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Customer Name',
      'Phone',
      'Total Orders',
      'Completed Orders',
      'Total Ordered (NPR)',
      'Total Paid (NPR)',
      'Pending Verification (NPR)',
      'Unpaid Due (NPR)',
      'Cash Orders',
      'Mobile Banking Orders',
      'Last Order Date',
    ];
    const rows = customers.map((c) => [
      `"${c.name.replace(/"/g, '""')}"`,
      `"${c.phone}"`,
      c.total_orders,
      c.completed_orders,
      c.total_ordered_amount,
      c.total_paid,
      c.pending_verification_amount,
      c.unpaid_amount,
      c.cash_orders_count,
      c.mobile_banking_orders_count,
      `"${new Date(c.last_order_at).toLocaleString()}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'kharel-kirana-customer-payments.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalCustomersCount = customers.length;
  const totalUnpaidSum = customers.reduce((s, c) => s + c.unpaid_amount, 0);
  const totalPendingVerifSum = customers.reduce((s, c) => s + c.pending_verification_amount, 0);
  const totalPaidSum = customers.reduce((s, c) => s + c.total_paid, 0);

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
            Customer Ledger &amp; Payment Tracker
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-0.5">
            Specific Customer Orders &amp; Payments (ग्राहक र भुक्तानी हिसाब)
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Search any customer by name, phone number, order number, or mobile banking reference ID to inspect their complete order and payment history.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            disabled={customers.length === 0}
            className="inline-flex items-center gap-1.5 bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-colors disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5 text-emerald-700" />
            Export Ledger CSV
          </button>
          <button
            onClick={() => fetchCustomers()}
            className="inline-flex items-center gap-1.5 bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {receiver && <SmsReceiverSetup status={receiver} onChange={setReceiver} />}
      {canApprove && (
        <details>
          <summary className="cursor-pointer font-bold text-sm text-emerald-900 mb-2">Manual SMS approval</summary>
          <ApprovePhoneSignup onApproved={() => fetchCustomers()} />
        </details>
      )}
      {accounts.length > 0 && (
        <details className="rounded-2xl border border-stone-200 bg-white p-5 text-sm">
          <summary className="font-bold cursor-pointer">Customer accounts ({accounts.length})</summary>
          <div className="max-h-80 overflow-y-auto divide-y divide-stone-200 mt-3">
            {accounts.filter(account => [account.name, account.email, account.phone].some(value =>
              value?.toLowerCase().includes(searchQuery.trim().toLowerCase())
            )).map(account => (
              <div key={`${account.email || account.phone}-${account.joined}`} className="py-3 flex flex-wrap justify-between gap-2">
                <div className="min-w-0 break-words">
                  <strong>{account.name || 'Customer'}</strong>
                  <p>{account.email || 'Phone sign-in'}</p>
                  <p className="text-xs text-stone-500">Joined {new Date(account.joined).toLocaleDateString()}</p>
                </div>
                {account.phone ? <a className="text-emerald-800 font-bold" href={'tel:' + account.phone}>{account.phone}</a> : 'No order yet'}
              </div>
            ))}
          </div>
        </details>
      )}
      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold animate-in fade-in">
          {feedback}
        </div>
      )}

      {/* 2. Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-stone-500 flex items-center justify-between">
            Tracked Customers
            <Users className="w-4 h-4 text-emerald-700" />
          </span>
          <p className="text-2xl font-black text-stone-900">{totalCustomersCount}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-stone-500 flex items-center justify-between">
            Verified Paid Total
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </span>
          <p className="text-2xl font-black text-emerald-800">
            रु. {totalPaidSum.toLocaleString('en-NP')}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-stone-500 flex items-center justify-between">
            Pending Bank Verification
            <Smartphone className="w-4 h-4 text-blue-700" />
          </span>
          <p className="text-2xl font-black text-blue-800">
            रु. {totalPendingVerifSum.toLocaleString('en-NP')}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-stone-500 flex items-center justify-between">
            Unpaid Counter Dues
            <AlertCircle className="w-4 h-4 text-amber-600" />
          </span>
          <p className="text-2xl font-black text-amber-700">
            रु. {totalUnpaidSum.toLocaleString('en-NP')}
          </p>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'all', label: 'All Customers' },
            { id: 'pending_verification', label: 'Verify Mobile Banking' },
            { id: 'unpaid', label: 'Unpaid Dues' },
            { id: 'paid', label: 'Fully Settled' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPaymentFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                paymentFilter === tab.id
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2 min-w-[280px] flex-1 max-w-md">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search name, phone, NKP-2026-..., or Txn Ref..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <button
            type="submit"
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2 rounded-xl"
          >
            Find
          </button>
        </form>
      </div>

      {/* 4. Customers Table & Specific Customer Ledger Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${selectedCustomer ? 'lg:col-span-6' : 'lg:col-span-12'} bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Customer &amp; Phone</th>
                  <th className="p-4">Orders</th>
                  <th className="p-4">Paid (रु.)</th>
                  <th className="p-4">Unpaid / Verify</th>
                  <th className="p-4 text-right">Ledger</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-stone-400">
                      No matching customers found yet. Orders placed by customers appear here automatically grouped by phone number.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => {
                    const due = c.unpaid_amount + c.pending_verification_amount;
                    return (
                      <tr
                        key={c.phone}
                        onClick={() => setSelectedCustomer(c)}
                        className={`hover:bg-stone-50/80 cursor-pointer transition-colors ${
                          selectedCustomer?.phone === c.phone ? 'bg-emerald-50/70' : ''
                        }`}
                      >
                        <td className="p-4">
                          <p className="font-bold text-stone-900">{c.name}</p>
                          <p className="text-stone-500 font-mono text-[11px]">{c.phone}</p>
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-stone-800">{c.total_orders} total</span>
                          <span className="block text-[10px] text-stone-400">
                            {c.cash_orders_count} Cash • {c.mobile_banking_orders_count} Mobile
                          </span>
                        </td>
                        <td className="p-4 font-bold text-emerald-800">
                          रु. {c.total_paid.toLocaleString('en-NP')}
                        </td>
                        <td className="p-4">
                          {c.pending_verification_amount > 0 && (
                            <span className="block text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full w-fit mb-1">
                              Verify: रु. {c.pending_verification_amount.toLocaleString('en-NP')}
                            </span>
                          )}
                          {c.unpaid_amount > 0 ? (
                            <span className="font-bold text-amber-700">
                              Due: रु. {c.unpaid_amount.toLocaleString('en-NP')}
                            </span>
                          ) : due === 0 ? (
                            <span className="text-emerald-600 font-semibold text-[11px]">Settled</span>
                          ) : null}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCustomer(c);
                            }}
                            className="text-emerald-700 hover:text-emerald-900 font-bold text-xs"
                          >
                            View &gt;
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Specific Customer Payment & Order History Drawer */}
        {selectedCustomer && (
          <div className="lg:col-span-6 bg-white rounded-3xl border border-stone-200/80 p-6 shadow-md space-y-5 animate-in slide-in-from-right-4">
            <div className="flex items-start justify-between border-b border-stone-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                  Customer Payment &amp; Order History
                </span>
                <h2 className="text-xl font-black text-stone-900">
                  {selectedCustomer.name}
                </h2>
                <p className="text-xs text-stone-500 font-mono">
                  Phone: {selectedCustomer.phone}
                  {selectedCustomer.all_names.length > 1
                    ? ` (Also used: ${selectedCustomer.all_names.join(', ')})`
                    : ''}
                </p>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Balance Breakdown + Quick Contact */}
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200/80">
                <span className="text-stone-500 text-[10px] block">Total Ordered</span>
                <span className="font-black text-stone-900 text-sm">
                  रु. {selectedCustomer.total_ordered_amount.toLocaleString('en-NP')}
                </span>
              </div>
              <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200/80">
                <span className="text-emerald-700 text-[10px] block">Verified Paid</span>
                <span className="font-black text-emerald-800 text-sm">
                  रु. {selectedCustomer.total_paid.toLocaleString('en-NP')}
                </span>
              </div>
              <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200/80">
                <span className="text-amber-800 text-[10px] block">Due / Verify</span>
                <span className="font-black text-amber-900 text-sm">
                  रु. {(selectedCustomer.unpaid_amount + selectedCustomer.pending_verification_amount).toLocaleString('en-NP')}
                </span>
              </div>
            </div>

            <div className="flex gap-2 text-xs">
              <a
                href={`tel:${selectedCustomer.phone}`}
                className="flex-1 flex items-center justify-center gap-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold py-2 rounded-xl"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-700" />
                Call Customer
              </a>
              <a
                href={`https://wa.me/977${selectedCustomer.phone}?text=${encodeURIComponent(
                  `Namaste ${selectedCustomer.name}, this is New Kharel Kirana Pasal regarding your pickup order(s). Total remaining balance: Rs. ${
                    selectedCustomer.unpaid_amount + selectedCustomer.pending_verification_amount
                  }.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold py-2 rounded-xl border border-emerald-200"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                WhatsApp Reminder
              </a>
            </div>

            {/* Chronological Order & Payment Timeline */}
            <div className="space-y-3 pt-2 border-t border-stone-100 max-h-[520px] overflow-y-auto pr-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                All Orders ({selectedCustomer.orders.length})
              </h3>

              {selectedCustomer.orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-stone-50 rounded-2xl border border-stone-200/80 p-4 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-stone-900 text-sm">
                          {order.order_number}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-700 uppercase">
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-400">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>

                    <span className="font-black text-emerald-800 text-sm">
                      रु. {order.total_amount.toLocaleString('en-NP')}
                    </span>
                  </div>

                  {/* Items summary */}
                  <div className="text-[11px] text-stone-600 bg-white p-2.5 rounded-xl border border-stone-100 space-y-0.5">
                    {order.items?.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.product_name} × {item.quantity} {item.unit}
                        </span>
                        <span className="font-semibold">
                          रु. {item.subtotal.toLocaleString('en-NP')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Payment Breakdown */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div>
                      <span className="font-bold text-stone-700">
                        {order.payment_method === 'MOBILE_BANKING'
                          ? '📱 Mobile Banking / QR'
                          : '💵 Cash at Shop'}
                      </span>
                      {order.payment_reference && (
                        <span className="block font-mono text-blue-800 font-bold">
                          Ref: {order.payment_reference}
                          {order.payment_bank_name ? ` (${order.payment_bank_name})` : ''}
                        </span>
                      )}
                    </div>

                    <span
                      className={`font-bold px-2.5 py-0.5 rounded-full ${
                        order.payment_status === 'paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.payment_status === 'pending_verification'
                          ? 'bg-blue-100 text-blue-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {order.payment_status.replace(/_/g, ' ').toUpperCase()}
                    </span>
                  </div>

                  {/* Per-Order Payment Action Buttons */}
                  {order.status !== 'cancelled' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-200/70">
                      {order.payment_status !== 'paid' ? (
                        <button
                          onClick={() => handleUpdateOrderPayment(order.id, 'paid')}
                          disabled={actionLoading}
                          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40"
                        >
                          {order.payment_method === 'MOBILE_BANKING'
                            ? '✓ Verify Mobile Banking & Mark Paid'
                            : '✓ Mark Cash Paid'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateOrderPayment(order.id, 'unpaid')}
                          disabled={actionLoading}
                          className="bg-stone-200 hover:bg-stone-300 text-stone-700 font-semibold text-[11px] px-3 py-1.5 rounded-lg"
                        >
                          Revert to Unpaid
                        </button>
                      )}

                      <Link
                        href={`/receipt/${order.id}`}
                        target="_blank"
                        className="ml-auto inline-flex items-center gap-1 text-stone-600 hover:text-stone-900 font-semibold text-[11px]"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Slip
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminCustomersPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-stone-500">Loading customer payment ledger...</div>}>
      <AdminCustomersContent />
    </Suspense>
  );
}
