import { NextResponse } from 'next/server';
import { getShopSettings, updateShopSettings } from '@/lib/data-store';
import { getAdminSessionFromRequest, logSecurityEvent, requireAdminAuth } from '@/lib/security';
import { getClientIp } from '@/lib/rate-limit';
import { sanitizeSafeUrl, sanitizeText } from '@/lib/sanitize';
import { currentCustomer } from '@/lib/customer';

export async function GET(request: Request) {
  try {
    const settings = await getShopSettings();
    const isAdmin = Boolean(getAdminSessionFromRequest(request));

    if (!isAdmin && (!settings.mobile_banking_enabled || !currentCustomer(request))) {
      return NextResponse.json({
        success: true,
        data: {
          ...settings,
          bank_name: null,
          bank_account_name: null,
          bank_account_number: null,
          bank_branch: null,
          mobile_banking_instructions: null,
          mobile_banking_qr_url: null,
        },
      });
    }

    return NextResponse.json({ success: true, data: settings });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to load settings' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  // Strict Owner-Only access for shop identity, bank details, and QR URL
  const auth = requireAdminAuth(request, ['owner']);
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();

    const sanitizedUpdate: Record<string, unknown> = {};
    if (body.google_client_id !== undefined) {
      const id = String(body.google_client_id).trim();
      if (!/^[0-9]+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(id)) {
        return NextResponse.json({ success: false, message: 'Enter a valid Google Web client ID.' }, { status: 400 });
      }
      sanitizedUpdate.google_client_id = id;
    }
    const textFields: Array<[string, number]> = [
      ['shop_name', 120],
      ['shop_name_nepali', 120],
      ['tagline', 200],
      ['address', 200],
      ['landmark', 300],
      ['phone', 30],
      ['whatsapp', 30],
      ['opening_time', 30],
      ['closing_time', 30],
      ['weekly_off_notes', 200],
      ['pickup_instructions', 400],
      ['bank_name', 100],
      ['bank_branch', 100],
      ['bank_account_name', 100],
      ['bank_account_number', 60],
      ['mobile_banking_instructions', 400],
    ];

    for (const [field, maxLen] of textFields) {
      if (body[field] !== undefined) {
        sanitizedUpdate[field] = body[field] === null ? null : sanitizeText(body[field], maxLen) || null;
      }
    }

    if (body.is_accepting_orders !== undefined) {
      sanitizedUpdate.is_accepting_orders = Boolean(body.is_accepting_orders);
    }
    if (body.mobile_banking_enabled !== undefined) {
      sanitizedUpdate.mobile_banking_enabled = Boolean(body.mobile_banking_enabled);
    }
    if (body.min_order_amount !== undefined) {
      const minAmt = Number(body.min_order_amount);
      if (!isNaN(minAmt) && minAmt >= 0 && minAmt <= 100000) {
        sanitizedUpdate.min_order_amount = minAmt;
      } else {
        return NextResponse.json(
          { success: false, message: 'Minimum order amount must be between 0 and 100,000 NPR.' },
          { status: 400 }
        );
      }
    }
    if (body.mobile_banking_qr_url !== undefined) {
      if (body.mobile_banking_qr_url === null || body.mobile_banking_qr_url === '') {
        sanitizedUpdate.mobile_banking_qr_url = null;
      } else {
        const cleanUrl = sanitizeSafeUrl(body.mobile_banking_qr_url);
        if (!cleanUrl || (!cleanUrl.startsWith('/images/') && !cleanUrl.startsWith('https://'))) {
          return NextResponse.json(
            { success: false, message: 'QR image URL must be a local /images/ file or HTTPS URL.' },
            { status: 400 }
          );
        }
        sanitizedUpdate.mobile_banking_qr_url = cleanUrl;
      }
    }

    const updated = await updateShopSettings(sanitizedUpdate);

    logSecurityEvent({
      event: 'SHOP_SETTINGS_UPDATED',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: `Owner updated shop/payment settings (${Object.keys(sanitizedUpdate).join(', ')}).`,
      severity: 'warning',
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update settings' },
      { status: 400 }
    );
  }
}
