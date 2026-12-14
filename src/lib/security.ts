// ============================================================================
// NEW KHAREL KIRANA PASAL — SECURITY, CRYPTO AUTH, RBAC & AUDIT LOG ENGINE
// ============================================================================

if (typeof window !== 'undefined') {
  throw new Error('SECURITY VIOLATION: Server-only security module cannot run in browser.');
}

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { UserRole } from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const SECRETS_FILE = path.join(DATA_DIR, '.secrets.json');
const SETUP_KEY_FILE = path.join(DATA_DIR, '.setup-key.txt');
const AUDIT_FILE = path.join(DATA_DIR, 'security-audit.json');

export const ADMIN_SESSION_COOKIE = 'nkp_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export type AdminRole = Exclude<UserRole, 'customer'>; // 'owner' | 'admin' | 'staff' | 'cashier'

export interface StoredStaffAccount {
  id: string;
  username: string;
  full_name: string;
  role: AdminRole;
  phone: string;
  email?: string | null;
  password_hash: string; // salt:scryptHex
  token_version: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface PasswordResetOtp {
  id: string;
  staff_id: string;
  email: string;
  otp_hash: string; // salt:sha256Hex
  expires_at: number;
  attempts: number;
  created_at: number;
}

interface SecretsVault {
  smsReceiver?: { phone: string; keyHash: string; lastReceived?: string };
  sessionSecret: string;
  receiptSecret: string;
  setupKey: string | null;
  staff: StoredStaffAccount[];
  resetTokens?: PasswordResetOtp[];
}

export interface AdminSessionPayload {
  sub: string;
  username: string;
  full_name: string;
  role: AdminRole;
  email?: string | null;
  token_version: number;
  iat: number;
  exp: number;
}

export interface SecurityAuditEntry {
  id: string;
  event: string;
  actor: string;
  ip: string;
  details: string;
  severity: 'info' | 'warning' | 'critical';
  created_at: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function atomicWriteJson(filePath: string, data: unknown): void {
  ensureDataDir();
  const tmp = `${filePath}.tmp.${Date.now()}.${Math.random().toString(36).slice(2, 7)}`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { encoding: 'utf-8', mode: 0o600 });
  fs.renameSync(tmp, filePath);
}

function loadVault(): SecretsVault {
  ensureDataDir();

  if (!fs.existsSync(SECRETS_FILE)) {
    const setupKey = crypto.randomBytes(12).toString('hex'); // 24-char one-time setup token
    const vault: SecretsVault = {
      sessionSecret:
        process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32
          ? process.env.ADMIN_SESSION_SECRET
          : crypto.randomBytes(32).toString('hex'),
      receiptSecret: crypto.randomBytes(32).toString('hex'),
      setupKey,
      staff: [],
    };
    atomicWriteJson(SECRETS_FILE, vault);
    // Write one-time setup token locally for owner machine convenience (gitignored)
    if (!process.env.ADMIN_OWNER_PASSWORD && !process.env.ADMIN_OWNER_PASSWORD_HASH) {
      fs.writeFileSync(
        SETUP_KEY_FILE,
        `NEW KHAREL KIRANA PASAL - ONE-TIME OWNER SETUP KEY\n` +
          `Use this key once at /admin/login to create your Owner password:\n\n` +
          `SETUP KEY: ${setupKey}\n\n` +
          `(This file is deleted automatically once setup completes.)\n`,
        { encoding: 'utf-8', mode: 0o600 }
      );
    }
    return vault;
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(SECRETS_FILE, 'utf-8')) as SecretsVault;
    return parsed;
  } catch {
    throw new Error('Failed to load security vault');
  }
}

function saveVault(vault: SecretsVault): void {
  atomicWriteJson(SECRETS_FILE, vault);
}

export function smsReceiverStatus(phone: string) {
  const receiver = loadVault().smsReceiver;
  const addressFile = path.join(DATA_DIR, '.sms-bridge-host');
  const host = fs.existsSync(addressFile) ? fs.readFileSync(addressFile, 'utf8').trim() : '';
  return {
    phone, paired: !!receiver && receiver.phone === phone,
    endpoint: /^[a-z0-9.-]+\.ts\.net$/.test(host) ? 'https://' + host + ':8443/api/customer/phone/inbound' : undefined,
    lastReceived: receiver?.phone === phone ? receiver.lastReceived : undefined,
  };
}

export function configureSmsReceiver(phone: string | null) {
  const vault = loadVault();
  if (!phone) {
    delete vault.smsReceiver;
    saveVault(vault);
    return;
  }
  const key = crypto.randomBytes(32).toString('base64url');
  vault.smsReceiver = { phone, keyHash: crypto.createHash('sha256').update(key).digest('hex') };
  saveVault(vault);
  return key;
}

export function authenticateSmsReceiver(authorization: string | null, phone: string) {
  const key = authorization?.match(/^Bearer ([\w-]{43})$/)?.[1];
  if (!phone || !key) return false;
  const receiver = loadVault().smsReceiver;
  return !!receiver && receiver.phone === phone &&
    timingSafeCompareStr(crypto.createHash('sha256').update(key).digest('hex'), receiver.keyHash);
}

export function recordSmsReceipt() {
  const vault = loadVault();
  if (!vault.smsReceiver) return;
  vault.smsReceiver.lastReceived = new Date().toISOString();
  saveVault(vault);
}

function getSigningSecret(): string {
  if (process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32) {
    return process.env.ADMIN_SESSION_SECRET;
  }
  return loadVault().sessionSecret;
}

function getReceiptSecret(): string {
  if (process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32) {
    return crypto
      .createHash('sha256')
      .update(`receipt:${process.env.ADMIN_SESSION_SECRET}`)
      .digest('hex');
  }
  return loadVault().receiptSecret;
}

// ----------------------------------------------------------------------------
// PASSWORD HASHING (scrypt + random salt + timingSafeEqual)
// ----------------------------------------------------------------------------
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

function timingSafeCompareStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function normalizeOptionalEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed.length > 160 || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(trimmed)) {
    throw new Error('Please enter a valid email address (e.g. yourname@gmail.com).');
  }
  return trimmed;
}

// ----------------------------------------------------------------------------
// ENVIRONMENT / VAULT STAFF ACCOUNT MANAGEMENT
// ----------------------------------------------------------------------------
function getEnvOwnerAccount(): StoredStaffAccount | null {
  const envUser = process.env.ADMIN_OWNER_USERNAME?.trim();
  const envPass = process.env.ADMIN_OWNER_PASSWORD;
  const envHash = process.env.ADMIN_OWNER_PASSWORD_HASH;

  if (!envUser || (!envPass && !envHash)) {
    return null;
  }

  let envEmail: string | null = null;
  try {
    envEmail = normalizeOptionalEmail(process.env.ADMIN_OWNER_EMAIL);
  } catch {
    envEmail = null;
  }

  return {
    id: 'env-owner-01',
    username: envUser.toLowerCase(),
    full_name: 'Shop Owner',
    role: 'owner',
    phone: '9848113881',
    email: envEmail,
    password_hash: envHash || hashPassword(envPass!),
    token_version: 1,
    is_active: true,
    created_at: new Date(0).toISOString(),
  };
}

export function isSetupNeeded(): boolean {
  if (getEnvOwnerAccount()) return false;
  const vault = loadVault();
  return vault.staff.filter((s) => s.role === 'owner' && s.is_active).length === 0;
}

export function completeInitialOwnerSetup(params: {
  setupKey: string;
  username: string;
  full_name: string;
  password: string;
  phone?: string;
  email?: string;
}): StoredStaffAccount {
  if (!isSetupNeeded()) {
    throw new Error('Owner account is already initialized. Setup is locked.');
  }

  const vault = loadVault();
  const expectedKey = process.env.ADMIN_SETUP_KEY?.trim() || vault.setupKey;
  if (!expectedKey || !timingSafeCompareStr(params.setupKey.trim(), expectedKey)) {
    throw new Error('Invalid one-time setup key. Check data/.setup-key.txt or ADMIN_SETUP_KEY.');
  }

  const cleanUser = params.username.trim().toLowerCase();
  if (!/^[a-z0-9_.-]{3,32}$/.test(cleanUser)) {
    throw new Error('Username must be 3-32 characters (letters, numbers, _, ., -).');
  }

  const cleanEmail = normalizeOptionalEmail(params.email);

  if (params.password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  const newOwner: StoredStaffAccount = {
    id: `staff-${Date.now()}`,
    username: cleanUser,
    full_name: params.full_name.trim() || 'Shop Owner',
    role: 'owner',
    phone: params.phone?.replace(/\D/g, '') || '9848113881',
    email: cleanEmail,
    password_hash: hashPassword(params.password),
    token_version: 1,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  vault.staff.push(newOwner);
  vault.setupKey = null; // Permanently invalidate setup key
  saveVault(vault);

  if (fs.existsSync(SETUP_KEY_FILE)) {
    try {
      fs.unlinkSync(SETUP_KEY_FILE);
    } catch {}
  }

  return newOwner;
}

export function authenticateStaff(identifier: string, password: string): StoredStaffAccount | null {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId || !password) return null;

  const envOwner = getEnvOwnerAccount();
  if (
    envOwner &&
    (envOwner.username === cleanId || (envOwner.email && envOwner.email.toLowerCase() === cleanId))
  ) {
    if (verifyPassword(password, envOwner.password_hash)) {
      return envOwner;
    }
    return null;
  }

  const vault = loadVault();
  const user = vault.staff.find(
    (s) =>
      s.is_active &&
      (s.username === cleanId || (s.email && s.email.toLowerCase() === cleanId))
  );
  if (!user) return null;

  if (!verifyPassword(password, user.password_hash)) {
    return null;
  }

  return user;
}

export function listStaffPublic(): Omit<StoredStaffAccount, 'password_hash'>[] {
  const vault = loadVault();
  const envOwner = getEnvOwnerAccount();
  const list = envOwner ? [envOwner, ...vault.staff] : vault.staff;
  return list.map(({ password_hash: _ph, ...rest }) => rest);
}

export function createStaffAccount(params: {
  username: string;
  full_name: string;
  role: AdminRole;
  phone: string;
  email?: string;
  password: string;
}): Omit<StoredStaffAccount, 'password_hash'> {
  const vault = loadVault();
  const cleanUser = params.username.trim().toLowerCase();

  if (!/^[a-z0-9_.-]{3,32}$/.test(cleanUser)) {
    throw new Error('Username must be 3-32 characters (letters, numbers, _, ., -).');
  }
  const cleanEmail = normalizeOptionalEmail(params.email);
  if (params.password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  if (!['owner', 'admin', 'staff', 'cashier'].includes(params.role)) {
    throw new Error('Invalid staff role');
  }
  if (
    vault.staff.some((s) => s.username === cleanUser) ||
    getEnvOwnerAccount()?.username === cleanUser
  ) {
    throw new Error(`Username "${cleanUser}" already exists.`);
  }
  if (
    cleanEmail &&
    (vault.staff.some((s) => s.email?.toLowerCase() === cleanEmail) ||
      getEnvOwnerAccount()?.email?.toLowerCase() === cleanEmail)
  ) {
    throw new Error(`Email "${cleanEmail}" is already linked to another account.`);
  }

  const account: StoredStaffAccount = {
    id: `staff-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    username: cleanUser,
    full_name: params.full_name.trim(),
    role: params.role,
    phone: params.phone.replace(/\D/g, ''),
    email: cleanEmail,
    password_hash: hashPassword(params.password),
    token_version: 1,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  vault.staff.push(account);
  saveVault(vault);

  const { password_hash: _ph, ...safe } = account;
  return safe;
}

export function updateStaffStatusOrPassword(params: {
  staffId: string;
  is_active?: boolean;
  new_password?: string;
  email?: string | null;
}): Omit<StoredStaffAccount, 'password_hash'> {
  const vault = loadVault();
  const idx = vault.staff.findIndex((s) => s.id === params.staffId);
  if (idx === -1) {
    throw new Error('Staff account not found (env-configured owner must be changed in .env.local).');
  }

  const target = vault.staff[idx];

  if (params.email !== undefined) {
    const cleanEmail = params.email === null || params.email === '' ? null : normalizeOptionalEmail(params.email);
    if (
      cleanEmail &&
      vault.staff.some((s) => s.id !== target.id && s.email?.toLowerCase() === cleanEmail)
    ) {
      throw new Error(`Email "${cleanEmail}" is already linked to another account.`);
    }
    target.email = cleanEmail;
  }

  if (params.is_active !== undefined) {
    if (target.role === 'owner' && !params.is_active) {
      const activeOwners = vault.staff.filter((s) => s.role === 'owner' && s.is_active).length;
      if (activeOwners <= 1 && !getEnvOwnerAccount()) {
        throw new Error('Cannot deactivate the only active Owner account.');
      }
    }
    target.is_active = params.is_active;
    target.token_version += 1; // Immediately revoke sessions
  }

  if (params.new_password) {
    if (params.new_password.length < 8) {
      throw new Error('New password must be at least 8 characters.');
    }
    target.password_hash = hashPassword(params.new_password);
    target.token_version += 1; // Revoke old sessions
  }

  target.updated_at = new Date().toISOString();
  vault.staff[idx] = target;
  saveVault(vault);

  const { password_hash: _ph, ...safe } = target;
  return safe;
}

// ----------------------------------------------------------------------------
// SESSION SIGNING & VERIFICATION
// ----------------------------------------------------------------------------
export function signSessionToken(user: StoredStaffAccount): string {
  const now = Date.now();
  const payload: AdminSessionPayload = {
    sub: user.id,
    username: user.username,
    full_name: user.full_name,
    role: user.role,
    email: user.email ?? null,
    token_version: user.token_version,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(payloadB64)
      .digest('base64url');

    if (!timingSafeCompareStr(sigB64, expectedSig)) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf-8')
    ) as AdminSessionPayload;

    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }

    // Verify account is still active and token_version matches
    const envOwner = getEnvOwnerAccount();
    if (envOwner && envOwner.id === payload.sub) {
      return payload;
    }

    const vault = loadVault();
    const activeUser = vault.staff.find(
      (s) =>
        s.id === payload.sub &&
        s.is_active &&
        s.token_version === payload.token_version
    );
    if (!activeUser) {
      return null;
    }

    return {
      ...payload,
      role: activeUser.role,
      full_name: activeUser.full_name,
      email: activeUser.email ?? null,
    };
  } catch {
    return null;
  }
}

export async function getServerAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export function extractCookieFromRequest(request: Request, name: string): string | undefined {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return undefined;
}

export function getAdminSessionFromRequest(request: Request): AdminSessionPayload | null {
  const token = extractCookieFromRequest(request, ADMIN_SESSION_COOKIE);
  return verifySessionToken(token);
}

// ----------------------------------------------------------------------------
// CSRF ORIGIN GUARD & RBAC ROUTE GUARD
// ----------------------------------------------------------------------------
export function isSameOriginRequest(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');

  if (!origin) {
    // Non-browser curl/API scripts without Origin still require valid HttpOnly cookie for admin endpoints
    return true;
  }

  if (!host) return false;

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

export function requireAdminAuth(
  request: Request,
  allowedRoles?: AdminRole[]
): { session: AdminSessionPayload } | { response: NextResponse } {
  if (!isSameOriginRequest(request)) {
    return {
      response: NextResponse.json(
        { success: false, message: 'Cross-site request blocked (CSRF origin mismatch)' },
        { status: 403 }
      ),
    };
  }

  const session = getAdminSessionFromRequest(request);
  if (!session) {
    return {
      response: NextResponse.json(
        { success: false, message: 'Authentication required. Please log in as shop staff/owner.' },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      response: NextResponse.json(
        {
          success: false,
          message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${session.role}.`,
        },
        { status: 403 }
      ),
    };
  }

  return { session };
}

// ----------------------------------------------------------------------------
// RECEIPT ACCESS TOKENS (Prevents Order Receipt IDOR Enumeration)
// ----------------------------------------------------------------------------
export function signReceiptToken(orderId: string): string {
  return crypto
    .createHmac('sha256', getReceiptSecret())
    .update(`receipt:${orderId}`)
    .digest('base64url');
}

export function verifyReceiptToken(orderId: string, token: string | null | undefined): boolean {
  if (!token || !orderId) return false;
  const expected = signReceiptToken(orderId);
  return timingSafeCompareStr(token.trim(), expected);
}

// ----------------------------------------------------------------------------
// SECURITY AUDIT LOGGING
// ----------------------------------------------------------------------------
export function logSecurityEvent(params: {
  event: string;
  actor: string;
  ip?: string;
  details: string;
  severity?: 'info' | 'warning' | 'critical';
}): void {
  try {
    ensureDataDir();
    let logs: SecurityAuditEntry[] = [];
    if (fs.existsSync(AUDIT_FILE)) {
      logs = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8')) as SecurityAuditEntry[];
    }
    const entry: SecurityAuditEntry = {
      id: `sec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      event: params.event,
      actor: params.actor,
      ip: params.ip || 'unknown',
      details: params.details,
      severity: params.severity || 'info',
      created_at: new Date().toISOString(),
    };
    logs.unshift(entry);
    if (logs.length > 500) {
      logs = logs.slice(0, 500);
    }
    atomicWriteJson(AUDIT_FILE, logs);
  } catch (err) {
    console.error('Failed to write security audit log:', err);
  }
}

export function getSecurityAuditLogs(limit: number = 100): SecurityAuditEntry[] {
  try {
    if (!fs.existsSync(AUDIT_FILE)) return [];
    const logs = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8')) as SecurityAuditEntry[];
    return logs.slice(0, limit);
  } catch {
    return [];
  }
}

// ----------------------------------------------------------------------------
// ONE-TIME EMAIL RECOVERY CODES (6-digit salted SHA-256 OTP)
// ----------------------------------------------------------------------------
function hashOtpCode(salt: string, otpCode: string): string {
  return crypto.createHash('sha256').update(`${salt}:${otpCode}`).digest('hex');
}

export function issueEmailResetOtp(identifier: string): {
  otpCode: string;
  email: string;
  username: string;
  fullName: string;
  staffId: string;
} | null {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId) return null;

  const vault = loadVault();
  const now = Date.now();
  const activeTokens = (vault.resetTokens || []).filter((t) => t.expires_at > now);

  const target = vault.staff.find(
    (s) =>
      s.is_active &&
      s.email &&
      (s.username === cleanId || s.email.toLowerCase() === cleanId)
  );

  if (!target || !target.email) {
    return null;
  }

  const otpCode = String(crypto.randomInt(100000, 1000000));
  const salt = crypto.randomBytes(16).toString('hex');
  const otpHash = `${salt}:${hashOtpCode(salt, otpCode)}`;

  // Replace any older unconsumed tokens for this staff account
  vault.resetTokens = [
    ...activeTokens.filter((t) => t.staff_id !== target.id),
    {
      id: `otp-${now}-${Math.floor(Math.random() * 1000)}`,
      staff_id: target.id,
      email: target.email,
      otp_hash: otpHash,
      expires_at: now + 10 * 60 * 1000, // 10 minutes
      attempts: 0,
      created_at: now,
    },
  ];
  saveVault(vault);

  return {
    otpCode,
    email: target.email,
    username: target.username,
    fullName: target.full_name,
    staffId: target.id,
  };
}

export function rollbackResetOtp(staffId: string): void {
  const vault = loadVault();
  if (!vault.resetTokens) return;
  vault.resetTokens = vault.resetTokens.filter((t) => t.staff_id !== staffId);
  saveVault(vault);
}

export function verifyEmailResetOtpAndChangePassword(params: {
  identifier: string;
  otpCode: string;
  newPassword: string;
}): { username: string; email: string } {
  const cleanId = params.identifier.trim().toLowerCase();
  const cleanOtp = params.otpCode.trim();

  if (!/^\d{6}$/.test(cleanOtp)) {
    throw new Error('Verification code must be a valid 6-digit number.');
  }
  if (!params.newPassword || params.newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters long.');
  }

  const vault = loadVault();
  const now = Date.now();
  vault.resetTokens = (vault.resetTokens || []).filter((t) => t.expires_at > now);

  const targetIdx = vault.staff.findIndex(
    (s) =>
      s.is_active &&
      s.email &&
      (s.username === cleanId || s.email.toLowerCase() === cleanId)
  );
  if (targetIdx === -1) {
    saveVault(vault);
    throw new Error('Invalid or expired verification code.');
  }

  const target = vault.staff[targetIdx];
  const tokenIdx = vault.resetTokens.findIndex((t) => t.staff_id === target.id);
  if (tokenIdx === -1) {
    saveVault(vault);
    throw new Error('Verification code has expired or was not requested. Request a new code.');
  }

  const token = vault.resetTokens[tokenIdx];
  token.attempts += 1;

  const [salt, expectedHex] = token.otp_hash.split(':');
  const candidateHex = salt ? hashOtpCode(salt, cleanOtp) : '';
  const valid = Boolean(salt && expectedHex && timingSafeCompareStr(candidateHex, expectedHex));

  if (!valid) {
    if (token.attempts >= 5) {
      vault.resetTokens.splice(tokenIdx, 1);
      saveVault(vault);
      throw new Error('Too many wrong code attempts. This code has been invalidated; please request a new code.');
    }
    vault.resetTokens[tokenIdx] = token;
    saveVault(vault);
    throw new Error(`Incorrect verification code (${5 - token.attempts} attempt(s) remaining).`);
  }

  // Code verified -> rotate password via scrypt, revoke all old sessions, consume token
  target.password_hash = hashPassword(params.newPassword);
  target.token_version += 1;
  target.updated_at = new Date().toISOString();
  vault.staff[targetIdx] = target;
  vault.resetTokens = vault.resetTokens.filter((t) => t.staff_id !== target.id);
  saveVault(vault);

  return { username: target.username, email: target.email! };
}
