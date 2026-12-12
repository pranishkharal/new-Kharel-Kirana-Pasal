'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserPlus,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Activity,
  UserCheck,
  UserX,
} from 'lucide-react';
import { AdminRole } from '@/lib/security-types';

export default function AdminSecurityPage() {
  const [me, setMe] = useState<{ id: string; username: string; full_name: string; role: AdminRole } | null>(null);
  const [staff, setStaff] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Change own password
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Add staff form (Owner only)
  const [staffUsername, setStaffUsername] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<AdminRole>('cashier');
  const [staffPassword, setStaffPassword] = useState('');

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const meRes = await fetch('/api/admin/auth/me');
      const meData = await meRes.json();
      if (meData.user) {
        setMe(meData.user);
        if (meData.user.role === 'owner') {
          const staffRes = await fetch('/api/admin/staff');
          const staffData = await staffRes.json();
          if (staffData.success) {
            setStaff(staffData.staff || []);
            setAuditLogs(staffData.auditLogs || []);
          }
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showMsg = (type: 'ok' | 'err', msg: string) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showMsg('err', 'New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showMsg('err', 'Passwords do not match.');
      return;
    }
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      setNewPassword('');
      setConfirmPassword('');
      showMsg('ok', 'Password rotated successfully. Please sign in again on other devices.');
      loadData();
    } catch (err: any) {
      showMsg('err', err.message || 'Could not update password');
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: staffUsername,
          full_name: staffName,
          phone: staffPhone,
          role: staffRole,
          password: staffPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      setStaffUsername('');
      setStaffName('');
      setStaffPhone('');
      setStaffPassword('');
      showMsg('ok', `Created ${data.data.role} account "${data.data.username}".`);
      loadData();
    } catch (err: any) {
      showMsg('err', err.message || 'Failed to add staff');
    }
  };

  const handleToggleActive = async (staffId: string, currentActive: boolean) => {
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId, is_active: !currentActive }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);
      showMsg('ok', `Updated account status (${!currentActive ? 'Active' : 'Disabled'}).`);
      loadData();
    } catch (err: any) {
      showMsg('err', err.message || 'Failed to update staff status');
    }
  };

  if (loading || !me) {
    return <div className="py-12 text-center text-xs text-stone-500">Loading security center...</div>;
  }

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
          Security, RBAC &amp; Audit Center
        </span>
        <h1 className="text-2xl font-black text-stone-900 mt-0.5">
          Staff Permissions &amp; Security Controls
        </h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Manage shop staff roles, rotate passwords, and inspect real-time login &amp; security audit logs.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          {feedback.msg}
        </div>
      )}

      {/* Security Hardening Status Card */}
      <div className="bg-stone-900 text-white rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="bg-stone-800/80 p-4 rounded-2xl border border-stone-700/80 space-y-1">
          <p className="font-bold text-emerald-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" /> Auth &amp; Cookies
          </p>
          <p className="text-stone-300 text-[11px]">
            scrypt-hashed passwords + HMAC-SHA256 HttpOnly Strict cookies.
          </p>
        </div>

        <div className="bg-stone-800/80 p-4 rounded-2xl border border-stone-700/80 space-y-1">
          <p className="font-bold text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Anti-Clickjacking
          </p>
          <p className="text-stone-300 text-[11px]">
            X-Frame-Options: DENY, CSP frame-ancestors &apos;none&apos;, CSRF origin check.
          </p>
        </div>

        <div className="bg-stone-800/80 p-4 rounded-2xl border border-stone-700/80 space-y-1">
          <p className="font-bold text-emerald-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> Brute-Force Shield
          </p>
          <p className="text-stone-300 text-[11px]">
            Login limited to 5 attempts/15m; order &amp; tracking APIs rate-limited.
          </p>
        </div>

        <div className="bg-stone-800/80 p-4 rounded-2xl border border-stone-700/80 space-y-1">
          <p className="font-bold text-emerald-400 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" /> Secrets Protection
          </p>
          <p className="text-stone-300 text-[11px]">
            Env secrets &amp; vault files excluded from client bundles and Git.
          </p>
        </div>
      </div>

      {/* Password Rotation Form (For current logged-in user) */}
      <div className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-xs space-y-4">
        <h2 className="font-bold text-stone-900 text-base flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-emerald-700" />
          Change Password for &ldquo;{me.username}&rdquo;
        </h2>
        <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-end">
          <div className="space-y-1">
            <label className="font-bold text-stone-700">New Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
            />
          </div>
          <div className="space-y-1">
            <label className="font-bold text-stone-700">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
            />
          </div>
          <button
            type="submit"
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 px-4 rounded-xl transition-colors"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Owner-Only Staff Management & Audit Trail */}
      {me.role === 'owner' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Staff List + Create Staff (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-xs space-y-4">
              <h2 className="font-bold text-stone-900 text-base flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-emerald-700" />
                Add Staff / Cashier Account
              </h2>
              <form onSubmit={handleCreateStaff} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-stone-700">Username *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. cashier1"
                      value={staffUsername}
                      onChange={(e) => setStaffUsername(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-stone-700">Role *</label>
                    <select
                      value={staffRole}
                      onChange={(e) => setStaffRole(e.target.value as AdminRole)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 font-semibold"
                    >
                      <option value="cashier">Cashier (Orders &amp; Payments only)</option>
                      <option value="staff">Staff (Orders &amp; Inventory)</option>
                      <option value="admin">Admin (Catalog, Inventory &amp; Orders)</option>
                      <option value="owner">Co-Owner (Full Access)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-stone-700">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-stone-700">Phone</label>
                    <input
                      type="tel"
                      value={staffPhone}
                      onChange={(e) => setStaffPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Initial Password (min 8 chars) *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-stone-900 hover:bg-stone-800 text-white font-bold py-2.5 rounded-xl transition-colors"
                >
                  Create Restricted Staff Account
                </button>
              </form>
            </div>

            {/* Active Staff Roster */}
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-xs space-y-3">
              <h3 className="font-bold text-stone-900 text-sm">Staff Accounts ({staff.length})</h3>
              <div className="divide-y divide-stone-100 text-xs">
                {staff.map((s) => (
                  <div key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-stone-900">
                        {s.full_name}{' '}
                        <span className="font-mono text-stone-500 font-normal">(@{s.username})</span>
                      </p>
                      <p className="text-[11px] text-stone-500 uppercase font-semibold">
                        Role: {s.role} • {s.is_active ? 'Active' : 'Disabled'}
                      </p>
                    </div>
                    {s.id !== 'env-owner-01' && s.id !== me.id && (
                      <button
                        onClick={() => handleToggleActive(s.id, s.is_active)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                          s.is_active
                            ? 'bg-red-50 text-red-700 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {s.is_active ? (
                          <>
                            <UserX className="w-3.5 h-3.5" /> Disable
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" /> Enable
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Security Audit Log (6 cols) */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-stone-200/80 p-6 shadow-xs space-y-4">
            <h2 className="font-bold text-stone-900 text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-700" />
              Live Security Audit Log
            </h2>
            <div className="divide-y divide-stone-100 text-xs max-h-[540px] overflow-y-auto">
              {auditLogs.length === 0 ? (
                <p className="text-stone-400 text-center py-8">No security events recorded yet.</p>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="py-2.5 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          log.severity === 'critical'
                            ? 'bg-red-100 text-red-800'
                            : log.severity === 'warning'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {log.event}
                      </span>
                      <span className="text-[10px] text-stone-400">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-stone-800 font-medium">{log.details}</p>
                    <p className="text-[10px] text-stone-400 font-mono">
                      Actor: {log.actor} • IP: {log.ip}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
