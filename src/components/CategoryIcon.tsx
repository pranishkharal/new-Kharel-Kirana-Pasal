import React from 'react';
import {
  Wheat,
  CircleDot,
  Boxes,
  Droplets,
  Flame,
  Coffee,
  Cookie,
  CupSoda,
  Sparkles,
  SprayCan,
  ShoppingBag,
} from 'lucide-react';

interface CategoryVisual {
  Icon: React.ComponentType<{ className?: string }>;
  badgeBg: string;
  badgeText: string;
}

const CATEGORY_VISUALS: Record<string, CategoryVisual> = {
  'rice-grains': { Icon: Wheat, badgeBg: 'bg-emerald-100', badgeText: 'text-[#114B2F]' },
  'pulses-lentils': { Icon: CircleDot, badgeBg: 'bg-amber-100', badgeText: 'text-amber-900' },
  'flours-grains': { Icon: Boxes, badgeBg: 'bg-orange-100', badgeText: 'text-orange-900' },
  'cooking-oils': { Icon: Droplets, badgeBg: 'bg-yellow-100', badgeText: 'text-yellow-900' },
  'spices-seasonings': { Icon: Flame, badgeBg: 'bg-red-100', badgeText: 'text-red-900' },
  'tea-sugar': { Icon: Coffee, badgeBg: 'bg-teal-100', badgeText: 'text-teal-900' },
  'biscuits-snacks': { Icon: Cookie, badgeBg: 'bg-amber-100', badgeText: 'text-amber-950' },
  'beverages-drinks': { Icon: CupSoda, badgeBg: 'bg-rose-100', badgeText: 'text-rose-900' },
  'puja-essentials': { Icon: Sparkles, badgeBg: 'bg-purple-100', badgeText: 'text-purple-900' },
  'cleaning-hygiene': { Icon: SprayCan, badgeBg: 'bg-sky-100', badgeText: 'text-sky-900' },
};

const CATEGORY_ALIASES: Record<string, string> = {
  beverages: 'beverages-drinks',
  'puja-rituals': 'puja-essentials',
  'cleaning-care': 'cleaning-hygiene',
};

export function getCategoryVisual(slug?: string): CategoryVisual {
  if (slug) {
    const visual = CATEGORY_VISUALS[CATEGORY_ALIASES[slug] ?? slug];
    if (visual) return visual;
  }
  return { Icon: ShoppingBag, badgeBg: 'bg-stone-200', badgeText: 'text-stone-800' };
}
