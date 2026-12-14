'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  Upload,
} from 'lucide-react';
import { Product, Category } from '@/types';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    nepali_name: '',
    category_id: '',
    sku: '',
    description: '',
    price: '',
    discount_price: '',
    unit: 'kg',
    stock_quantity: '10',
    low_stock_threshold: '5',
    is_featured: false,
    is_active: true,
  });

  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState<{ file: File; preview: string } | null>(null);
  const [photoError, setPhotoError] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [saveError, setSaveError] = useState('');
  const placeholder = '/images/products/placeholder.svg';
  const original = editingProduct?.image_url || placeholder;
  const preview = photo?.preview ?? (removeImage ? placeholder : original);

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo.preview);
    };
  }, [photo]);

  const closeModal = () => {
    setPhoto(null);
    setPhotoError('');
    setSaveError('');
    setRemoveImage(false);
    setIsModalOpen(false);
  };

  const choosePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
        !file.size || file.size > 5 * 1024 * 1024) {
      setPhotoError('Choose a JPG, PNG or WebP image up to 5 MB.');
      return;
    }
    setPhotoError('');
    setSaveError('');
    setRemoveImage(false);
    setPhoto({ file, preview: URL.createObjectURL(file) });
  };
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchData = (signal?: AbortSignal) => {
    return Promise.all([
      fetch('/api/products?includeInactive=true', { signal }).then((res) => res.json()),
      fetch('/api/categories', { signal }).then((res) => res.json()),
    ]).then(([prods, cats]) => {
      if (signal?.aborted) return;
      if (prods.success) setProducts(prods.data);
      if (cats.success) setCategories(cats.data);
    }).catch((error) => {
      if (!signal?.aborted) console.error(error);
    });
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      nepali_name: '',
      category_id: categories[0]?.id || '',
      sku: `SKU-${Date.now().toString().slice(-6)}`,
      description: '',
      price: '',
      discount_price: '',
      unit: 'kg',
      stock_quantity: '20',
      low_stock_threshold: '5',
      is_featured: false,
      is_active: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      nepali_name: prod.nepali_name || '',
      category_id: prod.category_id,
      sku: prod.sku,
      description: prod.description || '',
      price: prod.price.toString(),
      discount_price: prod.discount_price ? prod.discount_price.toString() : '',
      unit: prod.unit,
      stock_quantity: prod.stock_quantity.toString(),
      low_stock_threshold: prod.low_stock_threshold.toString(),
      is_featured: prod.is_featured,
      is_active: prod.is_active,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || photoError) return;
    setSaveError('');
    setSaving(true);
    try {
      const payload = {
        ...(editingProduct ? { id: editingProduct.id } : {}),
        name: formData.name.trim(),
        nepali_name: formData.nepali_name.trim() || undefined,
        category_id: formData.category_id,
        sku: formData.sku.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
        unit: formData.unit,
        stock_quantity: parseInt(formData.stock_quantity, 10),
        low_stock_threshold: parseInt(formData.low_stock_threshold, 10),
        is_featured: formData.is_featured,
        is_active: formData.is_active,
        image_url: removeImage ? placeholder : original,
      };

      const body = new FormData();
      body.set('product', JSON.stringify(payload));
      if (photo) body.set('image', photo.file);
      const res = await fetch('/api/products', {
        method: 'POST',
        body,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save product');
      }

      setFeedback(editingProduct ? 'Product updated successfully' : 'New product created successfully');
      closeModal();
      fetchData();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to deactivate "${name}"?`)) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setFeedback('Product deactivated');
        fetchData();
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to deactivate product');
    }
  };

  const filtered = products.filter((p) => {
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      (p.nepali_name && p.nepali_name.includes(search));
    const matchesCat = !selectedCat || p.category_id === selectedCat;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-stone-900">
            Product Management (किराना सामान व्यवस्थापन)
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Add new grocery products, adjust selling prices, configure discounts and units.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold animate-in fade-in">
          {feedback}
        </div>
      )}

      {/* 2. Search & Category Filters */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by name, SKU or Nepali..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:outline-none focus:border-emerald-600 bg-stone-50"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:outline-none focus:border-emerald-600 font-semibold"
        >
          <option value="">All Categories ({categories.length})</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.nepali_name})
            </option>
          ))}
        </select>
      </div>

      {/* 3. Products Table */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Item</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price (रु.)</th>
                <th className="p-4">Unit</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-stone-400">
                    No products found.
                  </td>
                </tr>
              ) : (
                filtered.map((prod) => (
                  <tr key={prod.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-lg bg-stone-50 overflow-hidden shrink-0 border border-stone-200">
                        <Image
                          src={prod.image_url || '/images/products/placeholder.svg'}
                          alt={prod.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-stone-900">{prod.name}</p>
                        {prod.nepali_name && (
                          <p className="text-stone-400 text-[11px]">{prod.nepali_name}</p>
                        )}
                        {prod.is_featured && (
                          <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-mono text-stone-600">{prod.sku}</td>
                    <td className="p-4 text-stone-600">{prod.category_name || 'Grocery'}</td>
                    <td className="p-4">
                      <span className="font-bold text-stone-900">
                        रु. {(prod.discount_price ?? prod.price).toLocaleString('en-NP')}
                      </span>
                      {prod.discount_price && (
                        <span className="text-[10px] text-stone-400 line-through block">
                          रु. {prod.price.toLocaleString('en-NP')}
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-semibold text-stone-600">{prod.unit}</td>
                    <td className="p-4">
                      <span
                        className={`font-bold px-2 py-0.5 rounded-full text-[11px] ${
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
                    <td className="p-4">
                      <span
                        className={`font-semibold text-[11px] ${
                          prod.is_active ? 'text-emerald-700' : 'text-stone-400'
                        }`}
                      >
                        {prod.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="text-stone-600 hover:text-emerald-700 p-1"
                        title="Edit Product"
                      >
                        <Edit className="w-4 h-4 inline" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod.id, prod.name)}
                        className="text-stone-400 hover:text-red-600 p-1"
                        title="Deactivate Product"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Add/Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-2xl max-w-2xl w-full my-auto p-5 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="text-lg font-black text-stone-900">
                {editingProduct ? 'Edit Grocery Product' : 'Add New Grocery Product'}
              </h2>
              <button
                aria-label="Close product editor"
                disabled={saving}
                onClick={closeModal}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="flex items-center gap-4 p-3 bg-stone-50 rounded-2xl border border-stone-200">
                <Image
                  src={preview}
                  alt="Product image preview"
                  width={88}
                  height={88}
                  unoptimized
                  className="size-20 shrink-0 object-contain bg-white border border-stone-200 rounded-xl"
                  onError={() => {
                    if (photo) setPhotoError('Could not open this image. Choose another file.');
                  }}
                />
                <div className="min-w-0 space-y-2">
                  <p className="font-bold text-stone-800">Product image</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 rounded-lg px-3 py-2 bg-emerald-700 text-white font-bold cursor-pointer hover:bg-emerald-800 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:ring-offset-2">
                      <Upload size={15} aria-hidden="true" />
                      {preview === placeholder ? 'Choose image' : 'Change image'}
                      <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" disabled={saving} onChange={choosePhoto} />
                    </label>
                    {(photo || photoError || original !== placeholder) && (
                      <button
                        type="button"
                        disabled={saving}
                        className="font-bold text-stone-600 hover:underline"
                        onClick={() => {
                          setRemoveImage(!photo && !photoError && !removeImage);
                          setPhoto(null);
                          setPhotoError('');
                          setSaveError('');
                        }}
                      >
                        {photo || photoError || removeImage ? 'Undo' : 'Remove'}
                      </button>
                    )}
                  </div>
                  <p className="text-stone-600 break-words">{photo?.file.name || 'JPG, PNG or WebP up to 5 MB'}</p>
                  {photoError && <p role="alert" className="text-red-700">{photoError}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Product Name */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Product Name (English) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jeera Masino Rice 25kg"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
                  />
                </div>

                {/* Nepali Name */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">नाम (नेपाली)</label>
                  <input
                    type="text"
                    placeholder="e.g. जिरा मसिनो चामल"
                    value={formData.nepali_name}
                    onChange={(e) => setFormData({ ...formData, nepali_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Category *</label>
                  <select
                    required
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SKU */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">SKU / Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600 font-mono"
                  />
                </div>

                {/* Price */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Price in NPR (रु.) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    min="0"
                    placeholder="2450"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
                  />
                </div>

                {/* Discount Price */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Discount Price in NPR (Optional)</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    placeholder="2380"
                    value={formData.discount_price}
                    onChange={(e) => setFormData({ ...formData, discount_price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
                  />
                </div>

                {/* Unit */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Unit of Sale *</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
                  >
                    <option value="kg">kg (किलोग्राम)</option>
                    <option value="g">g (ग्राम)</option>
                    <option value="bori">bori (बोरा)</option>
                    <option value="packet">packet (प्याकेट)</option>
                    <option value="litre">litre (लिटर)</option>
                    <option value="ml">ml (मिलि)</option>
                    <option value="piece">piece (थान/गोटा)</option>
                    <option value="bottle">bottle (बोतल)</option>
                    <option value="dozen">dozen (दर्जन)</option>
                  </select>
                </div>

                {/* Stock Quantity */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
                  />
                </div>

                {/* Low Stock Alert Threshold */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Low Stock Alert Threshold *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.low_stock_threshold}
                    onChange={(e) => setFormData({ ...formData, low_stock_threshold: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Product Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
                />
              </div>

              {/* Checkboxes */}
              <div className="flex gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-stone-700">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  Featured on Homepage
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-stone-700">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  Active for Customers
                </label>
              </div>

              {/* Modal Actions */}
              {saveError && <p role="alert" className="text-red-700">{saveError}</p>}
              <div className="pt-4 border-t border-stone-100 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-600 hover:bg-stone-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || Boolean(photoError)}
                  className="px-6 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold shadow-xs transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
