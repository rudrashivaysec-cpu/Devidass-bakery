export type MenuCategoryId = 'cafe' | 'bakery' | 'savory';

export interface MenuItem {
  id: string;
  name: string;
  categoryId: MenuCategoryId;
  categoryLabel: string;
  description: string;
  note: string;
}

export interface MenuCategory {
  id: MenuCategoryId;
  title: string;
  subtitle: string;
  hoursNote: string;
}

export const STORE_INFO = {
  brandShort: 'Devidass',
  brandFull: 'Devidass Confectionary & Bakers',
  rating: '4.1',
  reviewCount: 31,
  priceRange: '₹01 – ₹200',
  phoneDisplay: '099176 19695',
  phoneHref: 'tel:09917619695',
  whatsappNumber: '919917619695',
  addressLine1: 'Patel Nagar, Near Nirankari Bhawan',
  addressLine2: 'Kashipur, Uttarakhand 244713',
  hoursDays: 'Monday to Sunday',
  hoursTime: '8:30 AM – 10:00 PM',
  mapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Devidass+Confectionary+%26+Bakers%2C+Patel+Nagar%2C+Near+Nirankari+Bhawan%2C+Kashipur%2C+Uttarakhand+244713',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=Devidass%20Confectionary%20%26%20Bakers%2C%20Patel%20Nagar%2C%20Near%20Nirankari%20Bhawan%2C%20Kashipur%2C%20Uttarakhand%20244713&t=&z=17&ie=UTF8&iwloc=&output=embed',
} as const;

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'cafe',
    title: 'Cafe & Beverages',
    subtitle: 'Freshly brewed cups and chilled counter refreshers.',
    hoursNote: 'Served all day',
  },
  {
    id: 'bakery',
    title: 'Bakery & Sweets',
    subtitle: '100% eggless celebration cakes, slices, and layered pastries.',
    hoursNote: 'Baked fresh daily',
  },
  {
    id: 'savory',
    title: 'Savory & Quick Bites',
    subtitle: 'Hot-off-the-grill snacks, stone-baked pizzas, and steamed momos.',
    hoursNote: 'Made to order',
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'coffee',
    name: 'Coffee',
    categoryId: 'cafe',
    categoryLabel: 'Cafe & Beverages',
    description: 'Rich aromatic house brew served hot or lightly frothed.',
    note: 'Freshly brewed',
  },
  {
    id: 'hot-beverages',
    name: 'Hot Beverages',
    categoryId: 'cafe',
    categoryLabel: 'Cafe & Beverages',
    description: 'Comforting spiced tea, hot cocoa, and evening warmers.',
    note: 'Served steaming',
  },
  {
    id: 'soft-drinks',
    name: 'Soft Drinks',
    categoryId: 'cafe',
    categoryLabel: 'Cafe & Beverages',
    description: 'Chilled bottled sodas and cold refreshment pairings.',
    note: 'Chilled',
  },
  {
    id: 'cakes-eggless',
    name: 'Cakes (Eggless)',
    categoryId: 'bakery',
    categoryLabel: 'Bakery & Sweets',
    description: 'Soft sponge celebration cakes with whipped cream and custom finishes.',
    note: '100% Eggless',
  },
  {
    id: 'cheese-slices',
    name: 'Cheese Slices',
    categoryId: 'bakery',
    categoryLabel: 'Bakery & Sweets',
    description: 'Velvety baked cream cheese slices with a golden biscuit base.',
    note: 'House favorite',
  },
  {
    id: 'pastries',
    name: 'Pastries',
    categoryId: 'bakery',
    categoryLabel: 'Bakery & Sweets',
    description: 'Chocolate truffle, butterscotch, pineapple, and black forest slices.',
    note: '100% Eggless',
  },
  {
    id: 'burgers-sandwiches',
    name: 'Burgers & Sandwiches',
    categoryId: 'savory',
    categoryLabel: 'Savory & Quick Bites',
    description: 'Crisp toasted buns and club sandwiches stacked with savory fillings.',
    note: 'Grilled fresh',
  },
  {
    id: 'pizza-pasta',
    name: 'Pizza & Pasta',
    categoryId: 'savory',
    categoryLabel: 'Savory & Quick Bites',
    description: 'Melted mozzarella pizzas and creamy herb-tossed pasta bowls.',
    note: 'Hot from oven',
  },
  {
    id: 'momos',
    name: 'Momos',
    categoryId: 'savory',
    categoryLabel: 'Savory & Quick Bites',
    description: 'Delicate steamed dumplings paired with house-made red chilli chutney.',
    note: 'Evening special',
  },
];

export interface ComboOffer {
  id: string;
  name: string;
  audience: string;
  includes: string[];
  highlight: string;
}

export const POPULAR_COMBOS: ComboOffer[] = [
  {
    id: 'combo-evening',
    name: 'Evening Cafe & Momos Combo',
    audience: 'Great for 2',
    includes: ['2x Coffee or Hot Beverages', '1x Steamed Momos Plate', '1x Grilled Sandwich'],
    highlight: 'Best-selling 5 PM meetup order',
  },
  {
    id: 'combo-family',
    name: 'Family Pizza & Bake Box',
    audience: 'Serves 3–4',
    includes: ['1x Pizza & Pasta Combo', '2x Pastries (Eggless)', '2x Chilled Soft Drinks'],
    highlight: 'Complete weekend treat under ₹200/person',
  },
  {
    id: 'combo-birthday',
    name: 'Birthday Celebration Pack',
    audience: 'Party Ready',
    includes: ['1x Eggless Celebration Cake', '2x Cheese Slices', 'Candles & Knife Included'],
    highlight: 'Ready for same-day pickup in Kashipur',
  },
];

export const FRESH_SCHEDULE = [
  {
    time: '8:30 AM',
    title: 'Morning Bake & Brews',
    detail: 'Freshly frosted eggless pastries, cheese slices, and hot house coffee.',
  },
  {
    time: '1:00 PM',
    title: 'Hot Grill & Oven Counter',
    detail: 'Toasted burgers, club sandwiches, melted mozzarella pizzas, and pasta.',
  },
  {
    time: '5:00 PM',
    title: 'Evening Crowd Favorites',
    detail: 'Steaming hot momos with chilli chutney and freshly brewed evening beverages.',
  },
] as const;

export const CAKE_BUILDER_OPTIONS = {
  occasions: ['Birthday', 'Anniversary', 'Kids Theme', 'Family Gathering'],
  weights: ['500g', '1 kg', '2 kg'],
  flavors: [
    'Chocolate Truffle',
    'Butterscotch Crunch',
    'Black Forest',
    'Pineapple Cream',
    'Fresh Fruit',
  ],
} as const;

