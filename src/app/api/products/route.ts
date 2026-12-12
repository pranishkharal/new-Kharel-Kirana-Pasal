import { NextResponse } from 'next/server';
import { getProducts, upsertProduct } from '@/lib/data-store';
import { getAdminSessionFromRequest, logSecurityEvent, requireAdminAuth } from '@/lib/security';
import { sanitizeSafeUrl, sanitizeText } from '@/lib/sanitize';
import { getClientIp } from '@/lib/rate-limit';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = sanitizeText(searchParams.get('category'), 80) || undefined;
    const categoryId = sanitizeText(searchParams.get('categoryId'), 80) || undefined;
    const search = sanitizeText(searchParams.get('search'), 100) || undefined;
    const featuredOnly = searchParams.get('featured') === 'true';
    const inStockOnly = searchParams.get('inStock') === 'true';
    const sortBy = (searchParams.get('sortBy') as any) || undefined;

    // Only authenticated admin/staff can request inactive products
    const requestedInactive = searchParams.get('includeInactive') === 'true';
    const includeInactive = requestedInactive && Boolean(getAdminSessionFromRequest(request));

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
  const auth = requireAdminAuth(request, ['owner', 'admin']);
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    const name = sanitizeText(body.name, 120);
    const unit = sanitizeText(body.unit, 30);
    const category_id = sanitizeText(body.category_id, 64);
    const price = Number(body.price);

    if (!name || !unit || !category_id || isNaN(price) || price < 0) {
      return NextResponse.json(
        { success: false, message: 'Valid name, non-negative price, unit and category are required' },
        { status: 400 }
      );
    }

    const discountPrice =
      body.discount_price !== null && body.discount_price !== undefined && body.discount_price !== ''
        ? Number(body.discount_price)
        : null;
    if (discountPrice !== null && (isNaN(discountPrice) || discountPrice < 0 || discountPrice >= price)) {
      return NextResponse.json(
        { success: false, message: 'Discount price must be non-negative and less than regular price' },
        { status: 400 }
      );
    }

    const saved = await upsertProduct({
      ...body,
      name,
      nepali_name: sanitizeText(body.nepali_name, 120) || undefined,
      sku: sanitizeText(body.sku, 40),
      description: sanitizeText(body.description, 500),
      price,
      discount_price: discountPrice,
      unit,
      category_id,
      stock_quantity: Math.max(0, Math.floor(Number(body.stock_quantity ?? 0))),
      low_stock_threshold: Math.max(0, Math.floor(Number(body.low_stock_threshold ?? 5))),
      image_url: sanitizeSafeUrl(body.image_url) || '/images/products/placeholder.svg',
    });

    logSecurityEvent({
      event: body.id ? 'PRODUCT_UPDATED' : 'PRODUCT_CREATED',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: `${body.id ? 'Updated' : 'Created'} product "${saved.name}" (SKU: ${saved.sku}).`,
      severity: 'info',
    });

    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to save product' },
      { status: 400 }
    );
  }
}
