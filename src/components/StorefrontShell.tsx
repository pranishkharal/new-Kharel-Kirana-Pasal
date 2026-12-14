'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import FloatingCartBar from '@/components/FloatingCartBar';
import CookieBanner from '@/components/CookieBanner';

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
      <main id="main-content" tabIndex={-1} className="flex-1 w-full min-w-0 max-w-full overflow-x-clip bg-[#faf8f0] focus:outline-none">
        {children}
      </main>
      <Footer />
      {pathname !== '/login' && (
        <>
          <CookieBanner />
          <FloatingCartBar />
        </>
      )}
    </CartProvider>
  );
}
