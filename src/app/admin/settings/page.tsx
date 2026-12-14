'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Save, CheckCircle2, QrCode, Upload, Trash2 } from 'lucide-react';
import { ShopSettings } from '@/types';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setSettings(data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update settings');
      }

      setFeedback('Shop settings updated successfully.');
    } catch (err: any) {
      alert('Error updating settings: ' + err.message);
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingQr(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload-qr', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to upload QR image');
      }

      setSettings((prev) =>
        prev ? { ...prev, mobile_banking_qr_url: data.url, mobile_banking_enabled: true } : prev
      );
      setFeedback('Shop payment QR code uploaded and activated for customers!');
    } catch (err: any) {
      alert('QR Upload Error: ' + err.message);
    } finally {
      setUploadingQr(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleRemoveQr = async () => {
    if (!confirm('Remove the uploaded payment QR code?')) return;
    try {
      const res = await fetch('/api/admin/upload-qr', { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setSettings((prev) => (prev ? { ...prev, mobile_banking_qr_url: null } : prev));
        setFeedback('Payment QR removed.');
      }
    } catch (err: any) {
      alert('Error removing QR: ' + err.message);
    }
  };

  if (loading || !settings) {
    return (
      <div className="py-12 text-center text-xs text-stone-500">
        Loading business settings...
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* 1. Header */}
      <div>
        <h1 className="text-2xl font-black text-stone-900">
          Shop Business Settings (पसलको सेटिङ)
        </h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Configure official shop contact numbers, physical landmark, counter hours, and pickup instructions.
        </p>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold animate-in fade-in flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {feedback}
        </div>
      )}

      {/* 2. Settings Form */}
      <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          <div className="space-y-2">
            <label htmlFor="google-client" className="font-bold text-sm">Google sign-in for customers</label>
            <input id="google-client" className="block w-full border border-stone-300 rounded-xl p-3"
              placeholder="Web client ID ending in .apps.googleusercontent.com"
              value={settings.google_client_id || ''}
              onChange={event => setSettings({ ...settings, google_client_id: event.target.value.trim() || undefined })} />
            <p>Enter the public Web application client ID from Google Cloud. Keep the client secret private.</p>
          </div>
          {/* Section: Business Identity */}
          <div className="space-y-4">
            <h3 className="font-bold text-stone-900 text-sm border-b border-stone-100 pb-2">
              Business Identity
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Shop Name (English)</label>
                <input
                  type="text"
                  required
                  value={settings.shop_name}
                  onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Shop Name (Nepali)</label>
                <input
                  type="text"
                  required
                  value={settings.shop_name_nepali}
                  onChange={(e) => setSettings({ ...settings, shop_name_nepali: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-stone-700">Tagline / Trust Statement</label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>
            </div>
          </div>

          {/* Section: Location & Contact */}
          <div className="space-y-4 pt-4 border-t border-stone-100">
            <h3 className="font-bold text-stone-900 text-sm border-b border-stone-100 pb-2">
              Physical Location & Contacts
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Physical Address</label>
                <input
                  type="text"
                  required
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Phone / WhatsApp / Signup SMS</label>
                <input
                  type="text"
                  required
                  value={settings.phone}
                  onChange={(e) =>
                    setSettings({ ...settings, phone: e.target.value, whatsapp: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 font-mono"
                />
                <p className="text-xs text-stone-600">Customers send signup texts here. Connect this Nepal mobile in Customers &amp; Payments. Changing the number requires a new connection.</p>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-stone-700">Specific Physical Landmark</label>
                <textarea
                  rows={2}
                  value={settings.landmark}
                  onChange={(e) => setSettings({ ...settings, landmark: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>
            </div>
          </div>

          {/* Section: Operating Hours */}
          <div className="space-y-4 pt-4 border-t border-stone-100">
            <h3 className="font-bold text-stone-900 text-sm border-b border-stone-100 pb-2">
              Counter Hours & Order Acceptance
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Counter Opening Time</label>
                <input
                  type="text"
                  value={settings.opening_time}
                  onChange={(e) => setSettings({ ...settings, opening_time: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Counter Closing Time</label>
                <input
                  type="text"
                  value={settings.closing_time}
                  onChange={(e) => setSettings({ ...settings, closing_time: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-stone-700">Saturday & Holiday Operating Notes</label>
                <input
                  type="text"
                  value={settings.weekly_off_notes}
                  onChange={(e) => setSettings({ ...settings, weekly_off_notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-stone-700">Counter Pickup Instructions for Customers</label>
                <textarea
                  rows={2}
                  value={settings.pickup_instructions}
                  onChange={(e) => setSettings({ ...settings, pickup_instructions: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-stone-800 text-sm">
                  <input
                    type="checkbox"
                    checked={settings.is_accepting_orders}
                    onChange={(e) =>
                      setSettings({ ...settings, is_accepting_orders: e.target.checked })
                    }
                    className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  Accepting Online Orders (Currently Active)
                </label>
                <p className="text-stone-400 text-[11px] mt-0.5">
                  Uncheck this if the shop is temporarily closed or undergoing inventory counting.
                </p>
              </div>
            </div>
          </div>

          {/* Section: Mobile Banking & QR Payment Settings */}
          <div className="space-y-4 pt-4 border-t border-stone-100">
            <h3 className="font-bold text-stone-900 text-sm border-b border-stone-100 pb-2">
              Mobile Banking &amp; Bank QR Configuration (मोबाइल बैंकिङ विवरण)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-stone-800 text-sm">
                  <input
                    type="checkbox"
                    checked={settings.mobile_banking_enabled !== false}
                    onChange={(e) =>
                      setSettings({ ...settings, mobile_banking_enabled: e.target.checked })
                    }
                    className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  Enable Mobile Banking / QR Option at Checkout
                </label>
                <p className="text-stone-400 text-[11px] mt-0.5">
                  Enter your verified shop bank details below so customers can pay via Mobile Banking or Fonepay QR.
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Bank Name</label>
                <input
                  type="text"
                  placeholder="e.g. Global IME Bank / NIC Asia"
                  value={settings.bank_name || ''}
                  onChange={(e) => setSettings({ ...settings, bank_name: e.target.value || null })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Bank Branch</label>
                <input
                  type="text"
                  placeholder="e.g. Tulsipur, Dang"
                  value={settings.bank_branch || ''}
                  onChange={(e) => setSettings({ ...settings, bank_branch: e.target.value || null })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Account Holder Name</label>
                <input
                  type="text"
                  placeholder="Exact Account Name"
                  value={settings.bank_account_name || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, bank_account_name: e.target.value || null })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Account Number</label>
                <input
                  type="text"
                  placeholder="Official Bank Account Number"
                  value={settings.bank_account_number || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, bank_account_number: e.target.value || null })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 font-mono"
                />
              </div>

              <div className="sm:col-span-2 space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200/80">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-stone-800 flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-blue-700" />
                    Shop Fonepay / Bank Payment QR Code Image
                  </label>
                  {settings.mobile_banking_qr_url && (
                    <button
                      type="button"
                      onClick={handleRemoveQr}
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 font-bold text-[11px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove QR
                    </button>
                  )}
                </div>

                {settings.mobile_banking_qr_url && (
                  <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-stone-200 w-fit">
                    <img
                      src={settings.mobile_banking_qr_url}
                      alt="Uploaded Shop Payment QR"
                      className="w-36 h-36 object-contain rounded-lg border border-stone-100"
                    />
                    <div className="text-[11px] text-stone-600 space-y-1">
                      <p className="font-bold text-emerald-700">Active QR Code Live at Checkout</p>
                      <p>Customers see this QR when paying via Mobile Banking.</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <label className="inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors w-fit">
                    <Upload className="w-4 h-4" />
                    {uploadingQr ? 'Uploading QR...' : settings.mobile_banking_qr_url ? 'Replace QR Image' : 'Upload Payment QR Photo (PNG/JPG)'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleQrUpload}
                      disabled={uploadingQr}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[11px] text-stone-500">
                    Or enter an image URL manually below:
                  </span>
                </div>

                <input
                  type="text"
                  placeholder="e.g. /images/payment-qr.png"
                  value={settings.mobile_banking_qr_url || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, mobile_banking_qr_url: e.target.value || null })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-stone-700">Mobile Banking Customer Instructions</label>
                <textarea
                  rows={2}
                  value={settings.mobile_banking_instructions || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      mobile_banking_instructions: e.target.value || null,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-4 border-t border-stone-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-3 px-6 rounded-xl shadow-md transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving Settings...' : 'Save Business Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
