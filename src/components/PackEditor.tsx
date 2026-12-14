'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Bookmark, Minus, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { price, resolvePack, rupees, stockLimit, type Pack } from '@/lib/packs';
import type { Product } from '@/types';

function Quantity({ label, value, change, max }: {
  label: string; value: number; change: (value: number) => void; max: number;
}) {
  return (
    <div className="pack-stepper">
      <button aria-label={'Decrease ' + label} disabled={value <= 1} onClick={() => change(value - 1)}><Minus size={14} /></button>
      <input aria-label={label} value={value || ''} inputMode="numeric" maxLength={3}
        onChange={event => { if (/^[0-9]{0,3}$/.test(event.target.value)) change(Number(event.target.value)); }}
        onFocus={event => event.target.select()} onBlur={() => { if (!value) change(1); }} />
      <button aria-label={'Increase ' + label} disabled={value >= max} onClick={() => change(value + 1)}><Plus size={14} /></button>
    </div>
  );
}

interface Props {
  initial: Pack;
  products: Product[];
  busy: boolean;
  notice: string;
  onSave: (pack: Pack) => void;
  onAdd: (pack: Pack, copies: number) => void;
  onClose: () => void;
}

export default function PackEditor({ initial, products, busy, notice, onSave, onAdd, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { cart } = useCart();
  const [draft, setDraft] = useState(initial);
  const [copies, setCopies] = useState(1);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [browse, setBrowse] = useState(initial.id === 'new');
  const summary = resolvePack(draft, products, cart, copies);
  const categories = [...new Set(products.map(item => item.category_name).filter(Boolean))];
  const matches = products.filter(item => item.is_active && item.stock_quantity > 0 &&
    (!category || item.category_name === category) &&
    [item.name, item.nepali_name, item.sku].some(text => text?.toLowerCase().includes(query.trim().toLowerCase())));
  const saved = initial.id.startsWith('saved-');
  const remaining = (item: Product) => Math.max(0, stockLimit(item) - (cart.find(line => line.product.id === item.id)?.quantity || 0));
  const canSave = !busy && summary.lines.length > 0 && !summary.missing.length &&
    summary.lines.every(({ product }) => draft.quantities[product.id] > 0 && draft.quantities[product.id] <= stockLimit(product));

  useEffect(() => {
    const panel = dialog.current;
    panel?.showModal();
    return () => panel?.close();
  }, []);

  function setQuantity(id: string, quantity?: number) {
    const quantities = { ...draft.quantities };
    if (quantity === undefined) delete quantities[id];
    else quantities[id] = quantity;
    setDraft({ ...draft, quantities });
  }

  return (
    <dialog ref={dialog} className="pack-editor" aria-labelledby="pack-heading"
      onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
      <fieldset disabled={busy}>
        <header>
          <div>
            <p className="market-translation" lang="ne">आफ्नो प्याक बनाउनुहोस्</p>
            <h2 id="pack-heading">{initial.id === 'new' ? 'Build your own pack' : 'Customize your pack'}</h2>
          </div>
          <button aria-label="Close pack editor" onClick={onClose} className="pack-close"><X size={20} /></button>
        </header>
        <div className="pack-switch">
          <button aria-pressed={browse} onClick={() => setBrowse(true)}>Add items</button>
          <button aria-pressed={!browse} onClick={() => setBrowse(false)}>Your pack ({summary.lines.length})</button>
        </div>
        <div className="pack-panes">
          <section className={'pack-catalog' + (browse ? '' : ' pack-inactive')} aria-label="Add items">
            <div className="pack-search">
              <label><Search size={16} /><input type="search" placeholder="Find groceries" aria-label="Find groceries"
                value={query} onChange={event => setQuery(event.target.value)} /></label>
              <select value={category} aria-label="Filter by category" onChange={event => setCategory(event.target.value)}>
                <option value="">All categories</option>
                {categories.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
            </div>
            <ul>
              {matches.map(product => {
                const qty = draft.quantities[product.id];
                const limit = Math.floor(remaining(product) / Math.max(1, copies));
                return (
                  <li key={product.id}>
                    <Image src={product.image_url || '/images/products/placeholder.svg'} alt="" width={45} height={45} />
                    <div className="pack-label"><strong>{product.name}</strong>
                      <small>{rupees(price(product))} · {remaining(product)} available</small>
                    </div>
                    {qty === undefined ? (
                      <button aria-label={'Add ' + product.name} className="pack-plus" disabled={limit < 1}
                        onClick={() => setQuantity(product.id, 1)}><Plus size={18} /></button>
                    ) : (
                      <button className="pack-chosen" onClick={() => setBrowse(false)}>{qty} in pack</button>
                    )}
                  </li>
                );
              })}
              {!matches.length && <li>No matching groceries.</li>}
            </ul>
          </section>
          <section className={'pack-contents' + (browse ? ' pack-inactive' : '')} aria-label="Your pack">
            <label className="pack-name">Pack name
              <input maxLength={60} placeholder="My kirana pack" value={draft.title}
                onChange={event => setDraft({ ...draft, title: event.target.value })} />
            </label>
            <p className="text-xs font-bold text-stone-600">Quantities per pack</p>
            <ul>
              {summary.lines.map(({ product, quantity }) => (
                <li key={product.id}>
                  <div className="pack-label">
                    <strong>{product.name}</strong>
                    <small>{rupees(price(product))} each · {quantity} total</small>
                  </div>
                  <Quantity label={product.name + ' per pack'} value={draft.quantities[product.id]}
                    change={next => setQuantity(product.id, next)} max={Math.floor(remaining(product) / Math.max(1, copies))} />
                  <button className="pack-trash" aria-label={'Remove ' + product.name}
                    onClick={() => setQuantity(product.id)}><Trash2 size={16} /></button>
                </li>
              ))}
              {summary.missing.map(id => (
                <li key={id}>Unavailable item <button onClick={() => setQuantity(id)} className="underline">Remove</button></li>
              ))}
              {!Object.keys(draft.quantities).length && <li>Choose groceries from the list to start your pack.</li>}
            </ul>
          </section>
        </div>
        <footer>
          <div className="pack-math">
            <div className="pack-copies"><strong>Number of packs</strong>
              <Quantity label="Number of packs" value={copies} change={setCopies} max={500} />
            </div>
            <div aria-live="polite" className="pack-value">
              <span>{rupees(summary.total)} × {copies} · {summary.units * copies} units</span>
              <strong>{rupees(summary.total * copies)}</strong>
            </div>
          </div>
          {(summary.problem || notice) && <p role="alert" className="text-sm text-red-800 font-semibold">{summary.problem || notice}</p>}
          <div className="pack-submit">
            <button className="pack-btn" disabled={!canSave} onClick={() => onSave(draft)}>
              <Bookmark size={16} /> {saved ? 'Save changes' : 'Save pack'}
            </button>
            <button className="pack-btn primary" disabled={busy || !!summary.problem || !summary.lines.length}
              onClick={() => onAdd(draft, copies)}>
              <ShoppingBag size={16} /> {busy ? 'Checking…' : 'Add to bag'}
            </button>
          </div>
          <p className="pack-note">Save one pack on this device or add all units to your bag as individual items.</p>
        </footer>
      </fieldset>
    </dialog>
  );
}
