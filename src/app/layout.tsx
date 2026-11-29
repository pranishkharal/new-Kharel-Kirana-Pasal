import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

export const metadata: Metadata = {
  title: 'New Kharel Kirana Pasal | न्यु खरेल किराना पसल — Tulsipur-9 Beluwa, Dang',
  description:
    'New Kharel Kirana Pasal in Tulsipur-9, Beluwa, Dang. Over 9+ years of trusted local community service. Fresh rice, lentils, pure mustard oil, spices, snacks, and daily grocery staples. Shop pickup & cash at counter.',
  keywords: [
    'New Kharel Kirana Pasal',
    'न्यु खरेल किराना पसल',
    'Grocery Tulsipur',
    'Kirana Pasal Beluwa Dang',
    'Rice Dal Oil Dang Nepal',
    'Tulsipur Beluwa Grocery Store',
  ],
  authors: [{ name: 'New Kharel Kirana Pasal' }],
  metadataBase: new URL('https://newkharelkirana.com.np'),
  openGraph: {
    title: 'New Kharel Kirana Pasal | 9+ Years Local Trust in Dang',
    description:
      'Order fresh groceries online for instant counter pickup at Tulsipur-9, Beluwa, Dang. Quality staples at fair prices.',
    siteName: 'New Kharel Kirana Pasal',
    locale: 'ne_NP',
    type: 'website',
  },
  icons: {
    icon: '/images/logo.svg',
    apple: '/images/logo.svg',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased scroll-smooth">
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-stone-50 text-stone-900 font-sans selection:bg-emerald-200 selection:text-emerald-900"
      >
        <CartProvider>
          <Header />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
