import Link from 'next/link';
import { Store } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="market-footer">
      <div className="market-container market-footer-grid">
        <div>
          <Link href="/" className="market-brand">
            <span className="market-brand-icon"><Store size={23} aria-hidden="true" /></span>
            <span><strong>New Kharel</strong><small>KIRANA PASAL</small></span>
          </Link>
          <p className="market-footer-description" lang="ne">
            तुलसीपुर-९ बेलुवा, दाङमा ९ वर्षभन्दा बढीको स्थानीय किराना सेवा।
          </p>
        </div>

        <div>
          <h2>Visit the shop</h2>
          <address>
            Tulsipur-9, Beluwa, Dang, Nepal<br />
            Pulchowk, past Pateya Khola bridge on the road to Dhakeri/Doghre, on the left.
          </address>
          <p className="mt-2">6:30 AM – 7:30 PM. Saturday hours may vary.</p>
          <p className="mt-2">
            <a href="tel:9848113881">9848113881</a>
            {' · '}
            <a href="https://wa.me/9779848113881">WhatsApp</a>
          </p>
        </div>

        <div>
          <h2>Shop</h2>
          <ul>
            <li><Link href="/shop">Browse groceries</Link></li>
            <li><Link href="/track">Track your order</Link></li>
            <li><Link href="/feedback">Leave feedback or check a reply</Link></li>
            <li><Link href="/about">Our story</Link></li>
            <li><Link href="/contact">Directions and contact</Link></li>
          </ul>
        </div>

        <div>
          <h2>Policies</h2>
          <ul>
            <li><Link href="/privacy">Privacy and storage</Link></li>
            <li><Link href="/terms">Pickup terms</Link></li>
            <li><Link href="/privacy#deletion">Request data deletion</Link></li>
          </ul>
        </div>
      </div>
      <div className="market-container market-footer-bottom">
        <p>© 2026 New Kharel Kirana Pasal</p>
      </div>
    </footer>
  );
}
