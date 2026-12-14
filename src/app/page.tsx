import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, ArrowUpRight, Clock3, MapPin, PackageCheck, QrCode, ShoppingBag, Store,
} from 'lucide-react';
import { getCategories, getProducts, getShopSettings } from '@/lib/data-store';
import ProductCard from '@/components/ProductCard';
import QuickBundles from '@/components/QuickBundles';
import { getCategoryVisual } from '@/components/CategoryIcon';

export default async function HomePage() {
  const [settings, categories, featuredProducts, staples] = await Promise.all([
    getShopSettings(),
    getCategories(),
    getProducts({ featuredOnly: true, inStockOnly: true }),
    getProducts({ inStockOnly: true }),
  ]);
  const featured = (featuredProducts.length ? featuredProducts : staples).slice(0, 8);
  const address = settings.address || 'Tulsipur-9, Beluwa, Dang';
  const hours = `${settings.opening_time || '6:30 AM'} – ${settings.closing_time || '7:30 PM'}`;

  return (
    <div className="market-home">
      <div className="market-container">
        <section className="market-hero" aria-labelledby="hero-title">
          <div className="market-hero-copy">
            <p className="market-eyebrow"><span /> YOUR KIRANA IN BELUWA</p>
            <h1 id="hero-title">Everyday staples.<br /><em>Close to home.</em></h1>
            <p className="market-hero-description">
              Rice, dal, cooking oil and the groceries you use every day. Order online and pick up at our shop.
            </p>
            <div className="market-hero-actions">
              <Link href="/shop" className="market-button market-button-bright">
                Shop groceries <ArrowRight aria-hidden="true" size={19} />
              </Link>
              <Link href="/track" className="market-button market-button-outline">
                Track order <ArrowUpRight aria-hidden="true" size={17} />
              </Link>
            </div>
          </div>

          <div className="market-hero-art">
            <Image
              src="/images/pantry-hero.webp"
              alt="Rice, lentils, mustard oil and ground spices"
              fill
              preload
              sizes="(max-width: 760px) 94vw, (max-width: 1360px) 54vw, 680px"
              className="object-cover"
            />
          </div>
        </section>

        <div className="market-services" aria-label="Store information">
          <div>
            <span className="market-service-icon"><Store aria-hidden="true" size={21} /></span>
            <div><strong>Pick up in store</strong><p>Order online, collect at the counter</p></div>
          </div>
          <div>
            <span className="market-service-icon"><QrCode aria-hidden="true" size={21} /></span>
            <div><strong>Pay at pickup</strong><p>Cash or QR at the counter</p></div>
          </div>
          <div>
            <span className="market-service-icon"><Clock3 aria-hidden="true" size={21} /></span>
            <div><strong>Shop hours</strong><p>{hours}</p></div>
          </div>
        </div>

        {categories.length > 0 && (
          <section className="market-section" aria-labelledby="category-title">
            <div className="market-section-header">
              <div>
                <p className="market-translation" lang="ne">सामानका वर्गहरू</p>
                <h2 id="category-title">Shop by category</h2>
              </div>
              <Link className="market-text-link" href="/shop">
                All groceries <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </div>
            <div className="market-category-grid">
              {categories.map((category) => {
                const { Icon, badgeBg, badgeText } = getCategoryVisual(category.slug);
                return (
                  <Link key={category.id} href={`/shop?category=${encodeURIComponent(category.slug)}`} className="market-category">
                    <span className={`market-category-icon ${badgeBg} ${badgeText}`}>
                      <Icon className="size-7" />
                    </span>
                    <span className="market-category-name">{category.name}</span>
                    {category.nepali_name && <span className="market-category-nepali" lang="ne">{category.nepali_name}</span>}
                    <ArrowUpRight aria-hidden="true" size={16} className="market-category-arrow" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {featured.length > 0 && (
          <section className="market-section" aria-labelledby="featured-title">
            <div className="market-section-header">
              <div>
                <p className="market-translation" lang="ne">लोकप्रिय किराना सामानहरू</p>
                <h2 id="featured-title">{featuredProducts.length ? 'Pantry favourites' : 'Groceries in stock'}</h2>
              </div>
              <Link className="market-text-link" href="/shop?inStock=true">
                Browse in-stock items <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </div>
            <div className="market-product-grid">
              {featured.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          </section>
        )}
      </div>

      <div className="market-home-bundles"><QuickBundles products={staples} /></div>

      <div className="market-container market-home-end">
        <section className="market-section" aria-labelledby="pickup-title">
          <div className="market-section-header">
            <div>
              <p className="market-translation" lang="ne">काउन्टरबाट सामान बुझ्ने तरिका</p>
              <h2 id="pickup-title">How pickup works</h2>
            </div>
          </div>
          <ol className="market-pickup-grid">
            <li><ShoppingBag aria-hidden="true" /><h3>Fill your bag</h3><p>Choose your groceries and submit your order online.</p></li>
            <li><PackageCheck aria-hidden="true" /><h3>Get your order number</h3><p>Use your order number to track pickup status.</p></li>
            <li><Store aria-hidden="true" /><h3>Collect and pay</h3><p>Show your order number at the counter, check your groceries and pay there.</p></li>
          </ol>
        </section>

        <section className="market-visit" aria-labelledby="visit-title">
          <div className="market-visit-photo">
            <Image src="/images/owners.webp" alt="The owners of New Kharel Kirana Pasal" fill sizes="(max-width: 760px) 94vw, 580px" className="object-cover" />
          </div>
          <div className="market-visit-copy">
            <p className="market-eyebrow"><span /> FAMILY-RUN IN BELUWA</p>
            <h2 id="visit-title">Visit our kirana.</h2>
            <p>{settings.shop_name || 'New Kharel Kirana Pasal'} has served the local community for over nine years.</p>
            <p className="market-visit-address"><MapPin aria-hidden="true" size={19} /> {address}</p>
            <Link href="/contact" className="market-button market-button-bright">
              Get directions <ArrowUpRight aria-hidden="true" size={18} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}