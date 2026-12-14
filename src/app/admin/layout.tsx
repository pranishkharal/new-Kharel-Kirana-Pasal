'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  MessageSquare,
  ShoppingBag,
  Package,
  Layers,
  FileSpreadsheet,
  Settings,
  Store,
  Menu,
  X,
  ShieldCheck,
  Users,
  LogOut,
  Lock,
} from 'lucide-react';
import { AdminRole } from '@/lib/security-types';

interface AuthUser {
  id: string;
  username: string;
  full_name: string;
  role: AdminRole;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const isLoginRoute = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginRoute) {
      setAuthChecked(true);
      return;
    }

    fetch('/api/admin/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (!data.authenticated || !data.user) {
          router.replace('/admin/login');
        } else {
          setAuthUser(data.user);
          setAuthChecked(true);
        }
      })
      .catch(() => {
        router.replace('/admin/login');
      });
  }, [isLoginRoute, pathname, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (!authChecked || !authUser) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-300 flex items-center justify-center p-4 text-xs">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>Verifying encrypted admin session...</span>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    setAuthUser(null);
    router.replace('/admin/login');
    router.refresh();
  };

  const allNavItems = [
    {
      name: 'Dashboard Overview',
      href: '/admin',
      icon: LayoutDashboard,
      roles: ['owner', 'admin', 'staff', 'cashier'],
    },
    {
      name: 'Order Management',
      href: '/admin/orders',
      icon: Package,
      roles: ['owner', 'admin', 'staff', 'cashier'],
    },
    {
      name: 'Customer Feedback',
      href: '/admin/feedback',
      icon: MessageSquare,
      roles: ['owner', 'admin'],
    },
    {
      name: 'Customers & Payments',
      href: '/admin/customers',
      icon: Users,
      roles: ['owner', 'admin', 'staff', 'cashier'],
    },
    {
      name: 'Product Catalog',
      href: '/admin/products',
      icon: ShoppingBag,
      roles: ['owner', 'admin'],
    },
    {
      name: 'Inventory & Stock Logs',
      href: '/admin/inventory',
      icon: Layers,
      roles: ['owner', 'admin', 'staff'],
    },
    {
      name: 'CSV Bulk Import/Export',
      href: '/admin/import',
      icon: FileSpreadsheet,
      roles: ['owner', 'admin'],
    },
    {
      name: 'Shop Business Settings',
      href: '/admin/settings',
      icon: Settings,
      roles: ['owner'],
    },
    {
      name: 'Staff & Security Center',
      href: '/admin/security',
      icon: ShieldCheck,
      roles: ['owner', 'admin', 'staff', 'cashier'],
    },
  ];

  const navItems = allNavItems.filter((item) => item.roles.includes(authUser.role));
  const currentRouteRule = allNavItems.find((item) =>
    item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)
  );
  const isRouteAllowed = !currentRouteRule || currentRouteRule.roles.includes(authUser.role);

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col md:flex-row">
      {/* Mobile Header Bar */}
      <div className="md:hidden bg-stone-900 text-white px-4 py-3 flex items-center justify-between border-b border-stone-800">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span className="font-extrabold text-sm tracking-wide">
            NKP Admin ({authUser.role.toUpperCase()})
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
          {/* Brand & Signed-In Role Badge */}
          <div className="border-b border-stone-800 pb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-black text-sm">
                NK
              </div>
              <div className="min-w-0">
                <h2 className="font-black text-white text-sm truncate">New Kharel Kirana</h2>
                <span className="text-[10px] text-amber-400 font-bold block truncate">
                  {authUser.full_name} ({authUser.role.toUpperCase()})
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-950/60 border border-emerald-800/60 px-2.5 py-1 rounded-lg">
              <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
              <span>Protected Admin Session</span>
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
            Customer Storefront
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full bg-red-950/70 hover:bg-red-900/80 text-red-200 border border-red-800/60 text-xs font-bold py-2.5 rounded-xl transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out Safely
          </button>
        </div>
      </aside>

      {/* Main Admin Content Body */}
      <div className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-7xl">
        {isRouteAllowed ? (
          children
        ) : (
          <div className="bg-white border border-red-200 rounded-3xl p-8 max-w-lg mx-auto text-center space-y-4 shadow-sm mt-8">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black text-stone-900">Restricted Admin Section</h1>
            <p className="text-sm text-stone-600">
              Your signed-in role (<strong>{authUser.role.toUpperCase()}</strong>) does not have permission to access <code>{pathname}</code>.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center justify-center bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl"
            >
              Return to Admin Dashboard
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
