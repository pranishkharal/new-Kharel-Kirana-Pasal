import { NextResponse } from 'next/server';
import {
  AdminRole,
  createStaffAccount,
  getSecurityAuditLogs,
  listStaffPublic,
  logSecurityEvent,
  requireAdminAuth,
  updateStaffStatusOrPassword,
} from '@/lib/security';
import { getClientIp } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/sanitize';

export async function GET(request: Request) {
  const auth = requireAdminAuth(request, ['owner']);
  if ('response' in auth) return auth.response;

  return NextResponse.json({
    success: true,
    staff: listStaffPublic(),
    auditLogs: getSecurityAuditLogs(100),
  });
}

export async function POST(request: Request) {
  const auth = requireAdminAuth(request, ['owner']);
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    const staff = createStaffAccount({
      username: sanitizeText(body.username, 32),
      full_name: sanitizeText(body.full_name, 80),
      role: body.role as AdminRole,
      phone: sanitizeText(body.phone, 20),
      email: sanitizeText(body.email, 160),
      password: typeof body.password === 'string' ? body.password.slice(0, 128) : '',
    });

    logSecurityEvent({
      event: 'STAFF_CREATED',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: `Created ${staff.role} account "${staff.username}".`,
      severity: 'info',
    });

    return NextResponse.json({ success: true, data: staff }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to create staff account.' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  // Owners can update any staff; other logged-in staff can update ONLY their own password
  const auth = requireAdminAuth(request, ['owner', 'admin', 'staff', 'cashier']);
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    const targetId = sanitizeText(body.staffId, 80) || auth.session.sub;

    if (targetId !== auth.session.sub && auth.session.role !== 'owner') {
      return NextResponse.json(
        { success: false, message: 'Only the Owner can modify other staff accounts.' },
        { status: 403 }
      );
    }

    if (body.is_active !== undefined && auth.session.role !== 'owner') {
      return NextResponse.json(
        { success: false, message: 'Only the Owner can activate or deactivate accounts.' },
        { status: 403 }
      );
    }

    const updated = updateStaffStatusOrPassword({
      staffId: targetId,
      is_active: body.is_active !== undefined ? Boolean(body.is_active) : undefined,
      email:
        body.email !== undefined
          ? body.email === null
            ? null
            : sanitizeText(body.email, 160)
          : undefined,
      new_password:
        typeof body.new_password === 'string' && body.new_password.length > 0
          ? body.new_password.slice(0, 128)
          : undefined,
    });

    logSecurityEvent({
      event: body.new_password
        ? 'PASSWORD_CHANGED'
        : body.email !== undefined
        ? 'RECOVERY_EMAIL_UPDATED'
        : 'STAFF_STATUS_UPDATED',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: `Updated account "${updated.username}" (active=${updated.is_active}).`,
      severity: 'warning',
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to update staff account.' },
      { status: 400 }
    );
  }
}
