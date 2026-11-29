import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  Store,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Phone,
  ArrowLeft,
  ShoppingBag,
} from 'lucide-react';
import { getProductById, getProducts } from '@/lib/data-store';
import ProductCard from '@/components/ProductCard';
import ProductDetailActions from './ProductDetailActions';


interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  // Related products from the same category
  const relatedProducts = (
    await getProducts({ categoryId: product.category_id, inStockOnly: true })
  )
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const effectivePrice = product.discount_price ?? product.price;
  const hasDiscount = Boolean(product.discount_price && product.discount_price < product.price);
  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = !isOutOfStock && product.stock_quantity <= product.low_stock_threshold;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      {/* 1. Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-stone-500">
        <Link href="/" className="hover:text-emerald-700">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-emerald-700">Store</Link>
        {product.category_slug && (
          <>
            <span>/</span>
            <Link
              href={`/shop?category=${product.category_slug}`}
              className="hover:text-emerald-700"
            >
              {product.category_name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-stone-900 font-semibold truncate max-w-[200px]">
          {product.name}
        </span>
      </div>

      {/* 2. Main Product Info Grid */}
      <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Left: Product Image */}
        <div className="relative aspect-square w-full rounded-2xl bg-stone-50 border border-stone-100 overflow-hidden flex items-center justify-center p-8">
          <Image
            src={product.image_url || '/images/products/placeholder.svg'}
            alt={product.name}
            fill
            priority
            className="object-contain p-6"
          />

          {hasDiscount && (
            <span className="absolute top-4 left-4 bg-amber-500 text-stone-950 text-xs font-black px-3 py-1 rounded-full shadow-xs">
              SAVE रु. {(product.price - (product.discount_price ?? 0)).toLocaleString('en-NP')}
            </span>
          )}

          {product.is_featured && (
            <span className="absolute top-4 right-4 bg-emerald-700 text-white text-xs font-bold px-3 py-1 rounded-full shadow-xs">
              Popular Pick
            </span>
          )}
        </div>

        {/* Right: Details & Purchase Options */}
        <div className="space-y-6">
          <div>
            {/* Department tag & SKU */}
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span className="font-bold text-emerald-700 uppercase tracking-wider">
                {product.category_name || 'Grocery'}
              </span>
              <span className="font-mono">SKU: {product.sku}</span>
            </div>

            {/* Names */}
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 mt-1">
              {product.name}
            </h1>
            {product.nepali_name && (
              <p className="text-base sm:text-lg font-bold text-stone-600 mt-0.5">
                {product.nepali_name}
              </p>
            )}
          </div>

          {/* Pricing Box */}
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/80 flex items-baseline justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-emerald-800">
                  रु. {effectivePrice.toLocaleString('en-NP')}
                </span>
                <span className="text-sm font-semibold text-stone-600">
                  / {product.unit}
                </span>
              </div>
              {hasDiscount && (
                <p className="text-xs text-stone-400 line-through mt-0.5">
                  Regular Price: रु. {product.price.toLocaleString('en-NP')}
                </p>
              )}
            </div>

            {/* Stock status indicator */}
            <div className="text-right">
              {isOutOfStock ? (
                <span className="inline-block bg-red-100 text-red-800 text-xs font-bold px-3 py-1 rounded-full">
                  Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="inline-block bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full">
                  Only {product.stock_quantity} {product.unit} remaining
                </span>
              ) : (
                <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
                  In Stock ({product.stock_quantity} available)
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Description / विवरण
            </h3>
            <p className="text-sm text-stone-700 leading-relaxed">
              {product.description ||
                'High-quality staple sourced fresh for New Kharel Kirana Pasal customers.'}
            </p>
          </div>

          {/* Client Interactive Quantity & Add to Cart component */}
          <ProductDetailActions product={product} />

          {/* Shop Pickup & Guarantee Checklist */}
          <div className="border-t border-stone-200 pt-6 space-y-3 text-xs text-stone-600">
            <div className="flex items-center gap-2.5">
              <Store className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                <strong>Shop Pickup:</strong> Collect at New Kharel Kirana Pasal, Tulsipur-9 Beluwa, Dang.
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                <strong>9+ Years Trust:</strong> Guaranteed authentic grocery staple. Zero compromise on quality.
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                <strong>Counter Timings:</strong> 6:30 AM – 7:30 PM (Daily). Pay cash upon inspection.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-stone-200 pb-4">
            <h2 className="text-xl sm:text-2xl font-black text-stone-900">
              Related Items in {product.category_name} (सम्बन्धित सामानहरू)
            </h2>
            <Link
              href={`/shop?category=${product.category_slug}`}
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              View More
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
