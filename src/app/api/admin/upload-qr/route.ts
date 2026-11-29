import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { updateShopSettings } from '@/lib/data-store';

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: 'Please select a QR image file to upload.' },
        { status: 400 }
      );
    }

    const ext = ALLOWED_MIME_TO_EXT[file.type.toLowerCase()];
    if (!ext) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unsupported file format. Please upload PNG, JPG, or WEBP QR image.',
        },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { success: false, message: 'QR image size must be between 1 byte and 5MB.' },
        { status: 400 }
      );
    }

    const imagesDir = path.join(process.cwd(), 'public', 'images');
    if (!fs.existsSync(imagesDir)) {
      fs.mkdirSync(imagesDir, { recursive: true });
    }

    // Remove older payment-qr.* files so stale extensions do not remain
    for (const oldExt of ['png', 'jpg', 'webp']) {
      const candidate = path.join(imagesDir, `payment-qr.${oldExt}`);
      if (fs.existsSync(candidate)) {
        fs.unlinkSync(candidate);
      }
    }

    const fileName = `payment-qr.${ext}`;
    const targetPath = path.join(imagesDir, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(targetPath, buffer);

    const publicUrl = `/images/${fileName}?v=${Date.now()}`;
    await updateShopSettings({
      mobile_banking_qr_url: publicUrl,
      mobile_banking_enabled: true,
    });

    return NextResponse.json({ success: true, url: publicUrl });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to upload QR image' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const imagesDir = path.join(process.cwd(), 'public', 'images');
    for (const oldExt of ['png', 'jpg', 'webp']) {
      const candidate = path.join(imagesDir, `payment-qr.${oldExt}`);
      if (fs.existsSync(candidate)) {
        fs.unlinkSync(candidate);
      }
    }
    await updateShopSettings({ mobile_banking_qr_url: null });
    return NextResponse.json({ success: true, message: 'Payment QR removed' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to remove QR image' },
      { status: 500 }
    );
  }
}
