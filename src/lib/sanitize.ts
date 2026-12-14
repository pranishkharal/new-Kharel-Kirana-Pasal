// ============================================================================
// INPUT SANITIZATION, MAGIC-BYTE VALIDATION & PRIVACY MASKING
// ============================================================================

export function sanitizeText(value: unknown, maxLength: number = 255): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeSafeUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Reject dangerous URI schemes
  if (/^(javascript|vbscript|data|file):/i.test(trimmed)) {
    return null;
  }

  // Allow relative local paths starting with single / (not // protocol-relative)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.slice(0, 500);
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 500);
    }
  } catch {
    return null;
  }

  return null;
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  // Neutralize CSV/Excel formula injection (=, +, -, @, tab, CR)
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function detectImageFormatFromBytes(buf: Buffer): 'png' | 'jpg' | 'webp' | null {
  if (buf.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
}

export function nepalMobile(value: unknown) {
  if (typeof value !== 'string' || value.length > 30) return '';
  const digits = value.replace(/[\s-]/g, '').replace(/^\+?977(?=9\d{9}$)/, '');
  return /^9\d{9}$/.test(digits) ? digits : '';
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return '***';
  return `${digits.slice(0, 2)}${'*'.repeat(digits.length - 4)}${digits.slice(-2)}`;
}

export function maskCustomerName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return parts[0] || 'Customer';
  return `${parts[0]} ${parts
    .slice(1)
    .map((p) => (p[0] ? `${p[0]}.` : ''))
    .join(' ')}`.trim();
}
