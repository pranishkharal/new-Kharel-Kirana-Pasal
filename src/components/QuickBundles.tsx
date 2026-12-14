'use client';

import { useSyncExternalStore, useState } from 'react';
import Image from 'next/image';
import { PackagePlus, PencilLine, ShoppingBag, Trash2 } from 'lucide-react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { packStorageKey, price, readPacks, resolvePack, rupees, type Pack } from '@/lib/packs';
import PackEditor from './PackEditor';
import './packs.css';

interface QuickBundlesProps {
  products: Product[];
}

interface BundleSpec {
  id: string;
  badge: string;
  title: string;
  nepaliTitle: string;
  skus: string[];
  accentBg: string;
  accentText: string;
}

const BUNDLE_SPECS: BundleSpec[] = [
  {
    id: 'bhansa-pack',
    badge: 'Monthly Ration',
    title: 'Bhansa Essential Pack',
    nepaliTitle: 'मासिक भान्सा रसन प्याक',
    skus: ['RICE-JM-25KG', 'DAL-RAHAR-01KG', 'OIL-MUSTARD-01L', 'SPICE-SALT-AAYO-01KG'],
    accentBg: 'bg-emerald-100',
    accentText: 'text-[#14532d]',
  },
  {
    id: 'chiya-khaja-pack',
    badge: 'Tea & Tiffin',
    title: 'Chiya & Khaja Pack',
    nepaliTitle: 'चिया र खाजा प्याक',
    skus: ['TEA-TOKLA-500G', 'SUGAR-WHITE-01KG', 'NOODLE-WAIWAI-75G'],
    accentBg: 'bg-amber-100',
    accentText: 'text-amber-950',
  },
  {
    id: 'puja-care-pack',
    badge: 'Home & Puja',
    title: 'Puja & Home Care Pack',
    nepaliTitle: 'पूजा र सरसफाइ प्याक',
    skus: ['PUJA-AGARBATTI-ZED', 'CLEAN-SURF-EXCEL-01KG', 'CLEAN-DETTOL-SOAP-100G'],
    accentBg: 'bg-stone-200',
    accentText: 'text-stone-900',
  },
];

function watchPacks(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener('packs-changed', update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener('packs-changed', update);
  };
}

function snapshot() {
  try { return localStorage.getItem(packStorageKey) || '[]'; } catch { return '[]'; }
}

export default function QuickBundles({ products }: QuickBundlesProps) {
  const { cart, addPack } = useCart();
  const [editor, setEditor] = useState<Pack | null>(null);
  const [catalog, setCatalog] = useState(products);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const saved = readPacks(useSyncExternalStore(watchPacks, snapshot, () => '[]'));
  const packs = BUNDLE_SPECS.map(spec => {
    const matches = spec.skus.map(sku => catalog.find(p => p.sku === sku && p.is_active && p.stock_quantity > 0));
    const quantities = Object.fromEntries(matches.flatMap(p => p ? [[p.id, 1]] : []));
    return { ...spec, quantities };
  }).filter(pack => Object.keys(pack.quantities).length >= 2);

  function storePacks(next: Pack[]) {
    try {
      localStorage.setItem(packStorageKey, JSON.stringify(next));
      window.dispatchEvent(new Event('packs-changed'));
      return true;
    } catch {
      setNotice('Could not save on this device. You can still add a pack to your bag.');
      return false;
    }
  }

  function save(draft: Pack) {
    const pack = { id: draft.id.startsWith('saved-') ? draft.id : 'saved-' + crypto.randomUUID(),
      title: draft.title.trim() || 'My kirana pack', quantities: draft.quantities };
    if (storePacks([pack, ...saved.filter(entry => entry.id !== pack.id)])) {
      setEditor(null);
      setNotice(pack.title + ' saved on this device.');
    }
  }

  function edit(pack: Pack) {
    setNotice('');
    setEditor(pack);
  }

  async function add(pack: Pack, copies: number) {
    if (busy) return;
    setBusy(true);
    setNotice('');
    try {
      const response = await fetch('/api/products?inStock=true', { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const { data }: { data: Product[] } = await response.json();
      const next = resolvePack(pack, data, cart, copies);
      setCatalog(data);
      const changed = next.lines.some(({ product }) => {
        const previous = catalog.find(p => p.id === product.id);
        return !previous || price(previous) !== price(product);
      });
      if (changed || next.problem || !next.lines.length) {
        setEditor(pack);
        setNotice(changed ? 'A price changed. Review your new total before adding.' : 'Check the quantities below. Nothing was added.');
        return;
      }
      addPack(next.lines);
      setEditor(null);
    } catch {
      setNotice('Could not check stock. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="market-container" aria-labelledby="bundles-title">
      <div className="bundle-shelf">
        <div className="bundle-heading">
          <div>
            <p className="market-translation" lang="ne">किराना प्याक</p>
            <h2 id="bundles-title" className="text-3xl sm:text-4xl font-extrabold tracking-tight">Kirana bundles</h2>
            <p className="text-sm mt-2">Pick a pack, change the items or order several at once.</p>
          </div>
          <button type="button" className="pack-btn primary" disabled={busy}
            onClick={() => edit({ id: 'new', title: '', quantities: {} })}>
            <PackagePlus size={18} aria-hidden="true" /> Build your own pack
          </button>
        </div>
        {notice && !editor && <p className="mb-4 text-sm font-bold" role="status">{notice}</p>}
        <div className="bundle-grid">
          {[...saved, ...packs].map(pack => {
            const preset = BUNDLE_SPECS.find(spec => spec.id === pack.id);
            const { lines, missing, total, problem } = resolvePack(pack, catalog, cart);
            return (
              <article key={pack.id} className="bundle-card">
                <div className="flex justify-between items-center gap-2">
                  <span className={'rounded-full px-2.5 py-1 text-xs font-extrabold ' +
                    (preset ? preset.accentBg + ' ' + preset.accentText : 'bg-lime-200 text-green-950')}>
                    {preset?.badge || 'Saved on this device'}
                  </span>
                  {preset ? <span className="text-xs font-bold text-stone-600">{lines.length} items</span> :
                    <button aria-label={'Delete ' + pack.title} onClick={() => {
                      if (confirm('Delete this saved pack? Items in your bag will stay there.')) {
                        if (storePacks(saved.filter(entry => entry.id !== pack.id))) setNotice('Saved pack deleted.');
                      }
                    }} className="p-2 text-stone-600 cursor-pointer hover:text-red-800"><Trash2 size={16} /></button>}
                </div>
                <h3>{pack.title}</h3>
                {preset && <p className="text-sm text-emerald-800 font-bold" lang="ne">{preset.nepaliTitle}</p>}
                <ul>
                  {lines.map(({ product, quantity }) => (
                    <li key={product.id}>
                      <Image src={product.image_url || '/images/products/placeholder.svg'} alt="" width={34} height={34} />
                      <span>{quantity > 1 && <b>{quantity} × </b>}{product.name}</span>
                      <strong>{rupees(price(product) * quantity)}</strong>
                    </li>
                  ))}
                  {missing.length > 0 && <li className="text-red-800">{missing.length} unavailable</li>}
                </ul>
                <div className="bundle-cost"><span>Per pack</span><strong>{missing.length ? 'Review items' : rupees(total)}</strong></div>
                <div className="bundle-actions">
                  <button className="pack-btn" disabled={busy} onClick={() => edit(pack)}>
                    <PencilLine size={15} aria-hidden="true" /> {preset ? 'Customize' : 'Edit pack'}
                  </button>
                  <button className="pack-btn primary" disabled={busy} onClick={() => problem ? edit(pack) : add(pack, 1)}>
                    <ShoppingBag size={15} aria-hidden="true" /> {problem ? 'Review' : 'Add pack'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      {editor && <PackEditor initial={editor} products={catalog} busy={busy} notice={notice}
        onSave={save} onAdd={add} onClose={() => { setEditor(null); setNotice(''); }} />}
    </section>
  );
}
