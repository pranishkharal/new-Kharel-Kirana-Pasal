import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Coins,
  Package,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ShoppingBag,
  ArrowRight,
  TrendingUp,
  Store,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import { getDashboardStats, getAllOrders, getProducts } from '@/lib/data-store';
import { getServerAdminSession } from '@/lib/security';


export default async function AdminDashboardPage() {
  const session = await getServerAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const stats = await getDashboardStats();
  const recentOrders = (await getAllOrders()).slice(0, 5);
  const lowStockProducts = (await getProducts({ includeInactive: false })).filter(
    (p) => p.stock_quantity <= p.low_stock_threshold
  );

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
            Owner Command Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 mt-0.5">
            Store Performance & Daily Operations
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Real-time shop sales, counter pickup queues, and inventory alerts for New Kharel Kirana Pasal.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/orders"
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Package className="w-4 h-4" />
            Manage Orders ({stats.pendingOrders + stats.readyOrders})
          </Link>

          <Link
            href="/admin/products"
            className="bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4 text-emerald-700" />
            Add Product
          </Link>
        </div>
      </div>

      {/* 2. Top Metric KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Completed Sales */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold">Total Completed Sales</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-800">
            रु. {stats.totalSales.toLocaleString('en-NP')}
          </p>
          <p className="text-[11px] text-stone-400">
            From {stats.completedOrders} completed counter pickups
          </p>
        </div>

        {/* Pending Orders */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold">Pending Pickup Orders</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-700">
            {stats.pendingOrders}
          </p>
          <p className="text-[11px] text-stone-400">
            Awaiting shop confirmation & packing
          </p>
        </div>

        {/* Ready for Pickup */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold">Ready for Pickup</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-blue-800">
            {stats.readyOrders}
          </p>
          <p className="text-[11px] text-stone-400">
            Packed & waiting for customer at counter
          </p>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-semibold">Low Stock Products</span>
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-red-700">
            {stats.lowStockProducts + stats.outOfStockProducts}
          </p>
          <p className="text-[11px] text-stone-400">
            {stats.outOfStockProducts} out of stock, {stats.lowStockProducts} near limit
          </p>
        </div>
      </div>

      {/* 3. Main Dashboard Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Recent Orders Pipeline (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-stone-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h2 className="font-bold text-stone-900 text-base">
                Recent Orders Feed (हालैका अर्डरहरू)
              </h2>
              <p className="text-xs text-stone-500">
                Live orders submitted by customers for counter pickup.
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
            >
              View All ({stats.totalOrders})
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-12 text-center text-xs text-stone-500 space-y-2">
              <Package className="w-8 h-8 text-stone-300 mx-auto" />
              <p>No orders placed yet. Orders will appear here in real time.</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100 text-xs">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50 p-2 rounded-xl transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-stone-900 text-sm">
                        {order.order_number}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          order.status === 'pending'
                            ? 'bg-amber-100 text-amber-900'
                            : order.status === 'ready_for_pickup'
                            ? 'bg-blue-100 text-blue-900'
                            : order.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {order.status.toUpperCase()}
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          order.payment_status === 'paid'
                            ? 'text-emerald-700'
                            : order.payment_status === 'pending_verification'
                            ? 'text-blue-700'
                            : 'text-stone-400'
                        }`}
                      >
                        ({order.payment_method === 'MOBILE_BANKING' ? 'Mobile Banking • ' : ''}
                        {order.payment_status === 'paid'
                          ? 'Paid'
                          : order.payment_status === 'pending_verification'
                          ? 'Pending Verification'
                          : 'Unpaid'})
                      </span>
                    </div>

                    <p className="text-stone-600">
                      <strong>{order.customer_name}</strong> • Phone: {order.customer_phone}
                    </p>
                    <p className="text-stone-400 text-[11px]">
                      {order.items?.length || 0} items • {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-black text-stone-900 text-sm">
                      रु. {order.total_amount.toLocaleString('en-NP')}
                    </span>
                    <Link
                      href={`/admin/orders`}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
                    >
                      Process
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Low Stock Alerts & Quick Tools (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Low Stock Warning Card */}
          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-bold text-stone-900 text-sm flex items-center gap-1.5 text-red-700">
                <AlertTriangle className="w-4 h-4" />
                Low Stock Alerts
              </h3>
              <Link href="/admin/inventory" className="text-xs text-stone-500 hover:underline">
                View All
              </Link>
            </div>

            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-stone-500 py-4 text-center">
                All inventory items are currently well stocked.
              </p>
            ) : (
              <div className="divide-y divide-stone-100 text-xs">
                {lowStockProducts.slice(0, 5).map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-stone-800 truncate max-w-[150px]">{p.name}</p>
                      <p className="text-stone-400 text-[11px]">SKU: {p.sku}</p>
                    </div>
                    <span className="font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                      {p.stock_quantity} {p.unit}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <Link
              href="/admin/inventory"
              className="block w-full text-center bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs py-2 rounded-xl transition-colors"
            >
              Open Stock Adjustment Manager
            </Link>
          </div>

          {/* Quick Operations Actions */}
          <div className="bg-stone-900 text-white rounded-3xl p-6 shadow-xs space-y-3">
            <h4 className="font-bold text-amber-400 text-sm">Quick Management Tools</h4>
            <div className="space-y-2 text-xs">
              <Link
                href="/admin/customers"
                className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-800/80 hover:bg-emerald-700 transition-colors font-semibold"
              >
                <span>Specific Customer Payments &amp; Ledger</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-300" />
              </Link>
              <Link
                href="/admin/products"
                className="flex items-center justify-between p-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 transition-colors"
              >
                <span>Add / Edit Store Products</span>
                <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
              </Link>
              <Link
                href="/admin/import"
                className="flex items-center justify-between p-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 transition-colors"
              >
                <span>Bulk CSV Import & Catalog Export</span>
                <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
              </Link>
              <Link
                href="/admin/settings"
                className="flex items-center justify-between p-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 transition-colors"
              >
                <span>Shop Timings & Contact Settings</span>
                <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
