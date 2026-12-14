'use client';

import { type FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MapPin, Menu, Phone, Search, ShoppingBag, Store, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const links = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Groceries' },
  { href: '/track', label: 'Track order' },
  { href: '/feedback', label: 'Feedback' },
  { href: '/contact', label: 'Visit us' },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { totalItems, setIsCartOpen } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [account, setAccount] = useState('');

  useEffect(() => {
    fetch('/api/customer').then(response => response.json())
      .then(profile => setAccount(profile.email || profile.phone || '')).catch(() => {});
  }, []);

  async function signOut() {
    const response = await fetch('/api/customer', { method: 'DELETE' });
    if (!response.ok) {
      alert('Could not sign out. Please try again.');
      return;
    }
    window.location.replace('/');
  }

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileMenuOpen]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    router.push(`/shop?search=${encodeURIComponent(query)}`);
    setMobileMenuOpen(false);
  }

  return (
    <header className="market-header">
      <a href="#main-content" className="market-skip-link">Skip to main content</a>
      <div className="market-topbar">
        <div className="market-container">
          <Link href="/contact"><MapPin size={14} aria-hidden="true" /> Tulsipur-9, Beluwa, Dang</Link>
          <a href="tel:9848113881"><Phone size={13} aria-hidden="true" /> 9848113881</a>
          {account ? (
            <button type="button" title={account} onClick={signOut} className="cursor-pointer hover:underline shrink-0">Sign out</button>
          ) : (
            <Link href={pathname === '/track' ? '/login?next=/track' : '/login'} prefetch={false} className="shrink-0">Sign in</Link>
          )}
        </div>
      </div>
      <div className="market-container market-header-row">
        <Link href="/" className="market-brand" onClick={() => setMobileMenuOpen(false)}>
          <span className="market-brand-icon"><Store size={23} aria-hidden="true" /></span>
          <span><strong>New Kharel</strong><small>KIRANA PASAL</small></span>
        </Link>
        <nav className="market-nav" aria-label="Main navigation">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <form role="search" aria-label="Search groceries" onSubmit={handleSearch} className="market-search">
          <button type="submit" aria-label="Submit grocery search"><Search size={18} /></button>
          <input
            type="search"
            aria-label="Search groceries"
            placeholder="Search groceries"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </form>
        <button
          type="button"
          className="market-bag"
          aria-label={`Open shopping bag, ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
          onClick={() => {
            setMobileMenuOpen(false);
            setIsCartOpen(true);
          }}
        >
          <ShoppingBag size={19} aria-hidden="true" /><span>Bag</span><span className="market-bag-count">{totalItems}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="market-menu-toggle"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav id="mobile-navigation" className="market-mobile-nav" hidden={!mobileMenuOpen} aria-label="Mobile navigation">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={() => setMobileMenuOpen(false)}>{label}</Link>
          ))}
          <Link href="/about" aria-current={pathname === '/about' ? 'page' : undefined} onClick={() => setMobileMenuOpen(false)}>Our story</Link>
        </nav>
      </div>
    </header>
  );
}
