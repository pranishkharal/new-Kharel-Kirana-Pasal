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
    const body = await request.json();
    const updated = await upsertProduct({
      ...body,
      id,
      name: sanitizeText(body.name, 120),
      description: sanitizeText(body.description, 500),
      image_url: sanitizeSafeUrl(body.image_url) || undefined,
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
