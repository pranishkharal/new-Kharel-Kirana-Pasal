import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { updateShopSettings } from '@/lib/data-store';
import { logSecurityEvent, requireAdminAuth } from '@/lib/security';
import { detectImageFormatFromBytes } from '@/lib/sanitize';
import { getClientIp } from '@/lib/rate-limit';

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  // Strictly Owner-Only for modifying shop payment QR code
  const auth = requireAdminAuth(request, ['owner']);
  if ('response' in auth) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'Please select a QR image file to upload.' },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { success: false, message: 'QR image size must be between 1 byte and 5MB.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Validate actual binary magic bytes (blocks disguised HTML/JS/script payloads)
    const detectedExt = detectImageFormatFromBytes(buffer);
    if (!detectedExt) {
      logSecurityEvent({
        event: 'MALICIOUS_UPLOAD_BLOCKED',
        actor: auth.session.username,
        ip: getClientIp(request),
        details: `Rejected upload with invalid binary signature (reported type: ${file.type}).`,
        severity: 'critical',
      });
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid image file signature. Only authentic PNG, JPG, or WEBP QR images are allowed.',
        },
        { status: 400 }
      );
    }

    const imagesDir = path.join(process.cwd(), 'public', 'images');
    if (!fs.existsSync(imagesDir)) {
      fs.mkdirSync(imagesDir, { recursive: true });
    }

    for (const oldExt of ['png', 'jpg', 'webp']) {
      const candidate = path.join(imagesDir, `payment-qr.${oldExt}`);
      if (fs.existsSync(candidate)) {
        fs.unlinkSync(candidate);
      }
    }

    const fileName = `payment-qr.${detectedExt}`;
    const targetPath = path.join(imagesDir, fileName);
    fs.writeFileSync(targetPath, buffer);

    const publicUrl = `/images/${fileName}?v=${Date.now()}`;
    await updateShopSettings({
      mobile_banking_qr_url: publicUrl,
      mobile_banking_enabled: true,
    });

    logSecurityEvent({
      event: 'PAYMENT_QR_UPDATED',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: `Uploaded new shop payment QR (${fileName}).`,
      severity: 'warning',
    });

    return NextResponse.json({ success: true, url: publicUrl });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to upload QR image' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = requireAdminAuth(request, ['owner']);
  if ('response' in auth) return auth.response;

  try {
    const imagesDir = path.join(process.cwd(), 'public', 'images');
    for (const oldExt of ['png', 'jpg', 'webp']) {
      const candidate = path.join(imagesDir, `payment-qr.${oldExt}`);
      if (fs.existsSync(candidate)) {
        fs.unlinkSync(candidate);
      }
    }
    await updateShopSettings({ mobile_banking_qr_url: null });

    logSecurityEvent({
      event: 'PAYMENT_QR_REMOVED',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: 'Owner removed uploaded shop payment QR.',
      severity: 'warning',
    });

    return NextResponse.json({ success: true, message: 'Payment QR removed' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to remove QR image' },
      { status: 500 }
    );
  }
}
