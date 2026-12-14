import React from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal, ShoppingBag, X } from 'lucide-react';
import { getCategories, getProducts } from '@/lib/data-store';
import ProductCard from '@/components/ProductCard';
import { getCategoryVisual } from '@/components/CategoryIcon';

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

  const buildShopHref = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      category,
      search,
      inStock,
      featured,
      sortBy,
      ...overrides,
    };
    for (const [k, v] of Object.entries(merged)) {
      if (v) params.set(k, v);
    }
    const qs = params.toString();
    return qs ? `/shop?${qs}` : '/shop';
  };

  return (
    <div className="market-catalog market-container py-6 sm:py-8 space-y-5 sm:space-y-7 min-w-0">
      {/* 1. Header & Breadcrumb */}
      <div className="market-catalog-intro space-y-2 min-w-0">
        <div className="flex items-center gap-2 text-xs text-stone-600">
          <Link href="/" className="hover:text-[#114B2F] font-medium">
            Home
          </Link>
          <span>/</span>
          <span className="text-stone-900 font-bold">Store</span>
          {selectedCategory && (
            <>
              <span>/</span>
              <span className="text-[#114B2F] font-bold">{selectedCategory.name}</span>
            </>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 min-w-0">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-black text-[#1B1917] break-words">
              {selectedCategory ? selectedCategory.name : featured === 'true' ? 'Pantry favourites' : 'Shop groceries'}
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              {selectedCategory?.nepali_name
                ? `${selectedCategory.nepali_name} • Showing ${products.length} ${products.length === 1 ? 'item' : 'items'} for counter pickup`
                : `Showing ${products.length} ${products.length === 1 ? 'item' : 'items'} ready for pickup at Tulsipur-9, Beluwa`}
            </p>
          </div>

          {search && (
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs text-emerald-900 w-fit">
              <span>
                Filter: <strong>&ldquo;{search}&rdquo;</strong>
              </span>
              <Link href={buildShopHref({ search: undefined })} aria-label="Clear search" className="hover:text-emerald-950 p-0.5">
                <X className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 2. Mobile Horizontal Department Strip (keeps products above the fold on 390px!) */}
      <nav aria-label="Departments" className="lg:hidden w-full max-w-full flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <Link
          href={buildShopHref({ category: undefined })}
          className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
            !category
              ? 'bg-[#114B2F] text-[#FFFDF9] border-[#114B2F]'
              : 'bg-[#FFFDF9] text-stone-800 border-stone-300'
          }`}
        >
          All Groceries
        </Link>
        {categories.map((cat) => {
          const isActive = cat.slug === category;
          return (
            <Link
              key={cat.id}
              href={buildShopHref({ category: cat.slug })}
              className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
                isActive
                  ? 'bg-[#114B2F] text-[#FFFDF9] border-[#114B2F]'
                  : 'bg-[#FFFDF9] text-stone-800 border-stone-300'
              }`}
            >
              {cat.name}
            </Link>
          );
        })}
      </nav>

      {/* 3. Compact Sort & Stock Filter Bar */}
      <div className="bg-[#FFFDF9] p-3 sm:p-4 rounded-2xl border border-stone-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href={buildShopHref({ inStock: inStock === 'true' ? undefined : 'true' })}
            className={`px-3 py-2 rounded-xl border font-bold transition-colors ${
              inStock === 'true'
                ? 'bg-[#114B2F] text-[#FFFDF9] border-[#114B2F]'
                : 'bg-[#F6F2EA] text-stone-800 border-stone-300 hover:bg-stone-200/60'
            }`}
          >
            In-Stock Only
          </Link>

          {(category || search || featured || inStock || sortBy) && (
            <Link
              href="/shop"
              className="px-3 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-100 font-semibold"
            >
              Reset
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1 bg-[#F6F2EA] p-1 rounded-xl text-xs max-w-full">
          <span className="text-stone-600 font-semibold px-2 hidden sm:inline">Sort:</span>
          <Link
            href={buildShopHref({ sortBy: 'featured' })}
            className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
              !sortBy || sortBy === 'featured'
                ? 'bg-[#FFFDF9] text-stone-950 shadow-xs font-bold'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            Popular
          </Link>

          <Link
            href={buildShopHref({ sortBy: 'price_asc' })}
            className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
              sortBy === 'price_asc'
                ? 'bg-[#FFFDF9] text-stone-950 shadow-xs font-bold'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            Low → High
          </Link>

          <Link
            href={buildShopHref({ sortBy: 'price_desc' })}
            className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
              sortBy === 'price_desc'
                ? 'bg-[#FFFDF9] text-stone-950 shadow-xs font-bold'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            High → Low
          </Link>
        </div>
      </div>

      {/* 4. Main Catalog Layout (Sticky Desktop Sidebar + Products Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-1 space-y-4 lg:sticky lg:top-32 self-start">
          <div className="bg-[#FFFDF9] p-4 rounded-2xl border border-stone-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-2.5">
              <h3 className="font-extrabold text-stone-900 text-sm flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#114B2F]" />
                Departments (वर्गहरू)
              </h3>
              {category && (
                <Link href="/shop" className="text-xs text-red-700 font-bold hover:underline">
                  Reset
                </Link>
              )}
            </div>

            <nav className="space-y-1">
              <Link
                href={buildShopHref({ category: undefined })}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  !category ? 'bg-[#114B2F] text-[#FFFDF9]' : 'text-stone-800 hover:bg-[#F6F2EA]'
                }`}
              >
                <span>All Categories (सबै)</span>
              </Link>

              {categories.map((cat) => {
                const isActive = cat.slug === category;
                const { Icon } = getCategoryVisual(cat.slug);
                return (
                  <Link
                    key={cat.id}
                    href={buildShopHref({ category: cat.slug })}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-colors ${
                      isActive
                        ? 'bg-[#114B2F] text-[#FFFDF9] font-bold'
                        : 'text-stone-800 hover:bg-[#F6F2EA] font-semibold'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full shrink-0 ${
                        isActive ? 'bg-emerald-800 text-emerald-100' : 'bg-stone-200/80 text-stone-700'
                      }`}
                    >
                      {cat.product_count ?? 0}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div
            className="bg-[#114B2F] text-[#FFFDF9] p-4 rounded-2xl space-y-2 text-xs"
            style={{ backgroundColor: '#114B2F' }}
          >
            <div className="flex items-center gap-2 text-amber-300 font-extrabold">
              <ShoppingBag className="w-4 h-4" />
              Counter Pickup Store
            </div>
            <p className="text-emerald-100 text-xs leading-relaxed">
              Fresh stock packed directly from our shelves at Tulsipur-9, Beluwa.
            </p>
            <p className="text-amber-300 font-bold text-xs">
              Support: 9848113881
            </p>
          </div>
        </aside>

        {/* Right Products Grid */}
        <section className="lg:col-span-3 min-w-0 space-y-6">
          {products.length === 0 ? (
            <div className="bg-[#FFFDF9] rounded-3xl border border-stone-200 p-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#F6F2EA] text-stone-500 flex items-center justify-center mx-auto">
                <Search className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-stone-900 text-base">
                No matching grocery items found
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 max-w-sm mx-auto">
                Try searching with terms like &ldquo;rice&rdquo;, &ldquo;dal&rdquo;, or &ldquo;oil&rdquo;, or clear filters to see all groceries.
              </p>
              <Link
                href="/shop"
                className="inline-block bg-[#114B2F] hover:bg-[#17603C] text-[#FFFDF9] text-xs font-bold px-5 py-2.5 rounded-xl"
              >
                Reset All Filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Mobile Counter Pickup Notice below grid */}
          <div
            className="lg:hidden bg-[#114B2F] text-[#FFFDF9] p-4 rounded-2xl flex items-center justify-between gap-3 text-xs"
            style={{ backgroundColor: '#114B2F' }}
          >
            <div>
              <p className="font-extrabold text-amber-300">Counter Pickup • Tulsipur-9, Beluwa</p>
              <p className="text-emerald-100 mt-0.5">Pay Cash or QR when collecting your bag.</p>
            </div>
            <a
              href="tel:9848113881"
              className="bg-amber-400 text-stone-950 font-black px-3 py-2 rounded-xl shrink-0"
            >
              9848113881
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
