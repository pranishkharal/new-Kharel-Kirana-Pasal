'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import FloatingCartBar from '@/components/FloatingCartBar';

export default function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const isIsolatedPanel = pathname.startsWith('/admin') || pathname.startsWith('/receipt');

  if (isIsolatedPanel) {
    return <>{children}</>;
  }

  return (
    <CartProvider>
      <Header />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingCartBar />
    </CartProvider>
  );
}
