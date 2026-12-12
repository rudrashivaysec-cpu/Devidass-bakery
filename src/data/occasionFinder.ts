import { STORE_INFO } from './menu';

export type OccasionType = 'Birthday' | 'Anniversary' | 'Kids Party' | 'Surprise Gift';
export type DietaryType = 'Eggless' | 'Sugar-Free' | 'Classic';
export type WeightChoice = '0.5' | '1';

export interface OccasionProduct {
  id: string;
  name: string;
  nameHi: string;
  occasion: OccasionType;
  dietary: DietaryType;
  priceHalfKg: number;
  readyToday: boolean;
  stockLeft: number;
  prepNote: string;
  prepNoteHi: string;
}

export interface OccasionFinderSettings {
  slotsLeft: number;
  cutoffTime: string;
  whatsappNumber: string;
}

export interface OccasionFinderState {
  settings: OccasionFinderSettings;
  products: OccasionProduct[];
}

export const OCCASION_OPTIONS: OccasionType[] = [
  'Birthday',
  'Anniversary',
  'Kids Party',
  'Surprise Gift',
];

export const DIETARY_OPTIONS: DietaryType[] = ['Eggless', 'Sugar-Free', 'Classic'];

export const OCCASION_FINDER_STORAGE_KEY = 'devidass_occasion_finder_v1';

export const DEFAULT_OCCASION_FINDER_STATE: OccasionFinderState = {
  settings: {
    slotsLeft: 4,
    cutoffTime: '6:00 PM',
    whatsappNumber: STORE_INFO.whatsappNumber,
  },
  products: [
    {
      id: 'occ-cake-1',
      name: 'Belgian Chocolate Truffle Cake',
      nameHi: 'बेल्जियन चॉकलेट ट्रफल केक',
      occasion: 'Birthday',
      dietary: 'Eggless',
      priceHalfKg: 350,
      readyToday: true,
      stockLeft: 4,
      prepNote: 'Fresh morning batch · Ganache glazed',
      prepNoteHi: 'सुबह का ताज़ा बैच · चॉकलेट गनाश फिनिश',
    },
    {
      id: 'occ-cake-2',
      name: 'Red Velvet Cream Cheese Heart Cake',
      nameHi: 'रेड वेलवेट क्रीम चीज़ हार्ट केक',
      occasion: 'Anniversary',
      dietary: 'Eggless',
      priceHalfKg: 450,
      readyToday: true,
      stockLeft: 2,
      prepNote: 'Includes gold anniversary topper',
      prepNoteHi: 'गोल्ड एनिवर्सरी टॉपर शामिल',
    },
    {
      id: 'occ-cake-3',
      name: 'Rainbow Sprinkle Funfetti Cake',
      nameHi: 'रेनबो स्प्रिंकल फनफेटी केक',
      occasion: 'Kids Party',
      dietary: 'Eggless',
      priceHalfKg: 380,
      readyToday: true,
      stockLeft: 3,
      prepNote: 'Vanilla bean sponge & white choc curls',
      prepNoteHi: 'वनीला स्पंज और व्हाइट चॉकलेट कर्ल्स',
    },
    {
      id: 'occ-cake-4',
      name: 'Assorted Brownie & Jar Gift Hamper',
      nameHi: 'असॉर्टेड ब्राउनी व जार गिफ्ट हैम्पर',
      occasion: 'Surprise Gift',
      dietary: 'Eggless',
      priceHalfKg: 320,
      readyToday: true,
      stockLeft: 5,
      prepNote: 'Ribbon-wrapped box of 4 fresh treats',
      prepNoteHi: 'रिबन पैक 4 ताज़ा बेकरी ट्रीट्स का बॉक्स',
    },
    {
      id: 'occ-cake-5',
      name: 'Dark Cocoa Almond Sugar-Free Cake',
      nameHi: 'डार्क कोको आलमंड शुगर-फ्री केक',
      occasion: 'Birthday',
      dietary: 'Sugar-Free',
      priceHalfKg: 520,
      readyToday: true,
      stockLeft: 2,
      prepNote: 'Roasted almonds · Zero refined sugar',
      prepNoteHi: 'रोस्टेड बादाम · बिना रिफाइंड शुगर के',
    },
    {
      id: 'occ-cake-6',
      name: 'Classic Butterscotch Crunch Celebration Cake',
      nameHi: 'क्लासिक बटरस्कॉच क्रंच सेलिब्रेशन केक',
      occasion: 'Surprise Gift',
      dietary: 'Classic',
      priceHalfKg: 340,
      readyToday: false,
      stockLeft: 0,
      prepNote: 'Caramel praline crunch · 24h pre-order',
      prepNoteHi: 'कैरामेल प्रालीन क्रंच · 24 घंटे एडवांस बुकिंग',
    },
    {
      id: 'occ-cake-7',
      name: 'Sugar-Free Berry & Vanilla Celebration Cake',
      nameHi: 'शुगर-फ्री बेरी और वनीला केक',
      occasion: 'Anniversary',
      dietary: 'Sugar-Free',
      priceHalfKg: 490,
      readyToday: true,
      stockLeft: 1,
      prepNote: 'Light whipped cream & fresh berry compote',
      prepNoteHi: 'हल्की क्रीम और ताज़ा बेरी कम्पोत',
    },
    {
      id: 'occ-cake-8',
      name: 'Choco-Chip Dino Theme Bento & Cupcakes',
      nameHi: 'चोको-चिप डिनो थीम बेंटो व कपकेक',
      occasion: 'Kids Party',
      dietary: 'Classic',
      priceHalfKg: 420,
      readyToday: false,
      stockLeft: 0,
      prepNote: 'Custom fondant topper · Next-day slot',
      prepNoteHi: 'कस्टम थीम टॉपर · अगले दिन की डिलीवरी',
    },
  ],
};

export function getPriceForWeight(baseHalfKgPrice: number, weight: WeightChoice): number {
  if (weight === '1') {
    return Math.round((baseHalfKgPrice * 1.85) / 10) * 10;
  }
  return baseHalfKgPrice;
}

export function loadOccasionFinderState(): OccasionFinderState {
  try {
    const raw = localStorage.getItem(OCCASION_FINDER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<OccasionFinderState>;
      if (parsed && parsed.settings && Array.isArray(parsed.products)) {
        return {
          settings: {
            slotsLeft:
              typeof parsed.settings.slotsLeft === 'number'
                ? parsed.settings.slotsLeft
                : DEFAULT_OCCASION_FINDER_STATE.settings.slotsLeft,
            cutoffTime:
              parsed.settings.cutoffTime || DEFAULT_OCCASION_FINDER_STATE.settings.cutoffTime,
            whatsappNumber:
              parsed.settings.whatsappNumber || STORE_INFO.whatsappNumber,
          },
          products: parsed.products,
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_OCCASION_FINDER_STATE;
}

export function saveOccasionFinderState(state: OccasionFinderState): void {
  try {
    localStorage.setItem(OCCASION_FINDER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors
  }
}
