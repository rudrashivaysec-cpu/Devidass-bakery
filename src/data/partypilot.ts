import { STORE_INFO } from './menu';

export const ORDERS_STORAGE_KEY = 'partypilot_v1';
export const SETTINGS_STORAGE_KEY = 'partypilot_settings_v1';

export const ORDER_STATUSES = [
  'New',
  'Confirmed',
  'Design Pending',
  'Design Approved',
  'Production',
  'Ready',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const OCCASIONS = [
  'Birthday',
  'Anniversary',
  'Wedding',
  'Engagement',
  'Baby Shower',
  'Festival',
  'Other',
] as const;

export const CAKE_FLAVORS = [
  'Vanilla',
  'Chocolate',
  'Black Forest',
  'Butterscotch',
  'Strawberry',
  'Red Velvet',
  'Fruit Cake',
] as const;

export const CAKE_WEIGHTS = [
  { value: '0.5', label: '0.5 Kg' },
  { value: '1', label: '1 Kg' },
  { value: '1.5', label: '1.5 Kg' },
  { value: '2', label: '2 Kg' },
  { value: '3', label: '3 Kg' },
  { value: '4', label: '4 Kg' },
] as const;

export const CAKE_SHAPES = ['Round', 'Heart', 'Square', 'Custom'] as const;

export const BOUQUET_TYPES = [
  'Rose Bouquet',
  'Mixed Flowers',
  'Artificial Flowers',
  'Chocolate Bouquet',
] as const;

export const BOUQUET_COLORS = ['Red', 'Pink', 'Yellow', 'White', 'Mixed'] as const;

export const PARTY_PRODUCTS = [
  'Balloons',
  'Birthday Candles',
  'Banner',
  'Party Caps',
  'Decoration Kit',
  'Raksha Bandhan Special',
] as const;

export const FULFILLMENT_METHODS = [
  'Home Delivery',
  'Shop Pickup',
  'Quick Visit',
] as const;

export const TIME_SLOTS = [
  '8 AM - 10 AM',
  '10 AM - 12 PM',
  '12 PM - 2 PM',
  '2 PM - 4 PM',
  '4 PM - 6 PM',
  '6 PM - 8 PM',
  '8 PM - 9 PM',
] as const;

export interface PartyPilotCakeDetails {
  flavor: string;
  weight: string;
  shape: string;
  message: string;
  notes: string;
  photo: string;
}

export interface PartyPilotBouquetDetails {
  type: string;
  color: string;
  message: string;
}

export interface PartyPilotPartyItem {
  name: string;
  qty: number;
}

export interface PartyPilotOrder {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  occasion: string;
  cake: PartyPilotCakeDetails | null;
  bouquet: PartyPilotBouquetDetails | null;
  party: PartyPilotPartyItem[];
  fulfillment: string;
  date: string;
  time: string;
  address: string;
  advance: number;
  notes: string;
  estimate: number;
  status: OrderStatus;
  finalAmount: number;
}

export interface PartyPilotSettings {
  waNumber: string;
  pin: string;
}

export function loadOrders(): PartyPilotOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as PartyPilotOrder[]) : [];
  } catch {
    return [];
  }
}

export interface SaveOrdersResult {
  ok: boolean;
  trimmedPhotos: boolean;
  orders: PartyPilotOrder[];
}

export function saveOrdersSafe(orders: PartyPilotOrder[]): SaveOrdersResult {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    return { ok: true, trimmedPhotos: false, orders };
  } catch {
    const trimmed = orders.map((item, idx) => {
      if (idx > 2 && item.cake && item.cake.photo) {
        return { ...item, cake: { ...item.cake, photo: '' } };
      }
      return item;
    });
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(trimmed));
      return { ok: true, trimmedPhotos: true, orders: trimmed };
    } catch {
      return { ok: false, trimmedPhotos: false, orders };
    }
  }
}

export function clearPartyPilotStorage(): void {
  try {
    localStorage.removeItem(ORDERS_STORAGE_KEY);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSettings(): PartyPilotSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { waNumber: STORE_INFO.whatsappNumber, pin: '1234' };
    }
    const parsed = JSON.parse(raw) as Partial<PartyPilotSettings>;
    return {
      waNumber: parsed.waNumber || STORE_INFO.whatsappNumber,
      pin: parsed.pin || '1234',
    };
  } catch {
    return { waNumber: STORE_INFO.whatsappNumber, pin: '1234' };
  }
}

export function saveSettings(settings: PartyPilotSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatINR(amount: number): string {
  return '₹' + (Number(amount) || 0).toLocaleString('en-IN');
}

export function formatOrderSummary(order: PartyPilotOrder): string {
  const parts: string[] = [];
  if (order.cake) {
    parts.push(`Cake: ${order.cake.flavor}, ${order.cake.weight}kg, ${order.cake.shape}`);
  }
  if (order.bouquet) {
    parts.push(`Bouquet: ${order.bouquet.type} (${order.bouquet.color})`);
  }
  for (const item of order.party || []) {
    parts.push(`${item.name} x ${item.qty}`);
  }
  return parts.join(', ');
}

export function buildOrderWhatsAppUrl(order: PartyPilotOrder, waNumber: string): string {
  const cleanNumber = (waNumber || STORE_INFO.whatsappNumber).replace(/\D/g, '');
  const lines = [
    `*PartyPilot Order ${order.id}*`,
    `Name: ${order.name}`,
    `Phone: ${order.phone}`,
    `Occasion: ${order.occasion}`,
    `Items: ${formatOrderSummary(order)}`,
    order.cake?.message ? `Cake Message: ${order.cake.message}` : null,
    order.cake?.notes ? `Design Notes: ${order.cake.notes}` : null,
    order.bouquet?.message ? `Bouquet Card: ${order.bouquet.message}` : null,
    `Date: ${order.date} (${order.time})`,
    `Type: ${order.fulfillment}`,
    `Address: ${order.address}`,
    `Advance: ₹${order.advance}`,
    order.notes ? `Notes: ${order.notes}` : null,
  ].filter(Boolean);

  return `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encodeURIComponent(
    lines.join('\n')
  )}`;
}
