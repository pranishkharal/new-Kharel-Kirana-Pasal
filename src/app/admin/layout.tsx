'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Layers,
  FileSpreadsheet,
  Settings,
  Store,
  Menu,
  X,
  ShieldCheck,
  Coins,
  FileText,
  Users,
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Order Management', href: '/admin/orders', icon: Package },
    { name: 'Customers & Payments', href: '/admin/customers', icon: Users },
    { name: 'Product Catalog', href: '/admin/products', icon: ShoppingBag },
    { name: 'Inventory & Stock Logs', href: '/admin/inventory', icon: Layers },
    { name: 'CSV Bulk Import/Export', href: '/admin/import', icon: FileSpreadsheet },
    { name: 'Shop Business Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col md:flex-row">
      {/* Mobile Header Bar */}
      <div className="md:hidden bg-stone-900 text-white px-4 py-3 flex items-center justify-between border-b border-stone-800">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span className="font-extrabold text-sm tracking-wide">
            NKP Owner Portal
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-stone-800"
          aria-label="Toggle admin menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar for Desktop & Mobile Drawer */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } md:block w-full md:w-64 bg-stone-900 text-stone-300 flex-shrink-0 md:min-h-screen border-r border-stone-800 flex flex-col justify-between`}
      >
        <div className="p-5 space-y-6">
          {/* Brand & Badge */}
          <div className="border-b border-stone-800 pb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black text-sm">
                NK
              </div>
              <div>
                <h2 className="font-black text-white text-sm">New Kharel Kirana</h2>
                <span className="text-[10px] text-amber-400 font-bold block">
                  Owner & Staff Management
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-stone-400 bg-stone-800/80 px-2 py-1 rounded">
              <Store className="w-3.5 h-3.5 text-emerald-400" />
              <span>Tulsipur-9, Beluwa, Dang</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-stone-800 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 w-full bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold py-2.5 rounded-xl transition-colors"
          >
            <Store className="w-4 h-4 text-emerald-400" />
            View Live Customer Store
          </Link>
          <div className="text-center text-[10px] text-stone-500 pt-1">
            New Kharel Kirana • 9+ Yrs Trust
          </div>
        </div>
      </aside>

      {/* Main Admin Content Body */}
      <div className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-7xl">
        {children}
      </div>
    </div>
  );
}
