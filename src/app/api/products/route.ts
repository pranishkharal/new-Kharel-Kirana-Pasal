import { NextResponse } from 'next/server';
import { getProducts, upsertProduct } from '@/lib/data-store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get('category') || undefined;
    const categoryId = searchParams.get('categoryId') || undefined;
    const search = searchParams.get('search') || undefined;
    const featuredOnly = searchParams.get('featured') === 'true';
    const inStockOnly = searchParams.get('inStock') === 'true';
    const sortBy = (searchParams.get('sortBy') as any) || undefined;
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const products = await getProducts({
      categorySlug,
      categoryId,
      search,
      featuredOnly,
      inStockOnly,
      sortBy,
      includeInactive,
    });

    return NextResponse.json({ success: true, count: products.length, data: products });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.price || !body.unit || !body.category_id) {
      return NextResponse.json(
        { success: false, message: 'Name, price, unit and category are required' },
        { status: 400 }
      );
    }

    const saved = await upsertProduct(body);
    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to save product' },
      { status: 400 }
    );
  }
}
