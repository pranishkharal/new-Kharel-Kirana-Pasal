'use client';

import React, { useState, useEffect } from 'react';
import {
  Layers,
  AlertTriangle,
  Plus,
  Minus,
  RefreshCw,
  Search,
  CheckCircle2,
  X,
  History,
} from 'lucide-react';
import { Product, InventoryLog, StockMovementType } from '@/types';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Adjustment Modal State
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adjustQty, setAdjustQty] = useState('');
  const [movementType, setMovementType] = useState<StockMovementType>('restock');
  const [notes, setNotes] = useState('');
  const [adjusting, setAdjusting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, logRes] = await Promise.all([
        fetch('/api/products?includeInactive=true'),
        fetch('/api/admin/inventory'),
      ]);
      const prods = await prodRes.json();
      const logsData = await logRes.json();
      if (prods.success) setProducts(prods.data);
      if (logsData.success) setLogs(logsData.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAdjust = (prod: Product, defaultType: StockMovementType = 'restock') => {
    setSelectedProduct(prod);
    setMovementType(defaultType);
    setAdjustQty('');
    setNotes('');
    setIsAdjustModalOpen(true);
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const qty = parseInt(adjustQty, 10);
    if (isNaN(qty) || qty === 0) {
      alert('Please enter a valid quantity change.');
      return;
    }

    // Determine sign: restock is positive, damaged/expired is negative
    const finalChange = movementType === 'restock' ? Math.abs(qty) : -Math.abs(qty);

    setAdjusting(true);
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          changeQuantity: finalChange,
          movementType,
          notes: notes.trim() || `Manual ${movementType} recorded`,
          performedBy: 'owner',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to adjust stock');
      }

      setFeedback(`Stock adjusted for ${selectedProduct.name}`);
      setIsAdjustModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setAdjusting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const lowStock = products.filter(
    (p) => p.is_active && p.stock_quantity <= p.low_stock_threshold
  );

  const filtered = products.filter(
    (p) =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-stone-900">
            Inventory & Stock Movements (मौज्दात व्यवस्थापन)
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Audit inventory levels, log damaged or expired goods, restock items, and inspect historical movements.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="inline-flex items-center gap-1.5 bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Stock
        </button>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold animate-in fade-in">
          {feedback}
        </div>
      )}

      {/* 2. Low Stock Alerts Card */}
      {lowStock.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-amber-900 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              Action Required: {lowStock.length} Products at or below Low Stock Threshold
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {lowStock.map((prod) => (
              <div
                key={prod.id}
                className="bg-white p-3 rounded-xl border border-amber-200 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-stone-900 truncate max-w-[140px]">
                    {prod.name}
                  </p>
                  <p className="text-stone-400 text-[10px]">Threshold: {prod.low_stock_threshold} {prod.unit}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-red-600 bg-red-50 px-2 py-0.5 rounded">
                    {prod.stock_quantity} {prod.unit}
                  </span>
                  <button
                    onClick={() => openAdjust(prod, 'restock')}
                    className="bg-emerald-700 text-white font-bold text-[10px] px-2 py-1 rounded-md"
                  >
                    + Restock
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Products Current Inventory Table */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden space-y-4 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-stone-900 text-base">
            Current Physical Stock Levels ({products.length} Products)
          </h3>

          <div className="relative min-w-[240px]">
            <input
              type="text"
              placeholder="Filter products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50"
            />
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3">Product Name</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Unit</th>
                <th className="p-3">Current Stock</th>
                <th className="p-3">Threshold</th>
                <th className="p-3 text-right">Quick Stock Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((prod) => (
                <tr key={prod.id} className="hover:bg-stone-50/80">
                  <td className="p-3 font-bold text-stone-900">{prod.name}</td>
                  <td className="p-3 font-mono text-stone-500">{prod.sku}</td>
                  <td className="p-3 font-semibold text-stone-600">{prod.unit}</td>
                  <td className="p-3">
                    <span
                      className={`font-black text-xs px-2 py-0.5 rounded-full ${
                        prod.stock_quantity <= 0
                          ? 'bg-red-100 text-red-800'
                          : prod.stock_quantity <= prod.low_stock_threshold
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      {prod.stock_quantity}
                    </span>
                  </td>
                  <td className="p-3 text-stone-500">{prod.low_stock_threshold}</td>
                  <td className="p-3 text-right space-x-1.5">
                    <button
                      onClick={() => openAdjust(prod, 'restock')}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] px-2.5 py-1 rounded-lg border border-emerald-200"
                    >
                      + Restock
                    </button>
                    <button
                      onClick={() => openAdjust(prod, 'damaged')}
                      className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-[11px] px-2.5 py-1 rounded-lg"
                    >
                      - Damaged / Loss
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Historical Stock Movement Audit Log */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-700" />
            <h3 className="font-bold text-stone-900 text-base">
              Stock Movement Audit Trail (हालैका मौज्दात फेरबदल)
            </h3>
          </div>
          <span className="text-xs text-stone-400">Latest 50 events</span>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-stone-400 text-center py-6">
            No stock movement history recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-stone-100 text-xs max-h-96 overflow-y-auto">
            {logs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900">{log.product_name}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                        log.movement_type === 'restock'
                          ? 'bg-emerald-100 text-emerald-800'
                          : log.movement_type === 'order_deduct'
                          ? 'bg-blue-50 text-blue-800'
                          : 'bg-red-50 text-red-800'
                      }`}
                    >
                      {log.movement_type}
                    </span>
                  </div>
                  <p className="text-stone-500 text-[11px] mt-0.5">{log.notes}</p>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`font-black text-sm ${
                      log.change_quantity > 0 ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {log.change_quantity > 0 ? `+${log.change_quantity}` : log.change_quantity}
                  </span>
                  <p className="text-stone-400 text-[10px]">
                    Bal: {log.balance_after} • {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Adjustment Modal */}
      {isAdjustModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h3 className="font-bold text-stone-900 text-sm">
                Adjust Stock: {selectedProduct.name}
              </h3>
              <button
                onClick={() => setIsAdjustModalOpen(false)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
              <div className="bg-stone-50 p-3 rounded-xl border border-stone-200/80 text-stone-600">
                <p>
                  Current Available Stock: <strong>{selectedProduct.stock_quantity} {selectedProduct.unit}</strong>
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Movement Reason</label>
                <select
                  value={movementType}
                  onChange={(e) => setMovementType(e.target.value as StockMovementType)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                >
                  <option value="restock">+ Restock / New Inventory Delivery</option>
                  <option value="damaged">- Damaged Goods / Bag Tear</option>
                  <option value="expired">- Expired Goods Disposal</option>
                  <option value="manual_adjustment">Manual Physical Audit Correction</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Quantity ({selectedProduct.unit})</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 10"
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 font-bold text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Audit Notes / Reason</label>
                <input
                  type="text"
                  placeholder="e.g. Received new shipment from mill"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjusting}
                  className="px-5 py-2 rounded-xl bg-emerald-700 text-white font-bold disabled:opacity-50"
                >
                  {adjusting ? 'Saving...' : 'Apply Stock Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
