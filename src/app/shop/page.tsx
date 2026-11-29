import React from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal, ShoppingBag, X } from 'lucide-react';
import { getCategories, getProducts } from '@/lib/data-store';
import ProductCard from '@/components/ProductCard';


interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    featured?: string;
    inStock?: string;
    sortBy?: 'featured' | 'price_asc' | 'price_desc' | 'name';
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category, search, featured, inStock, sortBy } = await searchParams;

  const categories = await getCategories();
  const products = await getProducts({
    categorySlug: category,
    search,
    featuredOnly: featured === 'true',
    inStockOnly: inStock === 'true',
    sortBy: sortBy || 'featured',
  });

  const selectedCategory = categories.find((c) => c.slug === category);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* 1. Header & Breadcrumb */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <span>/</span>
          <span className="text-stone-900 font-semibold">Store</span>
          {selectedCategory && (
            <>
              <span>/</span>
              <span className="text-emerald-700 font-bold">{selectedCategory.name}</span>
            </>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
              {selectedCategory ? selectedCategory.name : 'All Grocery Items (सबै किराना सामानहरू)'}
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              {selectedCategory?.nepali_name
                ? `${selectedCategory.nepali_name} • Showing ${products.length} items available for counter pickup`
                : `Showing ${products.length} fresh staples ready for pickup at Tulsipur-9, Beluwa`}
            </p>
          </div>

          {/* Active Search Badge */}
          {search && (
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs text-emerald-800">
              <span>Search query: <strong>&ldquo;{search}&rdquo;</strong></span>
              <Link href="/shop" className="hover:text-emerald-950 p-0.5">
                <X className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 2. Filter & Sort Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Search Bar Form */}
        <form action="/shop" method="GET" className="flex-1 min-w-[240px] max-w-md relative">
          {category && <input type="hidden" name="category" value={category} />}
          <input
            type="text"
            name="search"
            defaultValue={search || ''}
            placeholder="Search items in store..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </form>

        {/* Quick Sorting Dropdown & In-Stock Pill */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* In-Stock Only filter link */}
          <Link
            href={`/shop?${new URLSearchParams({
              ...(category ? { category } : {}),
              ...(search ? { search } : {}),
              ...(inStock === 'true' ? {} : { inStock: 'true' }),
              ...(sortBy ? { sortBy } : {}),
            }).toString()}`}
            className={`px-3 py-2 rounded-xl border font-semibold transition-colors ${
              inStock === 'true'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
            }`}
          >
            In-Stock Only
          </Link>

          {/* Sort By options */}
          <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl">
            <span className="text-stone-500 font-medium px-2">Sort:</span>
            <Link
              href={`/shop?${new URLSearchParams({
                ...(category ? { category } : {}),
                ...(search ? { search } : {}),
                ...(inStock ? { inStock } : {}),
                sortBy: 'featured',
              }).toString()}`}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                !sortBy || sortBy === 'featured'
                  ? 'bg-white text-stone-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Popular
            </Link>

            <Link
              href={`/shop?${new URLSearchParams({
                ...(category ? { category } : {}),
                ...(search ? { search } : {}),
                ...(inStock ? { inStock } : {}),
                sortBy: 'price_asc',
              }).toString()}`}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                sortBy === 'price_asc'
                  ? 'bg-white text-stone-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Price: Low → High
            </Link>

            <Link
              href={`/shop?${new URLSearchParams({
                ...(category ? { category } : {}),
                ...(search ? { search } : {}),
                ...(inStock ? { inStock } : {}),
                sortBy: 'price_desc',
              }).toString()}`}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                sortBy === 'price_desc'
                  ? 'bg-white text-stone-900 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Price: High → Low
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Main Catalog Layout (Category Sidebar + Products Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Category Sidebar */}
        <aside className="lg:col-span-1 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
                Departments (वर्गहरू)
              </h3>
              {category && (
                <Link href="/shop" className="text-[11px] text-red-600 hover:underline">
                  Reset
                </Link>
              )}
            </div>

            <nav className="space-y-1">
              <Link
                href="/shop"
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  !category
                    ? 'bg-emerald-700 text-white'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <span>All Categories (सबै)</span>
              </Link>

              {categories.map((cat) => {
                const isActive = cat.slug === category;
                return (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${cat.slug}`}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                      isActive
                        ? 'bg-emerald-700 text-white font-bold'
                        : 'text-stone-700 hover:bg-stone-100 font-medium'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-emerald-800 text-emerald-100'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {cat.product_count ?? 0}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Shop Pickup Reminder Box */}
          <div className="bg-emerald-950 text-white p-5 rounded-2xl space-y-3 text-xs">
            <div className="flex items-center gap-2 text-amber-400 font-bold">
              <ShoppingBag className="w-4 h-4" />
              Counter Pickup Store
            </div>
            <p className="text-stone-300 text-[11px] leading-relaxed">
              All items are prepared directly from our physical shelves at Tulsipur-9, Beluwa.
            </p>
            <p className="text-amber-300 font-semibold text-[11px]">
              Questions? Call 9848113881
            </p>
          </div>
        </aside>

        {/* Right Products Grid */}
        <section className="lg:col-span-3">
          {products.length === 0 ? (
            <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-stone-900 text-base">
                No matching grocery items found
              </h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                We couldn&apos;t find any items matching your filter criteria. Try searching with common grocery terms like &ldquo;rice&rdquo;, &ldquo;dal&rdquo;, &ldquo;oil&rdquo; or reset your filters.
              </p>
              <Link
                href="/shop"
                className="inline-block bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs"
              >
                Reset All Filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
