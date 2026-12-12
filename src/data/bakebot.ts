export interface BakeBotMenuItem {
  id: string;
  name: string;
  nameHi: string;
  price: number;
  available: boolean;
}

export interface BakeBotCartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export type BakeBotOrderStatus = 'Paid & Confirmed' | 'Preparing' | 'Ready' | 'Delivered';

export const BAKEBOT_ORDER_STATUSES: BakeBotOrderStatus[] = [
  'Paid & Confirmed',
  'Preparing',
  'Ready',
  'Delivered',
];

export interface BakeBotOrder {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  items: BakeBotCartItem[];
  total: number;
  status: BakeBotOrderStatus;
  createdAt: string;
}

export type BotState =
  | 'START'
  | 'SELECTING'
  | 'ASK_NAME'
  | 'ASK_PHONE'
  | 'ASK_ADDRESS'
  | 'CONFIRMING'
  | 'AWAITING_PAYMENT';

export const DEFAULT_BAKEBOT_MENU: BakeBotMenuItem[] = [
  { id: '1', name: 'Coffee', nameHi: 'कॉफी', price: 50, available: true },
  { id: '2', name: 'Hot Beverages', nameHi: 'हॉट बेवरेजेस', price: 40, available: true },
  { id: '3', name: 'Soft Drinks', nameHi: 'सॉफ्ट ड्रिंक्स', price: 30, available: true },
  { id: '4', name: 'Eggless Cake', nameHi: 'एगलेस केक', price: 450, available: true },
  { id: '5', name: 'Pastries', nameHi: 'पेस्ट्री', price: 60, available: true },
  { id: '6', name: 'Cheese Slices', nameHi: 'चीज़ स्लाइस', price: 80, available: true },
  { id: '7', name: 'Biscuits & Cookies', nameHi: 'बिस्कुट व कुकीज़', price: 40, available: true },
  { id: '8', name: 'Chocolates & Buns', nameHi: 'चॉकलेट व बन्स', price: 30, available: true },
  { id: '9', name: 'Burgers & Sandwiches', nameHi: 'बर्गर व सैंडविच', price: 100, available: true },
  { id: '10', name: 'Pizza & Pasta', nameHi: 'पिज़्ज़ा व पास्ता', price: 150, available: true },
  { id: '11', name: 'Momos (Veg/Non-Veg)', nameHi: 'मोमोज़ (वेज)', price: 80, available: true },
  { id: '12', name: 'Kathi Rolls & Wraps', nameHi: 'काठी रोल्स व रैप्स', price: 90, available: true },
  { id: '13', name: 'Starters & Chinese', nameHi: 'स्टार्टर्स व चाइनीज़', price: 120, available: true },
  { id: '14', name: 'Healthy Salads & Buckets', nameHi: 'हेल्दी सलाद व बकेट्स', price: 100, available: true },
  { id: '15', name: 'Cake + Flower Bouquet', nameHi: 'केक + फ्लावर बुके', price: 600, available: true },
  { id: '16', name: 'Party Products & Balloons', nameHi: 'पार्टी प्रोडक्ट्स व गुब्बारे', price: 200, available: true },
];

const BAKEBOT_ORDERS_KEY = 'bakebot_orders_v1';
const BAKEBOT_MENU_KEY = 'bakebot_menu_v1';

export function loadBakeBotOrders(): BakeBotOrder[] {
  try {
    const raw = localStorage.getItem(BAKEBOT_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as BakeBotOrder[]) : [];
  } catch {
    return [];
  }
}

export function saveBakeBotOrders(orders: BakeBotOrder[]): void {
  try {
    localStorage.setItem(BAKEBOT_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage write errors
  }
}

export function loadBakeBotMenu(): BakeBotMenuItem[] {
  try {
    const raw = localStorage.getItem(BAKEBOT_MENU_KEY);
    if (!raw) return DEFAULT_BAKEBOT_MENU;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length === DEFAULT_BAKEBOT_MENU.length) {
      return parsed as BakeBotMenuItem[];
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_BAKEBOT_MENU;
}

export function saveBakeBotMenu(menu: BakeBotMenuItem[]): void {
  try {
    localStorage.setItem(BAKEBOT_MENU_KEY, JSON.stringify(menu));
  } catch {
    // Ignore storage write errors
  }
}
