export type LoyalPaymentMethod = 'NFC Mobile Payment' | 'Debit Card' | 'Cash / UPI';

export type LoyalVisitMode =
  | 'In-store Shopping'
  | 'Quick Visit'
  | 'Free Street Parking + Pickup';

export const LOYAL_PAYMENT_METHODS: LoyalPaymentMethod[] = [
  'NFC Mobile Payment',
  'Debit Card',
  'Cash / UPI',
];

export const LOYAL_VISIT_MODES: LoyalVisitMode[] = [
  'In-store Shopping',
  'Quick Visit',
  'Free Street Parking + Pickup',
];

export interface LocalLoyalCustomer {
  id: string;
  name: string;
  phone: string;
  visits: number;
  points: number;
  lifetimeSpend: number;
  lastPaymentMethod: LoyalPaymentMethod;
  lastVisitMode: LoyalVisitMode;
  lastVisitDate: string;
  whatsappSent: boolean;
}

export interface LoyaltyRewardTier {
  threshold: number;
  id: 'coffee' | 'pastry' | 'cake';
  titleEn: string;
  titleHi: string;
  whatsappMsgEn: string;
  whatsappMsgHi: string;
}

export const LOYALTY_REWARD_TIERS: LoyaltyRewardTier[] = [
  {
    threshold: 500,
    id: 'cake',
    titleEn: '₹150 Off Eggless Cake (500 pts)',
    titleHi: 'एगलेस केक पर ₹150 छूट (500 अंक)',
    whatsappMsgEn:
      'Namaste {name}! You unlocked ₹150 OFF on any Eggless Celebration Cake at Devidass Bakers, Patel Nagar, Kashipur. Visit today (free street parking available)!',
    whatsappMsgHi:
      'नमस्ते {name}! देविदास बेकर्स, पटेल नगर काशीपुर में आपके 500 पॉइंट्स पूरे हुए — किसी भी एगलेस केक पर ₹150 की छूट पाएं। आज ही विज़िट करें!',
  },
  {
    threshold: 250,
    id: 'pastry',
    titleEn: 'Free Eggless Pastry Slice (250 pts)',
    titleHi: 'फ्री एगलेस पेस्ट्री स्लाइस (250 अंक)',
    whatsappMsgEn:
      'Namaste {name}! You unlocked a FREE Eggless Pastry Slice at Devidass Bakers, Kashipur. Enjoy quick in-store pickup or dine-in today!',
    whatsappMsgHi:
      'नमस्ते {name}! आपके 250 पॉइंट्स पर 1 एगलेस पेस्ट्री बिल्कुल फ्री है। आज ही देविदास बेकर्स काशीपुर पधारें (फ्री स्ट्रीट पार्किंग उपलब्ध)!',
  },
  {
    threshold: 100,
    id: 'coffee',
    titleEn: 'Free House Coffee (100 pts)',
    titleHi: 'फ्री हाउस कॉफी (100 अंक)',
    whatsappMsgEn:
      'Namaste {name}! Your House Coffee is FREE at Devidass Confectionery & Bakers, Kashipur. Stop by for a quick visit today!',
    whatsappMsgHi:
      'नमस्ते {name}! आपकी कॉफी बिल्कुल फ्री है! आज ही देविदास कन्फेक्शनरी एंड बेकर्स, काशीपुर (फ्री स्ट्रीट पार्किंग) में विज़िट करें।',
  },
];

export const DEFAULT_LOCALLOYAL_CUSTOMERS: LocalLoyalCustomer[] = [
  {
    id: 'LL-101',
    name: 'Aarav Sharma',
    phone: '9837012345',
    visits: 6,
    points: 145,
    lifetimeSpend: 1450,
    lastPaymentMethod: 'NFC Mobile Payment',
    lastVisitMode: 'Quick Visit',
    lastVisitDate: 'Today · 5:15 PM',
    whatsappSent: false,
  },
  {
    id: 'LL-102',
    name: 'Neha Joshi',
    phone: '9756098765',
    visits: 11,
    points: 280,
    lifetimeSpend: 2800,
    lastPaymentMethod: 'Debit Card',
    lastVisitMode: 'In-store Shopping',
    lastVisitDate: 'Yesterday',
    whatsappSent: true,
  },
  {
    id: 'LL-103',
    name: 'Rohit Bisht',
    phone: '9412055432',
    visits: 14,
    points: 520,
    lifetimeSpend: 5200,
    lastPaymentMethod: 'NFC Mobile Payment',
    lastVisitMode: 'Free Street Parking + Pickup',
    lastVisitDate: '2 days ago',
    whatsappSent: false,
  },
  {
    id: 'LL-104',
    name: 'Priya Verma',
    phone: '9639044118',
    visits: 2,
    points: 65,
    lifetimeSpend: 650,
    lastPaymentMethod: 'Debit Card',
    lastVisitMode: 'Quick Visit',
    lastVisitDate: '3 days ago',
    whatsappSent: false,
  },
];

const LOCALLOYAL_STORAGE_KEY = 'localloyal_crm_v1';

export function loadLocalLoyalCustomers(): LocalLoyalCustomer[] {
  try {
    const raw = localStorage.getItem(LOCALLOYAL_STORAGE_KEY);
    if (!raw) return DEFAULT_LOCALLOYAL_CUSTOMERS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as LocalLoyalCustomer[];
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_LOCALLOYAL_CUSTOMERS;
}

export function saveLocalLoyalCustomers(customers: LocalLoyalCustomer[]): void {
  try {
    localStorage.setItem(LOCALLOYAL_STORAGE_KEY, JSON.stringify(customers));
  } catch {
    // Ignore storage write errors
  }
}

export function getUnlockedReward(points: number): LoyaltyRewardTier | null {
  for (const tier of LOYALTY_REWARD_TIERS) {
    if (points >= tier.threshold) {
      return tier;
    }
  }
  return null;
}

export function buildLoyaltyWhatsAppUrl(
  customer: LocalLoyalCustomer,
  reward: LoyaltyRewardTier,
  lang: 'en' | 'hi'
): string {
  const digits = customer.phone.replace(/\D/g, '');
  const fullPhone = digits.length === 10 ? `91${digits}` : digits;
  const template = lang === 'hi' ? reward.whatsappMsgHi : reward.whatsappMsgEn;
  const text = template.replace('{name}', customer.name);
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`;
}
