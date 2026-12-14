import { NextResponse } from 'next/server';
import { getProductById, deleteProduct, upsertProduct } from '@/lib/data-store';
import { getAdminSessionFromRequest, logSecurityEvent, requireAdminAuth } from '@/lib/security';
import { getClientIp } from '@/lib/rate-limit';
import { sanitizeSafeUrl, sanitizeText } from '@/lib/sanitize';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }
    if (!product.is_active && !getAdminSessionFromRequest(request)) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: product });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Error fetching product' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAdminAuth(request, ['owner', 'admin']);
  if ('response' in auth) return auth.response;

  try {
    const { id } = await params;
    const existing = await getProductById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const name = body.name !== undefined ? sanitizeText(body.name, 120) : existing.name;
    const unit = body.unit !== undefined ? sanitizeText(body.unit, 30) : existing.unit;
    const category_id =
      body.category_id !== undefined ? sanitizeText(body.category_id, 64) : existing.category_id;
    const price = body.price !== undefined ? Number(body.price) : existing.price;

    if (!name || !unit || !category_id || isNaN(price) || price < 0) {
      return NextResponse.json(
        { success: false, message: 'Valid name, non-negative price, unit and category are required' },
        { status: 400 }
      );
    }

    let discountPrice = existing.discount_price;
    if (body.discount_price !== undefined) {
      discountPrice =
        body.discount_price === null || body.discount_price === ''
          ? null
          : Number(body.discount_price);
    }
    if (
      discountPrice !== null &&
      (isNaN(discountPrice) || discountPrice < 0 || discountPrice >= price)
    ) {
      return NextResponse.json(
        { success: false, message: 'Discount price must be non-negative and less than regular price' },
        { status: 400 }
      );
    }

    const stockQty =
      body.stock_quantity !== undefined
        ? Math.max(0, Math.floor(Number(body.stock_quantity)))
        : existing.stock_quantity;
    const lowStock =
      body.low_stock_threshold !== undefined
        ? Math.max(0, Math.floor(Number(body.low_stock_threshold)))
        : existing.low_stock_threshold;

    if (isNaN(stockQty) || isNaN(lowStock)) {
      return NextResponse.json(
        { success: false, message: 'Stock and low-stock threshold must be valid numbers' },
        { status: 400 }
      );
    }

    const updated = await upsertProduct({
      id,
      name,
      nepali_name:
        body.nepali_name !== undefined
          ? sanitizeText(body.nepali_name, 120) || undefined
          : existing.nepali_name,
      sku: body.sku !== undefined ? sanitizeText(body.sku, 40) : existing.sku,
      category_id,
      description:
        body.description !== undefined
          ? sanitizeText(body.description, 500)
          : existing.description,
      price,
      discount_price: discountPrice,
      unit,
      stock_quantity: stockQty,
      low_stock_threshold: lowStock,
      is_featured:
        body.is_featured !== undefined ? Boolean(body.is_featured) : existing.is_featured,
      is_active: body.is_active !== undefined ? Boolean(body.is_active) : existing.is_active,
      image_url:
        body.image_url !== undefined
          ? sanitizeSafeUrl(body.image_url) || '/images/products/placeholder.svg'
          : existing.image_url,
    });

    logSecurityEvent({
      event: 'PRODUCT_UPDATED',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: `Updated product "${updated.name}" (SKU: ${updated.sku}).`,
      severity: 'info',
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Error updating product' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAdminAuth(request, ['owner', 'admin']);
  if ('response' in auth) return auth.response;

  try {
    const { id } = await params;
    const success = await deleteProduct(id);
    if (!success) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    logSecurityEvent({
      event: 'PRODUCT_DEACTIVATED',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: `Deactivated product ID ${id}.`,
      severity: 'warning',
    });

    return NextResponse.json({ success: true, message: 'Product deactivated' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Error deleting product' },
      { status: 500 }
    );
  }
}
