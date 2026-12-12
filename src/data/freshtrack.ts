export type FreshTrackCategory = 'bakery' | 'breads' | 'savory' | 'beverages';

export interface FreshTrackItem {
  id: string;
  name: string;
  nameHi: string;
  category: FreshTrackCategory;
  unitPrice: number;
  preparedToday: number;
  soldToday: number;
  shelfLifeHours: number;
  avgLast7Days: number;
  linkedMenuIds: string[];
}

export interface FreshTrackForecast {
  remaining: number;
  sellThroughPct: number;
  wasteUnitsAtClose: number;
  wasteValueAtClose: number;
  recommendedTomorrow: number;
  deltaFromToday: number;
  status: 'low' | 'optimal' | 'surplus';
}

export const DEFAULT_FRESHTRACK_ITEMS: FreshTrackItem[] = [
  {
    id: 'ft-eggless-cakes',
    name: 'Eggless Celebration Cakes (500g)',
    nameHi: 'एगलेस सेलिब्रेशन केक (500g)',
    category: 'bakery',
    unitPrice: 450,
    preparedToday: 14,
    soldToday: 12,
    shelfLifeHours: 24,
    avgLast7Days: 13,
    linkedMenuIds: ['4', '15'],
  },
  {
    id: 'ft-pastries',
    name: 'Layered Pastries (Assorted)',
    nameHi: 'लेयर्ड पेस्ट्री (असॉर्टेड)',
    category: 'bakery',
    unitPrice: 60,
    preparedToday: 40,
    soldToday: 26,
    shelfLifeHours: 14,
    avgLast7Days: 28,
    linkedMenuIds: ['5', '6'],
  },
  {
    id: 'ft-buns-breads',
    name: 'Fresh Cream Buns & Burger Buns',
    nameHi: 'फ्रेश क्रीम बन और बर्गर बन',
    category: 'breads',
    unitPrice: 30,
    preparedToday: 50,
    soldToday: 44,
    shelfLifeHours: 18,
    avgLast7Days: 45,
    linkedMenuIds: ['7', '8', '9'],
  },
  {
    id: 'ft-momos',
    name: 'Steamed Momos Batches (Plates)',
    nameHi: 'स्टीम्ड मोमोज़ बैच (प्लेट)',
    category: 'savory',
    unitPrice: 80,
    preparedToday: 36,
    soldToday: 34,
    shelfLifeHours: 8,
    avgLast7Days: 38,
    linkedMenuIds: ['11', '12', '13'],
  },
  {
    id: 'ft-pizza-pasta',
    name: 'Pizza Bases & Pasta Prep',
    nameHi: 'पिज़्ज़ा बेस व पास्ता प्रेप',
    category: 'savory',
    unitPrice: 150,
    preparedToday: 24,
    soldToday: 14,
    shelfLifeHours: 12,
    avgLast7Days: 16,
    linkedMenuIds: ['10', '14'],
  },
  {
    id: 'ft-soft-drinks',
    name: 'Chilled Soft Drinks & Bottles',
    nameHi: 'चिल्ड सॉफ्ट ड्रिंक्स व कोल्ड ड्रिंक',
    category: 'beverages',
    unitPrice: 30,
    preparedToday: 60,
    soldToday: 42,
    shelfLifeHours: 720,
    avgLast7Days: 44,
    linkedMenuIds: ['1', '2', '3'],
  },
];

const FRESHTRACK_STORAGE_KEY = 'freshtrack_inventory_v1';

export function loadFreshTrackItems(): FreshTrackItem[] {
  try {
    const raw = localStorage.getItem(FRESHTRACK_STORAGE_KEY);
    if (!raw) return DEFAULT_FRESHTRACK_ITEMS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length === DEFAULT_FRESHTRACK_ITEMS.length) {
      return parsed as FreshTrackItem[];
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_FRESHTRACK_ITEMS;
}

export function saveFreshTrackItems(items: FreshTrackItem[]): void {
  try {
    localStorage.setItem(FRESHTRACK_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage write errors
  }
}

export function computeFreshTrackForecast(item: FreshTrackItem): FreshTrackForecast {
  const remaining = Math.max(0, item.preparedToday - item.soldToday);
  const sellThroughPct =
    item.preparedToday > 0 ? Math.min(100, Math.round((item.soldToday / item.preparedToday) * 100)) : 0;

  // Perishable items (<= 24h shelf life) risk end-of-day waste if unsold
  const isPerishable = item.shelfLifeHours <= 24;
  const wasteUnitsAtClose = isPerishable ? remaining : 0;
  const wasteValueAtClose = wasteUnitsAtClose * item.unitPrice;

  // Analyze 8:30 AM - 10:00 PM sales velocity vs 7-day rolling average
  const weightedDemand = Math.round(item.soldToday * 0.65 + item.avgLast7Days * 0.35);

  let recommendedTomorrow = weightedDemand;
  let status: FreshTrackForecast['status'] = 'optimal';

  if (sellThroughPct >= 88) {
    // High demand: add 12% safety buffer so counter doesn't sell out before 10 PM
    recommendedTomorrow = Math.max(weightedDemand + 2, Math.round(item.preparedToday * 1.12));
    status = 'low';
  } else if (sellThroughPct <= 65 && isPerishable) {
    // Surplus risk: trim tomorrow's prep to curb waste
    recommendedTomorrow = Math.max(4, Math.round(weightedDemand * 1.05));
    status = 'surplus';
  } else {
    recommendedTomorrow = Math.max(4, Math.round(weightedDemand * 1.05));
    status = 'optimal';
  }

  return {
    remaining,
    sellThroughPct,
    wasteUnitsAtClose,
    wasteValueAtClose,
    recommendedTomorrow,
    deltaFromToday: recommendedTomorrow - item.preparedToday,
    status,
  };
}
