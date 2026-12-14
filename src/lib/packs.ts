import type { CartItem, Product } from '@/types';

export const maxProductUnits = 500;
export const maxOrderProducts = 100;
export type Pack = { id: string; title: string; quantities: Record<string, number> };
export const packStorageKey = 'nkp_saved_packs_v1';

export function readPacks(stored: string): Pack[] {
  try {
    const packs = JSON.parse(stored);
    if (!Array.isArray(packs)) return [];
    return packs.filter(pack => pack && typeof pack.id === 'string' && pack.id.startsWith('saved-') &&
      typeof pack.title === 'string' && pack.quantities && typeof pack.quantities === 'object' &&
      !Array.isArray(pack.quantities) && Object.values(pack.quantities).every(count =>
        typeof count === 'number' && Number.isInteger(count) && count >= 1 && count <= maxProductUnits));
  } catch {
    return [];
  }
}

export const rupees = (value: number) => 'रु. ' + value.toLocaleString('en-NP', { maximumFractionDigits: 2 });
export const price = (product: Product) => product.discount_price ?? product.price;
export const stockLimit = (product: Product) => Math.min(maxProductUnits, Math.floor(product.stock_quantity));

export function resolvePack(pack: Pack, products: Product[], cart: CartItem[], copies = 1) {
  const lines: CartItem[] = [];
  const missing: string[] = [];
  const problems: string[] = [];
  const ids = new Set(cart.map(line => line.product.id));
  let total = 0;
  let units = 0;
  for (const [id, quantity] of Object.entries(pack.quantities)) {
    const product = products.find(item => item.id === id && item.is_active && item.stock_quantity > 0);
    if (!product) {
      missing.push(id);
      continue;
    }
    ids.add(id);
    const inBag = cart.find(line => line.product.id === id)?.quantity || 0;
    const left = Math.max(0, stockLimit(product) - inBag);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxProductUnits) {
      problems.push('Enter a whole quantity from 1 to 500 for ' + product.name + '.');
    } else if (quantity * copies > left) {
      problems.push(product.name + ' · You can add ' + left + ' more' + (inBag ? ' (' + inBag + ' in bag)' : '') + '.');
    }
    lines.push({ product, quantity: quantity * copies });
    total += price(product) * quantity;
    units += quantity;
  }
  if (!Number.isInteger(copies) || copies < 1 || copies > maxProductUnits) problems.unshift('Enter 1 to 500 packs.');
  if (missing.length) problems.unshift('Remove or replace unavailable items to continue.');
  if (ids.size > maxOrderProducts) problems.push('Your bag can contain up to 100 different products.');
  return { lines, missing, total, units, problem: problems[0] };
}
