export type QuickRouteFulfillment =
  | 'Delivery Available'
  | 'Takeaway'
  | 'In-store Pick-up (Free Parking)';

export type QuickRouteStatus =
  | 'Queued'
  | 'Rider Assigned'
  | 'Out for Delivery'
  | 'Pickup Ready (Free Parking)'
  | 'Completed';

export interface QuickRouteZone {
  id: string;
  label: string;
  labelHi: string;
  distanceKm: number;
  etaMinutes: number;
  preferredRiderId: string;
}

export interface QuickRouteRider {
  id: string;
  name: string;
  vehicle: string;
  homeZone: string;
  phone: string;
}

export interface QuickRouteOrder {
  id: string;
  customerName: string;
  phone: string;
  fulfillment: QuickRouteFulfillment;
  zoneId: string;
  itemsSummary: string;
  amount: number;
  assignedRiderId: string | null;
  status: QuickRouteStatus;
  createdAt: string;
  alertSent: boolean;
}

export const QUICKROUTE_FULFILLMENTS: QuickRouteFulfillment[] = [
  'Delivery Available',
  'Takeaway',
  'In-store Pick-up (Free Parking)',
];

export const QUICKROUTE_STATUSES: QuickRouteStatus[] = [
  'Queued',
  'Rider Assigned',
  'Out for Delivery',
  'Pickup Ready (Free Parking)',
  'Completed',
];

export const QUICKROUTE_RIDERS: QuickRouteRider[] = [
  {
    id: 'rider-vikram',
    name: 'Vikram Singh',
    vehicle: 'Bike · UK18',
    homeZone: 'Patel Nagar / Katoratal',
    phone: '9837011220',
  },
  {
    id: 'rider-deepak',
    name: 'Deepak Rawat',
    vehicle: 'Scooter · UK18',
    homeZone: 'Awas Vikas / Station Rd',
    phone: '9756022331',
  },
  {
    id: 'rider-manoj',
    name: 'Manoj Pant',
    vehicle: 'Scooter · UK18',
    homeZone: 'Ramnagar Rd / Subhash Nagar',
    phone: '9412033442',
  },
];

export const QUICKROUTE_ZONES: QuickRouteZone[] = [
  {
    id: 'patel-nagar',
    label: 'Patel Nagar (0.4 km · 6 min)',
    labelHi: 'पटेल नगर (0.4 km · 6 मिनट)',
    distanceKm: 0.4,
    etaMinutes: 6,
    preferredRiderId: 'rider-vikram',
  },
  {
    id: 'katoratal',
    label: 'Katoratal (1.2 km · 10 min)',
    labelHi: 'कटोराताल (1.2 km · 10 मिनट)',
    distanceKm: 1.2,
    etaMinutes: 10,
    preferredRiderId: 'rider-vikram',
  },
  {
    id: 'awas-vikas',
    label: 'Awas Vikas Colony (1.8 km · 12 min)',
    labelHi: 'आवास विकास कॉलोनी (1.8 km · 12 मिनट)',
    distanceKm: 1.8,
    etaMinutes: 12,
    preferredRiderId: 'rider-deepak',
  },
  {
    id: 'station-road',
    label: 'Station Road (2.1 km · 14 min)',
    labelHi: 'स्टेशन रोड (2.1 km · 14 मिनट)',
    distanceKm: 2.1,
    etaMinutes: 14,
    preferredRiderId: 'rider-deepak',
  },
  {
    id: 'ramnagar-road',
    label: 'Ramnagar Road (2.9 km · 18 min)',
    labelHi: 'रामनगर रोड (2.9 km · 18 मिनट)',
    distanceKm: 2.9,
    etaMinutes: 18,
    preferredRiderId: 'rider-manoj',
  },
  {
    id: 'store-counter',
    label: 'Patel Nagar Storefront Counter (0 km)',
    labelHi: 'पटेल नगर स्टोर काउंटर (0 km)',
    distanceKm: 0,
    etaMinutes: 5,
    preferredRiderId: '',
  },
];

export const DEFAULT_QUICKROUTE_ORDERS: QuickRouteOrder[] = [
  {
    id: 'QR-401',
    customerName: 'Karan Mehta',
    phone: '9837055110',
    fulfillment: 'Delivery Available',
    zoneId: 'awas-vikas',
    itemsSummary: '1x Eggless Truffle Cake (500g), 2x Cheese Slices',
    amount: 610,
    assignedRiderId: 'rider-deepak',
    status: 'Out for Delivery',
    createdAt: '5:20 PM',
    alertSent: true,
  },
  {
    id: 'QR-402',
    customerName: 'Sneha Adhikari',
    phone: '9756088221',
    fulfillment: 'In-store Pick-up (Free Parking)',
    zoneId: 'store-counter',
    itemsSummary: '2x Steamed Momos, 2x House Coffee',
    amount: 260,
    assignedRiderId: null,
    status: 'Pickup Ready (Free Parking)',
    createdAt: '5:28 PM',
    alertSent: false,
  },
  {
    id: 'QR-403',
    customerName: 'Rakesh Tiwari',
    phone: '9412099332',
    fulfillment: 'Delivery Available',
    zoneId: 'katoratal',
    itemsSummary: '1x Pizza & Pasta Combo, 1x Chilled Soft Drink',
    amount: 180,
    assignedRiderId: null,
    status: 'Queued',
    createdAt: '5:34 PM',
    alertSent: false,
  },
  {
    id: 'QR-404',
    customerName: 'Pooja Bisht',
    phone: '9639077443',
    fulfillment: 'Takeaway',
    zoneId: 'store-counter',
    itemsSummary: '4x Eggless Pastries, 1x Party Balloons Pack',
    amount: 440,
    assignedRiderId: null,
    status: 'Queued',
    createdAt: '5:38 PM',
    alertSent: false,
  },
];

const QUICKROUTE_STORAGE_KEY = 'quickroute_dispatch_v1';

export function loadQuickRouteOrders(): QuickRouteOrder[] {
  try {
    const raw = localStorage.getItem(QUICKROUTE_STORAGE_KEY);
    if (!raw) return DEFAULT_QUICKROUTE_ORDERS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as QuickRouteOrder[];
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_QUICKROUTE_ORDERS;
}

export function saveQuickRouteOrders(orders: QuickRouteOrder[]): void {
  try {
    localStorage.setItem(QUICKROUTE_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage write errors
  }
}

export function findZoneById(zoneId: string): QuickRouteZone {
  return QUICKROUTE_ZONES.find((z) => z.id === zoneId) || QUICKROUTE_ZONES[0];
}

export function findRiderById(riderId: string | null): QuickRouteRider | null {
  if (!riderId) return null;
  return QUICKROUTE_RIDERS.find((r) => r.id === riderId) || null;
}

export function buildQuickRouteAlertHref(
  order: QuickRouteOrder,
  lang: 'en' | 'hi'
): { href: string; isSms: boolean } {
  const digits = order.phone.replace(/\D/g, '');
  const fullPhone = digits.length === 10 ? `91${digits}` : digits;
  const zone = findZoneById(order.zoneId);
  const rider = findRiderById(order.assignedRiderId);

  if (order.fulfillment === 'Delivery Available') {
    const riderNote = rider
      ? `${rider.name} (${rider.vehicle})`
      : lang === 'hi'
      ? 'काउंटर डिस्पैच राइडर'
      : 'Devidass Dispatch Rider';
    const message =
      lang === 'hi'
        ? `नमस्ते ${order.customerName}! आपका Devidass Bakers ऑर्डर (${order.id} · ${order.itemsSummary}) ${riderNote} के साथ ${zone.labelHi} रूट पर निकल चुका है। अनुमानित समय: ${zone.etaMinutes} मिनट।`
        : `Hi ${order.customerName}! Your Devidass Bakers order (${order.id} · ${order.itemsSummary}) is dispatched with ${riderNote} on the ${zone.label} route. Estimated arrival: ${zone.etaMinutes} mins.`;
    return {
      href: `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`,
      isSms: false,
    };
  }

  // In-store Pick-up (Free Parking) or Takeaway -> Pickup Ready SMS link
  const smsBody =
    lang === 'hi'
      ? `Devidass Bakers काशीपुर: नमस्ते ${order.customerName}, आपका ${order.fulfillment} ऑर्डर (${order.id}) काउंटर पर तैयार है! आप शॉप के बाहर फ्री स्ट्रीट पार्किंग का उपयोग करके तुरंत पिकअप कर सकते हैं।`
      : `Devidass Bakers Kashipur: Hi ${order.customerName}, your ${order.fulfillment} order (${order.id}) is Pickup Ready at our Patel Nagar counter! Free street parking is available outside.`;

  return {
    href: `sms:${digits}?body=${encodeURIComponent(smsBody)}`,
    isSms: true,
  };
}
