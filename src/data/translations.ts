import { MenuCategoryId } from './menu';

export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';

export interface LocalizedContent {
  announcement: {
    text: string;
    cta: string;
    dismissLabel: string;
  };
  nav: {
    home: string;
    menu: string;
    occasions: string;
    services: string;
    visit: string;
    orderBag: string;
  };
  controls: {
    languageLabel: string;
    themeLabel: string;
    lightMode: string;
    darkMode: string;
    customerPanel: string;
    adminPanel: string;
  };
  hero: {
    ratingText: string;
    locationTag: string;
    headlinePrefix: string;
    headlineAccent: string;
    headlineSuffix: string;
    description: string;
    exploreMenu: string;
    callPrefix: string;
    showcaseTags: string;
    openHoursPrefix: string;
    factHoursLabel: string;
    factHoursValue: string;
    factKitchenLabel: string;
    factKitchenValue: string;
    factOrderLabel: string;
    factOrderValue: string;
  };
  menu: {
    kicker: string;
    heading: string;
    subheading: string;
    searchPlaceholder: string;
    allCategories: string;
    add: string;
    counterRange: string;
    noMatchTitle: string;
    noMatchBody: string;
    resetFilters: string;
    combosKicker: string;
    combosHeading: string;
    combosSubheading: string;
    sameDayPickup: string;
    addCombo: string;
    categories: Record<
      MenuCategoryId,
      { title: string; subtitle: string; hoursNote: string }
    >;
    items: Record<
      string,
      { name: string; description: string; note: string }
    >;
    combos: Record<
      string,
      { name: string; audience: string; highlight: string; includes: string[] }
    >;
  };
  specialties: {
    kicker: string;
    heading: string;
    descriptionPrefix: string;
    descriptionMiddle: string;
    schedule: { time: string; title: string; detail: string }[];
    cakeKicker: string;
    cakeHeading: string;
    cakeSubtitle: string;
    occasionLabel: string;
    weightLabel: string;
    flavorLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    addCakeBtn: string;
    whatsappCakeBtn: string;
    occasions: string[];
    flavors: string[];
  };
  visit: {
    kicker: string;
    heading: string;
    addressLabel: string;
    addressLine1: string;
    addressLine2: string;
    hoursLabel: string;
    hoursDays: string;
    phoneLabel: string;
    callBtn: string;
    whatsappBtn: string;
    directionsBtn: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyBody: string;
    browseMenu: string;
    selectedItems: string;
    clearAll: string;
    noteLabel: string;
    notePlaceholder: string;
    priceRangeLabel: string;
    confirmWhatsapp: string;
    copyOrder: string;
    copiedOrder: string;
    addedToast: string;
    clearedToast: string;
  };
  footer: {
    rights: string;
    locationLink: string;
    adminLink: string;
  };
  partyPilot: {
    kicker: string;
    heading: string;
    subtitle: string;
    customerCardTitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    occasionLabel: string;
    cakeCardTitle: string;
    wantCakeLabel: string;
    flavorLabel: string;
    weightLabel: string;
    shapeLabel: string;
    cakeMsgLabel: string;
    cakeMsgPlaceholder: string;
    photoLabel: string;
    photoHint: string;
    removePhoto: string;
    cakeNotesLabel: string;
    cakeNotesPlaceholder: string;
    bouquetCardTitle: string;
    wantBouquetLabel: string;
    bouquetTypeLabel: string;
    bouquetColorLabel: string;
    bouquetMsgLabel: string;
    bouquetMsgPlaceholder: string;
    partyCardTitle: string;
    partyHint: string;
    deliveryCardTitle: string;
    fulfillmentLabel: string;
    dateLabel: string;
    timeSlotLabel: string;
    advanceLabel: string;
    addressLabel: string;
    addressOptionalLabel: string;
    addressPlaceholder: string;
    extraNotesLabel: string;
    extraNotesPlaceholder: string;
    estimateLabel: string;
    estimateDisclaimer: string;
    submitBtn: string;
    addToBagBtn: string;
    confirmedTitle: string;
    orderIdLabel: string;
    confirmedSubtitle: string;
    sendWhatsAppBtn: string;
    dismissBtn: string;
    errRequired: string;
    errDeliveryAddress: string;
    errNoItem: string;
    errPhone: string;
    errDate: string;
    errPhotoType: string;
    errPhotoSize: string;
    storageTrimmedNotice: string;
    storageFullNotice: string;
    shopNotesTitle: string;
    shopNotesList: string[];
  };
  admin: {
    btnLabel: string;
    loginTitle: string;
    pinLabel: string;
    pinPlaceholder: string;
    demoPinNote: string;
    loginBtn: string;
    wrongPin: string;
    backToStore: string;
    dashboardTitle: string;
    panelSubtitle: string;
    saasSwitcherHeading: string;
    partypilotTag: string;
    partypilotTitle: string;
    partypilotDesc: string;
    occasionAdminTitle: string;
    occasionAdminDesc: string;
    logoutBtn: string;
    statTotal: string;
    statNew: string;
    statValue: string;
    statDisclaimer: string;
    ordersTitle: string;
    searchPlaceholder: string;
    allStatus: string;
    noOrders: string;
    estimateText: string;
    advanceText: string;
    balanceText: string;
    statusField: string;
    finalAmountField: string;
    whatsappBtn: string;
    printKotBtn: string;
    viewPhotoBtn: string;
    deleteBtn: string;
    confirmDeleteBtn: string;
    cancelBtn: string;
    settingsTitle: string;
    waLabel: string;
    newPinLabel: string;
    newPinPlaceholder: string;
    saveSettingsBtn: string;
    exportBtn: string;
    importBtn: string;
    resetBtn: string;
    confirmResetBtn: string;
    waHint: string;
    settingsSaved: string;
    invalidPinError: string;
    backupRestored: string;
    invalidBackup: string;
    demoResetDone: string;
    kotTitle: string;
    printNowBtn: string;
    closeBtn: string;
  };
  bakebot: {
    btnLabel: string;
    brandTitle: string;
    brandSub: string;
    backToStore: string;
    navDashboard: string;
    navOrders: string;
    navMenu: string;
    pageTitle: string;
    pageSubtitle: string;
    kpiRevenue: string;
    kpiOrders: string;
    kpiPayments: string;
    historyTitle: string;
    colCustomer: string;
    colItems: string;
    colAmount: string;
    colStatus: string;
    emptyHistory: string;
    trySimulatorHint: string;
    clearOrders: string;
    confirmClearOrders: string;
    cancel: string;
    searchOrdersPlaceholder: string;
    allStatuses: string;
    menuManagerTitle: string;
    menuManagerSubtitle: string;
    resetMenuDefaults: string;
    colId: string;
    colItemName: string;
    colPrice: string;
    colAvailability: string;
    availableLabel: string;
    outOfStockLabel: string;
    simTitle: string;
    simOnline: string;
    simTyping: string;
    simResetChat: string;
    simInputPlaceholder: string;
    simWelcome: string;
    simMenuHeader: string;
    simMenuFooter: string;
    simPromptStart: string;
    simEmptyCart: string;
    simAddedSuffix: string;
    simOutOfStock: string;
    simInvalidChoice: string;
    simAskName: string;
    simAskPhone: string;
    simInvalidPhone: string;
    simAskAddress: string;
    simSummaryTitle: string;
    simTotalLabel: string;
    simDeliverTo: string;
    simConfirmPrompt: string;
    simOrderCancelled: string;
    simPaymentIntro: string;
    simPayNowBtn: string;
    simPaidBadge: string;
    simReceiptTitle: string;
    simReceiptBody: string;
  };
  freshtrack: {
    kicker: string;
    heading: string;
    subtitle: string;
    syncBanner: string;
    openBakeBotBtn: string;
    resetBatchBtn: string;
    kpiPrepared: string;
    kpiSold: string;
    kpiAtRiskValue: string;
    kpiAdjustments: string;
    allCategories: string;
    catBakery: string;
    catBreads: string;
    catSavory: string;
    catBeverages: string;
    colItem: string;
    colPrepared: string;
    colSold: string;
    colRemaining: string;
    colStatus: string;
    colTomorrowPlan: string;
    colActions: string;
    statusLow: string;
    statusOptimal: string;
    statusSurplus: string;
    recordSaleBtn: string;
    addPrepBtn: string;
    reasonLow: string;
    reasonOptimal: string;
    reasonSurplus: string;
    shelfLifeLabel: string;
    hoursSuffix: string;
    sellThroughSuffix: string;
    wasteRiskPrefix: string;
    bakeLabel: string;
    pcsUnit: string;
    avg7dLabel: string;
  };
  localloyal: {
    kicker: string;
    heading: string;
    subtitle: string;
    highlightsLine: string;
    kpiMembers: string;
    kpiRepeatRate: string;
    kpiNfcShare: string;
    kpiReadyRewards: string;
    checkinTitle: string;
    checkinSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    billLabel: string;
    visitModeLabel: string;
    paymentMethodLabel: string;
    submitCheckinBtn: string;
    ptsHint: string;
    errNamePhone: string;
    errBill: string;
    checkinSuccess: string;
    ledgerTitle: string;
    searchPlaceholder: string;
    resetDemoBtn: string;
    colCustomer: string;
    colVisitPayment: string;
    colPointsVisits: string;
    colReward: string;
    colWhatsapp: string;
    visitsLabel: string;
    ptsLabel: string;
    lifetimeLabel: string;
    nextGoalPrefix: string;
    sendOfferBtn: string;
    offerSentLabel: string;
    noRewardYet: string;
    emptyList: string;
  };
  quickroute: {
    kicker: string;
    heading: string;
    subtitle: string;
    highlightsLine: string;
    resetQueueBtn: string;
    kpiQueue: string;
    kpiRiders: string;
    kpiAvgEta: string;
    kpiPickupsReady: string;
    posTitle: string;
    posSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    itemsLabel: string;
    itemsPlaceholder: string;
    amountLabel: string;
    fulfillmentLabel: string;
    zoneLabel: string;
    createTicketBtn: string;
    errNamePhone: string;
    errItems: string;
    ticketCreatedToast: string;
    riderRosterTitle: string;
    stopsUnit: string;
    boardTitle: string;
    filterAll: string;
    filterDelivery: string;
    filterPickup: string;
    colOrder: string;
    colRouteRider: string;
    colStatus: string;
    colAlerts: string;
    unassignedLabel: string;
    autoAssignBtn: string;
    sendTrackingBtn: string;
    sendPickupSmsBtn: string;
    alertSentLabel: string;
    emptyQueue: string;
    minsUnit: string;
  };
  occasionFinder: {
    kicker: string;
    heading: string;
    subtitle: string;
    tabCustomer: string;
    tabOwner: string;
    slotOpenTitle: string;
    slotLeftSingle: string;
    slotLeftPlural: string;
    slotCutoffPrefix: string;
    slotCutoffSuffix: string;
    slotFullTitle: string;
    slotFullSub: string;
    step1Label: string;
    step2Label: string;
    step3Title: string;
    step3Subtitle: string;
    allLabel: string;
    occasions: Record<'Birthday' | 'Anniversary' | 'Kids Party' | 'Surprise Gift', string>;
    dietaries: Record<'Eggless' | 'Sugar-Free' | 'Classic', string>;
    showingPrefix: string;
    treatSingle: string;
    treatPlural: string;
    readyDispatchNote: string;
    resetFilters: string;
    readyTodayBadge: string;
    leftLabel: string;
    nextDayBadge: string;
    selectSizeLabel: string;
    halfKgLabel: string;
    oneKgLabel: string;
    orderWhatsappBtn: string;
    addToBagBtn: string;
    emptyTitle: string;
    emptyBody: string;
    emptyResetBtn: string;
    ownerHeading: string;
    ownerSubtitle: string;
    resetDemoBtn: string;
    section1Title: string;
    slotsLeftLabel: string;
    slotsHelp: string;
    cutoffLabel: string;
    cutoffHelp: string;
    waLabel: string;
    waHelp: string;
    section2Title: string;
    itemNameLabel: string;
    itemNamePlaceholder: string;
    occasionLabel: string;
    dietaryLabel: string;
    priceLabel: string;
    stockLabel: string;
    addBtn: string;
    section3Title: string;
    section3Sub: string;
    liveCountPrefix: string;
    liveCountMiddle: string;
    liveCountSuffix: string;
    colItem: string;
    colTags: string;
    colPrice: string;
    colReadyToday: string;
    colStockLeft: string;
    colAction: string;
    removeBtn: string;
    modalKicker: string;
    modalTitle: string;
    yourNameLabel: string;
    yourNamePlaceholder: string;
    slotLabel: string;
    slotsList: string[];
    cakeMsgLabel: string;
    cakeMsgOptional: string;
    cakeMsgPlaceholder: string;
    slipPreviewLabel: string;
    copySlipBtn: string;
    copiedSlipToast: string;
    sendWhatsappBtn: string;
    cancelBtn: string;
    advanceOrderLabel: string;
  };
  saasSuite: {
    kicker: string;
    heading: string;
    subtitle: string;
    bakebotTag: string;
    bakebotTitle: string;
    bakebotDesc: string;
    bakebotMetricSuffix: string;
    freshtrackTag: string;
    freshtrackTitle: string;
    freshtrackDesc: string;
    freshtrackMetricSuffix: string;
    occasionTag: string;
    occasionTitle: string;
    occasionDesc: string;
    occasionMetricSuffix: string;
    localloyalTag: string;
    localloyalTitle: string;
    localloyalDesc: string;
    localloyalMetricSuffix: string;
    quickrouteTag: string;
    quickrouteTitle: string;
    quickrouteDesc: string;
    quickrouteMetricSuffix: string;
  };
  customerHub: {
    kicker: string;
    heading: string;
    subtitle: string;
    tabOrderBot: string;
    tabFreshCounter: string;
    tabLoyalty: string;
    tabTracker: string;
    botPanelTitle: string;
    botPanelDesc: string;
    botMyOrdersTitle: string;
    botMyOrdersEmpty: string;
    botQuickTapHint: string;
    botTrackThisBtn: string;
    freshTitle: string;
    freshSubtitle: string;
    freshAvailableLabel: string;
    freshLowLabel: string;
    freshSoldOutLabel: string;
    freshShelfNote: string;
    freshAddBagBtn: string;
    loyaltyLookupTitle: string;
    loyaltyLookupDesc: string;
    loyaltyPhonePlaceholder: string;
    loyaltyCheckBtn: string;
    loyaltySampleLabel: string;
    loyaltyNotFound: string;
    loyaltyPointsLabel: string;
    loyaltyVisitsLabel: string;
    loyaltyUnlockedLabel: string;
    loyaltyNextTierLabel: string;
    loyaltyClaimWaBtn: string;
    loyaltyJoinTitle: string;
    loyaltyJoinDesc: string;
    loyaltyJoinBtn: string;
    loyaltyJoinedToast: string;
    trackerTitle: string;
    trackerDesc: string;
    trackerPlaceholder: string;
    trackerBtn: string;
    trackerSampleLabel: string;
    trackerNotFound: string;
    trackerZoneLabel: string;
    trackerEtaLabel: string;
    trackerRiderLabel: string;
    trackerPickupReadyNote: string;
    trackerAskWaBtn: string;
    requestTitle: string;
    requestDesc: string;
    requestBtn: string;
    requestSuccessPrefix: string;
  };
}

export const TRANSLATIONS: Record<Language, LocalizedContent> = {
  en: {
    announcement: {
      text: '100% Pure Veg & Eggless Kitchen · Same-Day Birthday Cakes & Party Orders in Patel Nagar, Kashipur',
      cta: 'Book a Custom Cake',
      dismissLabel: 'Dismiss announcement',
    },
    nav: {
      home: 'Home',
      menu: 'Menu',
      occasions: 'Order',
      services: 'Booking',
      visit: 'Visit Us',
      orderBag: 'Order Bag',
    },
    controls: {
      languageLabel: 'Language',
      themeLabel: 'Theme',
      lightMode: 'Light',
      darkMode: 'Dark',
      customerPanel: 'Customer Panel',
      adminPanel: 'Admin Panel',
    },
    hero: {
      ratingText: '4.1 Rating (31 Reviews)',
      locationTag: 'Patel Nagar, Kashipur',
      headlinePrefix: 'Freshly Baked',
      headlineAccent: 'Happiness',
      headlineSuffix: 'for Every Table',
      description:
        "Devidass Confectionary & Bakers is Kashipur's neighborhood counter for 100% eggless celebration cakes, layered pastries, cafe brews, and hot savory snacks prepared fresh every day.",
      exploreMenu: 'Explore Menu',
      callPrefix: 'Call',
      showcaseTags: 'Eggless Cakes · Cafe Brews · Hot Savories',
      openHoursPrefix: 'Open',
      factHoursLabel: 'Daily Hours',
      factHoursValue: 'Monday to Sunday · 8:30 AM – 10:00 PM',
      factKitchenLabel: 'Kitchen Standard',
      factKitchenValue: '100% Eggless Bakery & Fresh Snacks',
      factOrderLabel: 'Neighborhood Pickup & Orders',
      factOrderValue: 'Instant WhatsApp Confirmation',
    },
    menu: {
      kicker: 'Counter Selection · ₹01 – ₹200',
      heading: 'Our Freshly Prepared Menu',
      subheading:
        'Explore our 3D counter cards, select items for your bag, and confirm directly on WhatsApp.',
      searchPlaceholder: 'Search cakes, coffee, momos...',
      allCategories: 'All Categories',
      add: 'Add',
      counterRange: 'Counter range ₹01 – ₹200',
      noMatchTitle: 'No menu items matched',
      noMatchBody: 'Try searching for cakes, pastries, coffee, pizza, or momos.',
      resetFilters: 'Reset Filters',
      combosKicker: 'Quick Group Orders',
      combosHeading: 'Popular Combos & Party Boxes',
      combosSubheading: 'Ready-to-share bundles you can add in one click.',
      sameDayPickup: 'Same-day counter pickup',
      addCombo: 'Add Combo',
      categories: {
        cafe: {
          title: 'Cafe & Beverages',
          subtitle: 'Freshly brewed cups and chilled counter refreshers.',
          hoursNote: 'Served all day',
        },
        bakery: {
          title: 'Bakery & Sweets',
          subtitle: '100% eggless celebration cakes, slices, and layered pastries.',
          hoursNote: 'Baked fresh daily',
        },
        savory: {
          title: 'Savory & Quick Bites',
          subtitle: 'Hot-off-the-grill snacks, stone-baked pizzas, and steamed momos.',
          hoursNote: 'Made to order',
        },
      },
      items: {
        coffee: {
          name: 'Coffee',
          description: 'Rich aromatic house brew served hot or lightly frothed.',
          note: 'Freshly brewed',
        },
        'hot-beverages': {
          name: 'Hot Beverages',
          description: 'Comforting spiced tea, hot cocoa, and evening warmers.',
          note: 'Served steaming',
        },
        'soft-drinks': {
          name: 'Soft Drinks',
          description: 'Chilled bottled sodas and cold refreshment pairings.',
          note: 'Chilled',
        },
        'cakes-eggless': {
          name: 'Cakes (Eggless)',
          description: 'Soft sponge celebration cakes with whipped cream and custom finishes.',
          note: '100% Eggless',
        },
        'cheese-slices': {
          name: 'Cheese Slices',
          description: 'Velvety baked cream cheese slices with a golden biscuit base.',
          note: 'House favorite',
        },
        pastries: {
          name: 'Pastries',
          description: 'Chocolate truffle, butterscotch, pineapple, and black forest slices.',
          note: '100% Eggless',
        },
        'burgers-sandwiches': {
          name: 'Burgers & Sandwiches',
          description: 'Crisp toasted buns and club sandwiches stacked with savory fillings.',
          note: 'Grilled fresh',
        },
        'pizza-pasta': {
          name: 'Pizza & Pasta',
          description: 'Melted mozzarella pizzas and creamy herb-tossed pasta bowls.',
          note: 'Hot from oven',
        },
        momos: {
          name: 'Momos',
          description: 'Delicate steamed dumplings paired with house-made red chilli chutney.',
          note: 'Evening special',
        },
      },
      combos: {
        'combo-evening': {
          name: 'Evening Cafe & Momos Combo',
          audience: 'Great for 2',
          highlight: 'Best-selling 5 PM meetup order',
          includes: [
            '2x Coffee or Hot Beverages',
            '1x Steamed Momos Plate',
            '1x Grilled Sandwich',
          ],
        },
        'combo-family': {
          name: 'Family Pizza & Bake Box',
          audience: 'Serves 3–4',
          highlight: 'Complete weekend treat under ₹200/person',
          includes: [
            '1x Pizza & Pasta Combo',
            '2x Pastries (Eggless)',
            '2x Chilled Soft Drinks',
          ],
        },
        'combo-birthday': {
          name: 'Birthday Celebration Pack',
          audience: 'Party Ready',
          highlight: 'Ready for same-day pickup in Kashipur',
          includes: [
            '1x Eggless Celebration Cake',
            '2x Cheese Slices',
            'Candles & Knife Included',
          ],
        },
      },
    },
    specialties: {
      kicker: 'Why Kashipur Chooses Devidass',
      heading: 'Fresh Out of the Oven All Day',
      descriptionPrefix: 'Rated 4.1 across 31 local reviews, our Patel Nagar counter serves 100% eggless bakes and made-to-order snacks between',
      descriptionMiddle: '.',
      schedule: [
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
      ],
      cakeKicker: 'Same-Day & Advance Bookings',
      cakeHeading: 'Book a Custom Eggless Cake',
      cakeSubtitle:
        'Pick your occasion, weight, and flavor below to add directly to your order bag or confirm pickup time on WhatsApp.',
      occasionLabel: 'Occasion',
      weightLabel: 'Cake Weight',
      flavorLabel: 'Signature Flavor (100% Eggless)',
      messageLabel: 'Name / Message on Cake (Optional)',
      messagePlaceholder: 'e.g. Happy Birthday Aarav',
      addCakeBtn: 'Add Custom Cake to Bag',
      whatsappCakeBtn: 'Inquire on WhatsApp',
      occasions: ['Birthday', 'Anniversary', 'Kids Theme', 'Family Gathering'],
      flavors: [
        'Chocolate Truffle',
        'Butterscotch Crunch',
        'Black Forest',
        'Pineapple Cream',
        'Fresh Fruit',
      ],
    },
    visit: {
      kicker: 'Kashipur Storefront',
      heading: 'Visit Us Today',
      addressLabel: 'Address',
      addressLine1: 'Patel Nagar, Near Nirankari Bhawan',
      addressLine2: 'Kashipur, Uttarakhand 244713',
      hoursLabel: 'Opening Hours',
      hoursDays: 'Monday to Sunday',
      phoneLabel: 'Phone',
      callBtn: 'Call Counter',
      whatsappBtn: 'Message on WhatsApp',
      directionsBtn: 'Directions',
    },
    cart: {
      title: 'Your Order Bag',
      emptyTitle: 'Your order bag is empty',
      emptyBody:
        'Add eggless cakes, pastries, coffee, or savory bites from our menu to send your order on WhatsApp.',
      browseMenu: 'Browse Menu',
      selectedItems: 'Selected Items',
      clearAll: 'Clear All',
      noteLabel: 'Cake Message or Pickup Note (Optional)',
      notePlaceholder: 'e.g. 1 kg chocolate cake, pickup at 6:30 PM',
      priceRangeLabel: 'Store price range',
      confirmWhatsapp: 'Confirm on WhatsApp',
      copyOrder: 'Copy Order Text',
      copiedOrder: 'Order Text Copied',
      addedToast: 'added to your bag',
      clearedToast: 'Order bag cleared',
    },
    footer: {
      rights: 'Devidass Confectionary & Bakers. Kashipur, Uttarakhand.',
      locationLink: 'Location',
      adminLink: 'Admin',
    },
    partyPilot: {
      kicker: 'Cake & Celebration Booking',
      heading: 'Custom Cakes, Bouquets & Party Bookings',
      subtitle:
        'Design your celebration cake with a reference photo, add a fresh bouquet or party decorations, and schedule delivery or pickup in Kashipur.',
      customerCardTitle: 'Customer Details',
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'Customer full name',
      phoneLabel: 'Mobile Number *',
      phonePlaceholder: '10-digit mobile number',
      occasionLabel: 'Celebration Occasion',
      cakeCardTitle: 'Cake Customizer (100% Eggless)',
      wantCakeLabel: 'Include a custom cake in this order',
      flavorLabel: 'Flavour',
      weightLabel: 'Weight',
      shapeLabel: 'Shape',
      cakeMsgLabel: 'Message on Cake',
      cakeMsgPlaceholder: 'Happy Birthday...',
      photoLabel: 'Reference Photo (Optional — auto-compressed, max 6 MB)',
      photoHint: 'Upload a sample cake photo if you have a design in mind.',
      removePhoto: 'Remove photo',
      cakeNotesLabel: 'Cake Design & Instructions',
      cakeNotesPlaceholder: 'Share colors, theme, tiers, or special requests',
      bouquetCardTitle: 'Bouquet Builder',
      wantBouquetLabel: 'Include a flower or chocolate bouquet',
      bouquetTypeLabel: 'Bouquet Type',
      bouquetColorLabel: 'Color Theme',
      bouquetMsgLabel: 'Greeting Card Message',
      bouquetMsgPlaceholder: 'Write a short card message',
      partyCardTitle: 'Party Products & Decorations',
      partyHint: 'Select items and quantities needed. Final prices are confirmed at the shop.',
      deliveryCardTitle: 'Delivery / Pickup Schedule',
      fulfillmentLabel: 'Fulfillment Method',
      dateLabel: 'Delivery / Pickup Date *',
      timeSlotLabel: 'Time Slot',
      advanceLabel: 'Advance Paid (₹)',
      addressLabel: 'Full Address *',
      addressOptionalLabel: 'Address / Note (Optional)',
      addressPlaceholder: 'Locality, road, landmark, Kashipur',
      extraNotesLabel: 'Additional Notes',
      extraNotesPlaceholder: 'Any extra instructions for our team',
      estimateLabel: 'Estimated Base Total (₹350/kg cake base)',
      estimateDisclaimer:
        'Initial base estimate only. Custom design, bouquet, and party items are finalized by the store.',
      submitBtn: 'Save Booking & Send on WhatsApp',
      addToBagBtn: 'Also Add Summary to Bag',
      confirmedTitle: 'Your PartyPilot Order Is Saved',
      orderIdLabel: 'Order ID',
      confirmedSubtitle:
        'Our counter will confirm the final price and design details with you shortly.',
      sendWhatsAppBtn: 'Send Order on WhatsApp',
      dismissBtn: 'Done',
      errRequired: 'Please enter customer name and mobile number.',
      errDeliveryAddress: 'Please enter the full address for Home Delivery.',
      errNoItem: 'Please select at least a cake, bouquet, or one party item.',
      errPhone: 'Please enter a valid 8 to 15 digit mobile number.',
      errDate: 'Please select a delivery or pickup date.',
      errPhotoType: 'Please select an image file only.',
      errPhotoSize: 'Please choose an image smaller than 6 MB.',
      storageTrimmedNotice:
        'Storage was nearly full, so older order photos were cleared. Export a JSON backup from Admin.',
      storageFullNotice:
        'Browser storage is full. Please delete older orders or reset after taking a JSON backup.',
      shopNotesTitle: 'Custom Booking Guidelines',
      shopNotesList: [
        'Cakes · Bouquets · Party Decorations under one roof',
        'Open daily 8:30 AM – 10:00 PM including Sundays',
        'Book custom theme cakes at least 1 day in advance',
        'Confirm free delivery within 5 km in Kashipur with the counter',
      ],
    },
    admin: {
      btnLabel: 'Admin Panel',
      loginTitle: 'Owner Admin Panel Login',
      pinLabel: 'Admin PIN',
      pinPlaceholder: 'Enter 4–8 digit PIN',
      demoPinNote: 'Default PIN: 1234',
      loginBtn: 'Unlock Admin Panel',
      wrongPin: 'Incorrect PIN. Please try again.',
      backToStore: 'Customer Panel',
      dashboardTitle: 'Owner Admin Panel',
      panelSubtitle: 'Unified owner workspace for PartyPilot custom bookings & all 5 bakery SaaS models.',
      saasSwitcherHeading: 'Operations Modules · PartyPilot + All 5 SaaS Models',
      partypilotTag: 'Custom Studio',
      partypilotTitle: 'PartyPilot Orders',
      partypilotDesc: 'Custom cakes, bouquets, KOT & PIN settings',
      occasionAdminTitle: 'Occasion Stock',
      occasionAdminDesc: 'Daily ready cakes, slots & WhatsApp stock',
      logoutBtn: 'Lock & Logout',
      statTotal: 'Total Orders',
      statNew: 'New Orders',
      statValue: 'Order Value*',
      statDisclaimer: '*Based on initial cake estimate or admin-confirmed final amount.',
      ordersTitle: 'Manage Bookings',
      searchPlaceholder: 'Search by name, phone, or Order ID',
      allStatus: 'All Statuses',
      noOrders: 'No bookings match your filter yet.',
      estimateText: 'Estimate',
      advanceText: 'Advance',
      balanceText: 'Balance',
      statusField: 'Order Status',
      finalAmountField: 'Final Amount (₹)',
      whatsappBtn: 'WhatsApp',
      printKotBtn: 'Print KOT',
      viewPhotoBtn: 'Cake Photo',
      deleteBtn: 'Delete',
      confirmDeleteBtn: 'Confirm Delete',
      cancelBtn: 'Cancel',
      settingsTitle: 'Store & Backup Settings',
      waLabel: 'Store WhatsApp Number (with country code)',
      newPinLabel: 'Change Admin PIN',
      newPinPlaceholder: 'New 4–8 digit PIN',
      saveSettingsBtn: 'Save Settings',
      exportBtn: 'JSON Backup',
      importBtn: 'Restore Backup',
      resetBtn: 'Reset Data',
      confirmResetBtn: 'Confirm Reset',
      waHint: 'Digits only with country code, e.g. 919917619695.',
      settingsSaved: 'Settings saved.',
      invalidPinError: 'PIN must be 4 to 8 digits.',
      backupRestored: 'Backup restored successfully.',
      invalidBackup: 'Invalid JSON backup file.',
      demoResetDone: 'Orders and settings reset. Default PIN is 1234.',
      kotTitle: 'Kitchen Order Ticket (KOT)',
      printNowBtn: 'Print KOT',
      closeBtn: 'Close',
    },
    bakebot: {
      btnLabel: 'BakeBot',
      brandTitle: 'BakeBot',
      brandSub: 'Devidass Bakers',
      backToStore: 'Back to Store',
      navDashboard: 'Dashboard',
      navOrders: 'Live Orders',
      navMenu: 'Menu Manager',
      pageTitle: 'BakeBot Order Automation Console',
      pageSubtitle: 'Live WhatsApp bot order capture, automated payment confirmation, and counter menu control.',
      kpiRevenue: 'Total Revenue',
      kpiOrders: 'Orders Handled by Bot',
      kpiPayments: 'Payments Auto-Collected',
      historyTitle: 'Live Order History',
      colCustomer: 'Customer Details',
      colItems: 'Items',
      colAmount: 'Amount',
      colStatus: 'Status',
      emptyHistory: 'Waiting for the first order...',
      trySimulatorHint: 'Send "Hi" in the WhatsApp simulator to place a live test order.',
      clearOrders: 'Clear History',
      confirmClearOrders: 'Confirm Clear',
      cancel: 'Cancel',
      searchOrdersPlaceholder: 'Search customer, phone, or ID...',
      allStatuses: 'All Statuses',
      menuManagerTitle: 'Counter Menu Manager',
      menuManagerSubtitle: 'Edit item prices or toggle availability. Changes sync live with the WhatsApp ordering bot.',
      resetMenuDefaults: 'Reset Defaults',
      colId: '#',
      colItemName: 'Menu Item',
      colPrice: 'Price (₹)',
      colAvailability: 'Availability',
      availableLabel: 'Available',
      outOfStockLabel: 'Out of Stock',
      simTitle: 'Devidass Bakers',
      simOnline: 'Online · Auto-Order Bot',
      simTyping: 'Typing...',
      simResetChat: 'Reset Chat',
      simInputPlaceholder: 'Type Hi, item number, or Done...',
      simWelcome: "Welcome to Devidass Confectionary & Bakers! Send 'Hi' or 'Menu' to start ordering.",
      simMenuHeader: 'Devidass Confectionary & Bakers Menu',
      simMenuFooter: "Reply with item number (e.g. '4' or '15') to add to cart, or type 'Done' when finished.",
      simPromptStart: "Please send 'Hi' or 'Menu' to begin a new order.",
      simEmptyCart: 'Your cart is empty! Send an item number (1–16) first.',
      simAddedSuffix: 'added to your order.',
      simOutOfStock: 'Sorry, that item is currently marked Out of Stock in Menu Manager.',
      simInvalidChoice: "Invalid selection. Enter a valid item number (1–16) or type 'Done'.",
      simAskName: 'Great! What is your Full Name?',
      simAskPhone: 'Please share your Mobile Number (8–15 digits):',
      simInvalidPhone: 'Please enter a valid 8 to 15 digit mobile number.',
      simAskAddress: 'Enter your Delivery Address in Kashipur (or type "Counter Pickup"):',
      simSummaryTitle: 'Order Summary',
      simTotalLabel: 'Total',
      simDeliverTo: 'Deliver to',
      simConfirmPrompt: "Reply 'YES' to generate your payment link, or 'Cancel' to start over.",
      simOrderCancelled: "Order cancelled. Send 'Hi' or 'Menu' anytime to start fresh.",
      simPaymentIntro: 'Tap below to pay and confirm your order instantly:',
      simPayNowBtn: 'Pay Now',
      simPaidBadge: 'Payment Confirmed',
      simReceiptTitle: 'Order Confirmed!',
      simReceiptBody: 'Thank you for ordering with Devidass Bakers. Your order is now in Live Order History.',
    },
    freshtrack: {
      kicker: 'FreshTrack · Smart Inventory & Waste Reducer',
      heading: 'Zero-Waste Daily Prep & Smart Batch Planner',
      subtitle:
        'Every BakeBot or counter order automatically deducts shelf stock. FreshTrack analyzes daily 8:30 AM – 10:00 PM velocity to recommend exact tomorrow batches.',
      syncBanner: 'Live Auto-Deduction Active · Paid BakeBot orders automatically update shelf quantities below.',
      openBakeBotBtn: 'Open BakeBot Console',
      resetBatchBtn: 'Reset Daily Batch',
      kpiPrepared: 'Today Prepared',
      kpiSold: 'Sold (8:30 AM – 10 PM)',
      kpiAtRiskValue: 'Unsold Perishable Risk',
      kpiAdjustments: 'Batch Adjustments Needed',
      allCategories: 'All Stock',
      catBakery: 'Cakes & Pastries',
      catBreads: 'Buns & Breads',
      catSavory: 'Momos & Savory',
      catBeverages: 'Soft Drinks & Cafe',
      colItem: 'Fresh Stock Category',
      colPrepared: 'Prepared',
      colSold: 'Sold',
      colRemaining: 'Left',
      colStatus: 'Shelf Status',
      colTomorrowPlan: "Tomorrow's Smart Batch",
      colActions: 'Quick Log',
      statusLow: 'High Demand',
      statusOptimal: 'Optimal Pace',
      statusSurplus: 'Waste Risk',
      recordSaleBtn: '-1 Sold',
      addPrepBtn: '+5 Prep',
      reasonLow: 'Sells out early — increase tomorrow prep',
      reasonOptimal: 'Balanced 8:30 AM – 10 PM velocity',
      reasonSurplus: 'Trim batch to curb end-of-day waste',
      shelfLifeLabel: 'Shelf life',
      hoursSuffix: 'hrs',
      sellThroughSuffix: 'sold',
      wasteRiskPrefix: 'Waste risk',
      bakeLabel: 'Bake',
      pcsUnit: 'pcs',
      avg7dLabel: '7-day avg',
    },
    localloyal: {
      kicker: 'LocalLoyal · Hyperlocal CRM & Loyalty App',
      heading: 'Turn First-Time Visitors Into Kashipur Regulars',
      subtitle:
        'Reward customers on every In-store Shopping or Quick Visit when they use Free Street Parking and pay by Debit Card or NFC Mobile Payments — then auto-trigger WhatsApp reward offers.',
      highlightsLine:
        'In-store shopping · Free street parking · Debit card & NFC mobile payments · Planning: quick visit',
      kpiMembers: 'Active Loyalty Members',
      kpiRepeatRate: 'Repeat Visitors (2+ Visits)',
      kpiNfcShare: 'NFC & Debit Payments',
      kpiReadyRewards: 'Rewards Ready to Send',
      checkinTitle: 'Record In-Store Check-In & Add Points',
      checkinSubtitle: 'Existing phone numbers automatically stack onto their existing card (1 pt per ₹10 spent).',
      nameLabel: 'Customer Name *',
      namePlaceholder: 'e.g. Aarav Sharma',
      phoneLabel: 'Mobile Number *',
      phonePlaceholder: '10-digit WhatsApp number',
      billLabel: 'Bill Amount (₹) *',
      visitModeLabel: 'Store Visit Type',
      paymentMethodLabel: 'Payment Method',
      submitCheckinBtn: 'Add Points & Check Rewards',
      ptsHint: 'Milestones: 100 pts Free Coffee · 250 pts Free Pastry · 500 pts ₹150 Off Cake',
      errNamePhone: 'Enter customer name and valid 8–15 digit phone number.',
      errBill: 'Enter a valid bill amount of at least ₹10.',
      checkinSuccess: 'Points added to customer card.',
      ledgerTitle: 'Customer Retention & Reward Ledger',
      searchPlaceholder: 'Search customer or phone...',
      resetDemoBtn: 'Reset CRM Sample',
      colCustomer: 'Customer',
      colVisitPayment: 'Last Visit & Payment',
      colPointsVisits: 'Loyalty Balance',
      colReward: 'Unlocked Reward',
      colWhatsapp: 'WhatsApp Offer',
      visitsLabel: 'visits',
      ptsLabel: 'pts',
      lifetimeLabel: 'lifetime',
      nextGoalPrefix: 'pts to Free Coffee',
      sendOfferBtn: 'Send WhatsApp Offer',
      offerSentLabel: 'Offer Dispatched',
      noRewardYet: 'Earning toward 100 pts',
      emptyList: 'No loyalty customers match your search.',
    },
    quickroute: {
      kicker: 'QuickRoute · Mini-POS & Hyperlocal Delivery Dispatcher',
      heading: 'Auto-Assign Riders, Plan Routes & Alert Free-Parking Pickups',
      subtitle:
        'Unify Delivery Available, Takeaway, and In-store Pick-up queues in one mini-POS. Match the nearest Kashipur rider by zone, share live tracking, and trigger "Pickup Ready" SMS alerts for walk-in parking guests.',
      highlightsLine:
        'Delivery available · Takeaway · In-store pick-up · Free street parking Pickup Ready SMS',
      resetQueueBtn: 'Reset Dispatch Demo',
      kpiQueue: 'Active Dispatch Tickets',
      kpiRiders: 'Kashipur Riders Ready',
      kpiAvgEta: 'Avg Route ETA',
      kpiPickupsReady: 'Parking Pickups Ready',
      posTitle: 'Mini-POS Dispatch Entry',
      posSubtitle: 'Log walk-in takeaway, free-parking pickup, or local delivery order.',
      nameLabel: 'Customer Name *',
      namePlaceholder: 'e.g. Karan Mehta',
      phoneLabel: 'Mobile Number *',
      phonePlaceholder: '10-digit mobile number',
      itemsLabel: 'Items Summary *',
      itemsPlaceholder: 'e.g. 1x Eggless Truffle Cake, 2x Coffee',
      amountLabel: 'Bill (₹)',
      fulfillmentLabel: 'Fulfillment Type',
      zoneLabel: 'Kashipur Route / Counter',
      createTicketBtn: 'Add to Dispatch Queue',
      errNamePhone: 'Enter customer name and valid 8–15 digit phone number.',
      errItems: 'Please enter the ordered items summary.',
      ticketCreatedToast: 'Dispatch ticket added',
      riderRosterTitle: 'Active Kashipur Riders',
      stopsUnit: 'stops',
      boardTitle: 'Live Route & Pickup Dispatch Board',
      filterAll: 'All Queues',
      filterDelivery: 'Delivery Only',
      filterPickup: 'Takeaway & Parking Pickup',
      colOrder: 'Ticket & Items',
      colRouteRider: 'Route & Assigned Rider',
      colStatus: 'Dispatch Status',
      colAlerts: 'Tracking / Pickup SMS',
      unassignedLabel: 'No rider assigned yet',
      autoAssignBtn: 'Auto-Assign Nearest',
      sendTrackingBtn: 'Send Live Tracking',
      sendPickupSmsBtn: 'Pickup Ready SMS',
      alertSentLabel: 'Customer Notified',
      emptyQueue: 'No orders match this fulfillment filter.',
      minsUnit: 'mins',
    },
    occasionFinder: {
      kicker: 'Quick Occasion Finder · Same-Day Storefront',
      heading: 'Find Ready-Today Celebration Cakes in Seconds',
      subtitle:
        'Pick your occasion, dietary preference, and same-day dispatch filter — then choose your cake weight and confirm directly on WhatsApp.',
      tabCustomer: 'Customer Finder',
      tabOwner: 'Owner Stock Control',
      slotOpenTitle: 'Same-Day Delivery Open',
      slotLeftSingle: 'Slot Left Today',
      slotLeftPlural: 'Slots Left Today',
      slotCutoffPrefix: 'Order before',
      slotCutoffSuffix: 'for guaranteed today dispatch in Kashipur',
      slotFullTitle: 'Today Delivery Slots Full · Store Pickup Open',
      slotFullSub: 'Next delivery slot opens tomorrow morning at 8:30 AM',
      step1Label: "Step 1: What's the occasion?",
      step2Label: 'Step 2: Dietary preference',
      step3Title: 'Step 3: Ready Today / Same-Day Dispatch Only',
      step3Subtitle: 'Hide out-of-stock or advance-only cakes',
      allLabel: 'All',
      occasions: {
        Birthday: 'Birthday',
        Anniversary: 'Anniversary',
        'Kids Party': 'Kids Party',
        'Surprise Gift': 'Surprise Gift',
      },
      dietaries: {
        Eggless: 'Eggless',
        'Sugar-Free': 'Sugar-Free',
        Classic: 'Classic',
      },
      showingPrefix: 'Showing',
      treatSingle: 'treat',
      treatPlural: 'treats',
      readyDispatchNote: 'ready for today dispatch',
      resetFilters: 'Reset all filters',
      readyTodayBadge: 'Ready Today',
      leftLabel: 'left',
      nextDayBadge: 'Next-Day Pre-Order',
      selectSizeLabel: 'Select Size',
      halfKgLabel: '0.5 kg (4–6 pax)',
      oneKgLabel: '1.0 kg (8–12 pax)',
      orderWhatsappBtn: 'Order via WhatsApp',
      addToBagBtn: 'Add to Bag',
      emptyTitle: 'No treats match this exact filter',
      emptyBody:
        'Try switching off "Ready Today Only" to view next-day pre-order cakes, or clear your occasion and dietary filters.',
      emptyResetBtn: 'Show All Available Items',
      ownerHeading: 'Daily Same-Day Control Panel',
      ownerSubtitle: 'Changes save automatically and update the Customer Finder in real time.',
      resetDemoBtn: 'Reset Demo Stock',
      section1Title: "1. Today's Dispatch & Delivery Slot Capacity",
      slotsLeftLabel: 'Same-Day Delivery Slots Left',
      slotsHelp: "Set to 0 when today's Kashipur riders are fully booked.",
      cutoffLabel: 'Same-Day Order Cutoff Time',
      cutoffHelp: 'Displayed live on the customer status banner.',
      waLabel: 'Order Receiving WhatsApp (with 91)',
      waHelp: 'Express checkout slips open directly to this number.',
      section2Title: '2. Quick Add Same-Day Cake or Gift Box',
      itemNameLabel: 'Item Name *',
      itemNamePlaceholder: 'e.g. Belgian Truffle Bento Cake',
      occasionLabel: 'Occasion *',
      dietaryLabel: 'Dietary Tag *',
      priceLabel: '0.5 kg Price (₹) *',
      stockLabel: 'Stock',
      addBtn: 'Add',
      section3Title: '3. Daily Menu Availability & Stock Counter',
      section3Sub: 'Toggle "Ready Today" ON/OFF each morning and adjust exact same-day stock.',
      liveCountPrefix: '',
      liveCountMiddle: 'of',
      liveCountSuffix: 'items live today',
      colItem: 'Item',
      colTags: 'Occasion & Diet',
      colPrice: '0.5 kg Price',
      colReadyToday: 'Ready Today',
      colStockLeft: 'Stock Left Today',
      colAction: 'Action',
      removeBtn: 'Remove',
      modalKicker: 'Same-Day Express Checkout',
      modalTitle: 'Customize & Order via WhatsApp',
      yourNameLabel: 'Your Name *',
      yourNamePlaceholder: 'e.g. Rohan Sharma',
      slotLabel: 'Preferred Today Slot',
      slotsList: [
        'Express (Within 2 Hours)',
        'Evening (5:00 PM - 7:00 PM)',
        'Dinner Party (7:00 PM - 9:00 PM)',
        'Store Pickup Today (Free Parking)',
      ],
      cakeMsgLabel: 'Message on Cake / Gift Card Note',
      cakeMsgOptional: '(Optional)',
      cakeMsgPlaceholder: 'e.g. Happy Birthday Aarav',
      slipPreviewLabel: 'Live WhatsApp Order Slip Preview',
      copySlipBtn: 'Copy Text',
      copiedSlipToast: 'Order slip copied to clipboard',
      sendWhatsappBtn: 'Send Order on WhatsApp',
      cancelBtn: 'Cancel',
      advanceOrderLabel: 'Advance order',
    },
    saasSuite: {
      kicker: 'All-In-One Bakery SaaS Suite · 5 Operations Modules',
      heading: 'Complete Bakery SaaS Workspace in One Section',
      subtitle:
        'Select any of our 5 integrated bakery SaaS modules below—from WhatsApp order bots and smart waste forecasting to same-day occasion stock, loyalty CRM, and rider dispatch.',
      bakebotTag: 'Model 01',
      bakebotTitle: 'BakeBot',
      bakebotDesc: 'WhatsApp Auto-Order Bot & Menu Control',
      bakebotMetricSuffix: 'orders',
      freshtrackTag: 'Model 02',
      freshtrackTitle: 'FreshTrack',
      freshtrackDesc: 'Smart Inventory & Waste Reducer',
      freshtrackMetricSuffix: 'batches',
      occasionTag: 'Model 03',
      occasionTitle: 'Occasion Finder',
      occasionDesc: 'Same-Day Filter & Daily Stock Widget',
      occasionMetricSuffix: 'live today',
      localloyalTag: 'Model 04',
      localloyalTitle: 'LocalLoyal',
      localloyalDesc: 'Hyperlocal CRM, Free Parking & NFC Points',
      localloyalMetricSuffix: 'members',
      quickrouteTag: 'Model 05',
      quickrouteTitle: 'QuickRoute',
      quickrouteDesc: 'Mini-POS, Riders & Pickup SMS',
      quickrouteMetricSuffix: 'tickets',
    },
    customerHub: {
      kicker: 'Customer Self-Service · Live Synced With Store Counter',
      heading: 'Order via Bot, Check Fresh Stock, Claim Rewards & Track Delivery',
      subtitle:
        'Use all customer services in one place — orders, loyalty points, and delivery tracking sync directly with our Patel Nagar counter.',
      tabOrderBot: 'Order Bot',
      tabFreshCounter: 'Fresh Counter',
      tabLoyalty: 'My Rewards',
      tabTracker: 'Track Order',
      botPanelTitle: 'Automated WhatsApp Order Assistant',
      botPanelDesc: 'Send "Hi" or tap quick actions below to order fresh bakery items synced live with today’s menu.',
      botMyOrdersTitle: 'Your Bot Orders (This Session)',
      botMyOrdersEmpty: 'Complete an order in the chat bot to get your Order ID and live status receipt here.',
      botQuickTapHint: 'Available counter items synced live from Admin Menu Manager.',
      botTrackThisBtn: 'Track Status',
      freshTitle: 'Live Fresh Counter Availability (Patel Nagar)',
      freshSubtitle: 'Check remaining freshly prepared batches on our counter right now and add directly to your Order Bag.',
      freshAvailableLabel: 'Fresh in Stock',
      freshLowLabel: 'Selling Fast',
      freshSoldOutLabel: 'Sold Out Today',
      freshShelfNote: 'Baked fresh · Shelf life',
      freshAddBagBtn: 'Add to Bag',
      loyaltyLookupTitle: 'Check My Points & Free Rewards',
      loyaltyLookupDesc: 'Enter your mobile number to view your reward balance and free coffee/pastry/cake offers.',
      loyaltyPhonePlaceholder: 'Enter 10-digit mobile number',
      loyaltyCheckBtn: 'Check Balance',
      loyaltySampleLabel: 'Quick preview:',
      loyaltyNotFound: 'No loyalty card found for this number yet. Register below in 10 seconds to start earning!',
      loyaltyPointsLabel: 'Available Points',
      loyaltyVisitsLabel: 'Total Visits',
      loyaltyUnlockedLabel: 'Unlocked Reward',
      loyaltyNextTierLabel: 'Points to next reward',
      loyaltyClaimWaBtn: 'Claim Reward on WhatsApp',
      loyaltyJoinTitle: 'Self Check-In / Earn Points on Today’s Visit',
      loyaltyJoinDesc: 'Earn 1 point per ₹10 spent via NFC, Debit Card, or Cash/UPI. Saved directly to store records.',
      loyaltyJoinBtn: 'Save Visit & Claim Points',
      loyaltyJoinedToast: 'Loyalty card updated & synced with store counter',
      trackerTitle: 'Track Live Delivery & Counter Pickup',
      trackerDesc: 'Enter your Order ID (e.g. QR-401 or BB-...) or mobile number to see rider ETA or Free-Parking Pickup status.',
      trackerPlaceholder: 'Order ID (QR-401) or Mobile Number',
      trackerBtn: 'Track Order',
      trackerSampleLabel: 'Try sample ID:',
      trackerNotFound: 'No matching order found. Double-check your Order ID or mobile number.',
      trackerZoneLabel: 'Kashipur Route',
      trackerEtaLabel: 'Est. Arrival',
      trackerRiderLabel: 'Assigned Rider',
      trackerPickupReadyNote: 'Ready at Patel Nagar counter · Free street parking available outside.',
      trackerAskWaBtn: 'Message Counter on WhatsApp',
      requestTitle: 'Request Express Delivery / Parking Pickup',
      requestDesc: 'Need quick local delivery or store pickup? Submit your request directly to our dispatch desk.',
      requestBtn: 'Submit Dispatch Request',
      requestSuccessPrefix: 'Request saved! Your Order ID is',
    },
  },
  hi: {
    announcement: {
      text: '100% शुद्ध शाकाहारी व एगलेस किचन · पटेल नगर, काशीपुर में सेम-डे बर्थडे केक व पार्टी ऑर्डर',
      cta: 'कस्टम केक बुक करें',
      dismissLabel: 'सूचना बंद करें',
    },
    nav: {
      home: 'होम',
      menu: 'मेनू',
      occasions: 'ऑर्डर करें',
      services: 'पार्टी बुकिंग',
      visit: 'पता व समय',
      orderBag: 'ऑर्डर बैग',
    },
    controls: {
      languageLabel: 'भाषा',
      themeLabel: 'थीम',
      lightMode: 'लाइट',
      darkMode: 'डार्क',
      customerPanel: 'कस्टमर पैनल',
      adminPanel: 'एडमिन पैनल',
    },
    hero: {
      ratingText: '4.1 रेटिंग (31 रिव्यू)',
      locationTag: 'पटेल नगर, काशीपुर',
      headlinePrefix: 'हर टेबल के लिए',
      headlineAccent: 'ताज़ा बेक्ड',
      headlineSuffix: 'खुशियाँ',
      description:
        'देविदास कन्फेक्शनरी एंड बेकर्स काशीपुर में 100% एगलेस सेलिब्रेशन केक, पेस्ट्री, कॉफी और गरमा-गरम स्नैक्स के लिए आपका भरोसेमंद ठिकाना है।',
      exploreMenu: 'मेनू देखें',
      callPrefix: 'कॉल करें',
      showcaseTags: 'एगलेस केक · कैफे कॉफी · गरमा-गरम स्नैक्स',
      openHoursPrefix: 'खुला है',
      factHoursLabel: 'दैनिक समय',
      factHoursValue: 'सोमवार से रविवार · सुबह 8:30 – रात 10:00',
      factKitchenLabel: 'किचन क्वालिटी',
      factKitchenValue: '100% एगलेस बेकरी व ताज़ा स्नैक्स',
      factOrderLabel: 'तुरंत पिकअप व ऑर्डर',
      factOrderValue: 'व्हाट्सएप पर तुरंत कन्फर्मेशन',
    },
    menu: {
      kicker: 'काउंटर मेनू · ₹01 – ₹200',
      heading: 'हमारा ताज़ा तैयार मेनू',
      subheading:
        'हमारी 3D काउंटर कार्ड्स देखें, बैग में आइटम जोड़ें और सीधे व्हाट्सएप पर ऑर्डर कन्फर्म करें।',
      searchPlaceholder: 'केक, कॉफी, मोमोज़ खोजें...',
      allCategories: 'सभी श्रेणियाँ',
      add: 'जोड़ें',
      counterRange: 'काउंटर रेंज ₹01 – ₹200',
      noMatchTitle: 'कोई आइटम नहीं मिला',
      noMatchBody: 'कृपया केक, पेस्ट्री, कॉफी, पिज़्ज़ा या मोमोज़ खोजकर देखें।',
      resetFilters: 'फ़िल्टर रीसेट करें',
      combosKicker: 'ग्रुप व पार्टी ऑर्डर',
      combosHeading: 'पॉपुलर कॉम्बो और पार्टी बॉक्स',
      combosSubheading: 'एक क्लिक में पूरे ग्रुप के लिए कॉम्बो बैग में जोड़ें।',
      sameDayPickup: 'सेम-डे काउंटर पिकअप',
      addCombo: 'कॉम्बो जोड़ें',
      categories: {
        cafe: {
          title: 'कैफे और पेय',
          subtitle: 'ताज़ा बनी कॉफी, हॉट ड्रिंक्स और ठंडे पेय पदार्थ।',
          hoursNote: 'पूरे दिन उपलब्ध',
        },
        bakery: {
          title: 'बेकरी और मिठाई',
          subtitle: '100% एगलेस सेलिब्रेशन केक, चीज़ स्लाइस और सॉफ्ट पेस्ट्री।',
          hoursNote: 'रोज़ ताज़ा बेक्ड',
        },
        savory: {
          title: 'स्नैक्स और क्विक बाइट्स',
          subtitle: 'ग्रिल्ड बर्गर, सैंडविच, ओवन पिज़्ज़ा, पास्ता और गरम मोमोज़।',
          hoursNote: 'ऑर्डर पर ताज़ा',
        },
      },
      items: {
        coffee: {
          name: 'कॉफी (Coffee)',
          description: 'ताज़ा खुशबूदार हाउस कॉफी, गरम और झागदार स्वाद के साथ।',
          note: 'ताज़ा बनी',
        },
        'hot-beverages': {
          name: 'हॉट बेवरेजेस (Hot Beverages)',
          description: 'मसाला चाय, हॉट कोको और शाम के गरमा-गरम पेय।',
          note: 'गरमा-गरम',
        },
        'soft-drinks': {
          name: 'सॉफ्ट ड्रिंक्स (Soft Drinks)',
          description: 'चिल्ड कोल्ड ड्रिंक्स और रिफ्रेशिंग पेयरिंग।',
          note: 'ठंडा',
        },
        'cakes-eggless': {
          name: 'एगलेस केक (Cakes - Eggless)',
          description: 'व्हिप्ड क्रीम और कस्टम डिज़ाइन वाले 100% एगलेस सेलिब्रेशन केक।',
          note: '100% एगलेस',
        },
        'cheese-slices': {
          name: 'चीज़ स्लाइस (Cheese Slices)',
          description: 'गोल्डन बिस्कुट बेस के साथ क्रीमी बेक्ड चीज़ स्लाइस।',
          note: 'हाउस फेवरेट',
        },
        pastries: {
          name: 'पेस्ट्री (Pastries)',
          description: 'चॉकलेट ट्रफल, बटरस्कॉच, पाइनएप्पल और ब्लैक फॉरेस्ट पेस्ट्री।',
          note: '100% एगलेस',
        },
        'burgers-sandwiches': {
          name: 'बर्गर और सैंडविच',
          description: 'क्रिस्पी टोस्टेड बर्गर और स्वादिष्ट ग्रिल्ड क्लब सैंडविच।',
          note: 'ताज़ा ग्रिल्ड',
        },
        'pizza-pasta': {
          name: 'पिज़्ज़ा और पास्ता',
          description: 'मोज़रेला चीज़ से भरपूर पिज़्ज़ा और क्रीमी हर्ब पास्ता।',
          note: 'ओवन से ताज़ा',
        },
        momos: {
          name: 'मोमोज़ (Momos)',
          description: 'तीखी लाल चटनी के साथ गरमा-गरम स्टीम्ड मोमोज़।',
          note: 'शाम की खास पसंद',
        },
      },
      combos: {
        'combo-evening': {
          name: 'इवनिंग कैफे व मोमोज़ कॉम्बो',
          audience: '2 लोगों के लिए',
          highlight: 'शाम 5 बजे का सबसे पसंदीदा कॉम्बो',
          includes: [
            '2x कॉफी या हॉट बेवरेज',
            '1x स्टीम्ड मोमोज़ प्लेट',
            '1x ग्रिल्ड सैंडविच',
          ],
        },
        'combo-family': {
          name: 'फैमिली पिज़्ज़ा और बेक बॉक्स',
          audience: '3–4 लोगों के लिए',
          highlight: '₹200 प्रति व्यक्ति से कम में पूरा ट्रीट',
          includes: [
            '1x पिज़्ज़ा और पास्ता कॉम्बो',
            '2x एगलेस पेस्ट्री',
            '2x चिल्ड सॉफ्ट ड्रिंक्स',
          ],
        },
        'combo-birthday': {
          name: 'बर्थडे सेलिब्रेशन पैक',
          audience: 'पार्टी रेडी',
          highlight: 'काशीपुर में सेम-डे पिकअप के लिए तैयार',
          includes: [
            '1x एगलेस सेलिब्रेशन केक',
            '2x चीज़ स्लाइस',
            'मोमबत्ती व नाइफ साथ में',
          ],
        },
      },
    },
    specialties: {
      kicker: 'काशीपुर की पहली पसंद',
      heading: 'पूरे दिन ओवन से ताज़ा',
      descriptionPrefix: '31 स्थानीय रिव्यू में 4.1 रेटिंग के साथ, पटेल नगर काउंटर पर 100% एगलेस बेकरी व ताज़ा स्नैक्स मिलते हैं केवल',
      descriptionMiddle: ' की रेंज में।',
      schedule: [
        {
          time: 'सुबह 8:30',
          title: 'मॉर्निंग बेक और कॉफी',
          detail: 'ताज़ा एगलेस पेस्ट्री, चीज़ स्लाइस और गरम हाउस कॉफी।',
        },
        {
          time: 'दोपहर 1:00',
          title: 'हॉट ग्रिल और ओवन काउंटर',
          detail: 'टोस्टेड बर्गर, क्लब सैंडविच, मोज़रेला पिज़्ज़ा और पास्ता।',
        },
        {
          time: 'शाम 5:00',
          title: 'शाम के पसंदीदा स्नैक्स',
          detail: 'तीखी चटनी के साथ गरम मोमोज़ और ताज़ा कॉफी/चाय।',
        },
      ],
      cakeKicker: 'सेम-डे और एडवांस बुकिंग',
      cakeHeading: 'कस्टम एगलेस केक बुक करें',
      cakeSubtitle:
        'अपना अवसर, वज़न और फ्लेवर चुनें — सीधे ऑर्डर बैग में जोड़ें या व्हाट्सएप पर पिकअप कन्फर्म करें।',
      occasionLabel: 'अवसर चुनें',
      weightLabel: 'केक का वज़न',
      flavorLabel: 'पसंदीदा फ्लेवर (100% एगलेस)',
      messageLabel: 'केक पर नाम या संदेश (वैकल्पिक)',
      messagePlaceholder: 'जैसे: Happy Birthday Aarav',
      addCakeBtn: 'बैग में कस्टम केक जोड़ें',
      whatsappCakeBtn: 'व्हाट्सएप पर पूछें',
      occasions: ['जन्मदिन', 'सालगिरह', 'किड्स थीम', 'फैमिली पार्टी'],
      flavors: [
        'चॉकलेट ट्रफल',
        'बटरस्कॉच क्रंच',
        'ब्लैक फॉरेस्ट',
        'पाइनएप्पल क्रीम',
        'फ्रेश फ्रूट',
      ],
    },
    visit: {
      kicker: 'काशीपुर स्टोर',
      heading: 'आज ही पधारें',
      addressLabel: 'पता',
      addressLine1: 'पटेल नगर, निरंकारी भवन के पास',
      addressLine2: 'काशीपुर, उत्तराखंड 244713',
      hoursLabel: 'खुलने का समय',
      hoursDays: 'सोमवार से रविवार',
      phoneLabel: 'फ़ोन नंबर',
      callBtn: 'कॉल करें',
      whatsappBtn: 'व्हाट्सएप मैसेज',
      directionsBtn: 'रास्ता देखें',
    },
    cart: {
      title: 'आपका ऑर्डर बैग',
      emptyTitle: 'आपका ऑर्डर बैग खाली है',
      emptyBody:
        'व्हाट्सएप पर ऑर्डर भेजने के लिए मेनू से एगलेस केक, पेस्ट्री, कॉफी या स्नैक्स जोड़ें।',
      browseMenu: 'मेनू देखें',
      selectedItems: 'चुने हुए आइटम',
      clearAll: 'सभी हटाएँ',
      noteLabel: 'केक संदेश या पिकअप समय (वैकल्पिक)',
      notePlaceholder: 'जैसे: 1 किलो चॉकलेट केक, शाम 6:30 बजे पिकअप',
      priceRangeLabel: 'स्टोर प्राइस रेंज',
      confirmWhatsapp: 'व्हाट्सएप पर कन्फर्म करें',
      copyOrder: 'ऑर्डर टेक्स्ट कॉपी करें',
      copiedOrder: 'ऑर्डर कॉपी हो गया',
      addedToast: 'बैग में जोड़ा गया',
      clearedToast: 'ऑर्डर बैग खाली किया गया',
    },
    footer: {
      rights: 'देविदास कन्फेक्शनरी एंड बेकर्स, काशीपुर (उत्तराखंड)।',
      locationLink: 'लोकेशन',
      adminLink: 'एडमिन',
    },
    partyPilot: {
      kicker: 'केक व पार्टी बुकिंग',
      heading: 'कस्टम केक, बुके और पार्टी बुकिंग',
      subtitle:
        'फोटो अपलोड के साथ कस्टम केक डिज़ाइन करें, बुके या पार्टी डेकोरेशन चुनें और काशीपुर में डिलीवरी या पिकअप बुक करें।',
      customerCardTitle: 'ग्राहक की जानकारी',
      fullNameLabel: 'पूरा नाम *',
      fullNamePlaceholder: 'ग्राहक का नाम',
      phoneLabel: 'मोबाइल नंबर *',
      phonePlaceholder: '10 अंकों का मोबाइल नंबर',
      occasionLabel: 'ऑर्डर का अवसर',
      cakeCardTitle: 'केक कस्टमाइज़र (100% एगलेस)',
      wantCakeLabel: 'इस ऑर्डर में कस्टम केक शामिल करें',
      flavorLabel: 'फ्लेवर',
      weightLabel: 'वज़न',
      shapeLabel: 'आकार (Shape)',
      cakeMsgLabel: 'केक पर संदेश',
      cakeMsgPlaceholder: 'Happy Birthday...',
      photoLabel: 'रेफरेंस फोटो (वैकल्पिक — ऑटो-कम्प्रेस्ड, अधिकतम 6 MB)',
      photoHint: 'अगर आपके पास कोई सैंपल फोटो है तो यहाँ अपलोड करें।',
      removePhoto: 'फोटो हटाएँ',
      cakeNotesLabel: 'केक डिज़ाइन व निर्देश',
      cakeNotesPlaceholder: 'रंग, थीम, नाम या खास डिज़ाइन बताएं',
      bouquetCardTitle: 'बुके बिल्डर',
      wantBouquetLabel: 'बुके भी शामिल करें',
      bouquetTypeLabel: 'बुके का प्रकार',
      bouquetColorLabel: 'रंग चुनें',
      bouquetMsgLabel: 'ग्रीटिंग कार्ड संदेश',
      bouquetMsgPlaceholder: 'अपना संदेश लिखें',
      partyCardTitle: 'पार्टी प्रोडक्ट्स व सजावट',
      partyHint: 'जो सामान चाहिए उसकी मात्रा चुनें। अंतिम कीमत दुकान पर कन्फर्म होगी।',
      deliveryCardTitle: 'डिलीवरी / पिकअप समय',
      fulfillmentLabel: 'ऑर्डर लेने का तरीका',
      dateLabel: 'डिलीवरी / पिकअप तारीख *',
      timeSlotLabel: 'समय स्लॉट',
      advanceLabel: 'एडवांस राशि (₹)',
      addressLabel: 'पूरा पता *',
      addressOptionalLabel: 'पता / नोट (वैकल्पिक)',
      addressPlaceholder: 'मोहल्ला, रोड, लैंडमार्क, काशीपुर',
      extraNotesLabel: 'अतिरिक्त निर्देश',
      extraNotesPlaceholder: 'कोई अन्य जानकारी लिखें',
      estimateLabel: 'अनुमानित आधार राशि (₹350/kg केक)',
      estimateDisclaimer:
        'यह केवल शुरुआती अनुमान है। कस्टम डिज़ाइन, बुके और पार्टी सामान की अंतिम कीमत दुकान द्वारा कन्फर्म की जाएगी।',
      submitBtn: 'ऑर्डर सेव करें और व्हाट्सएप भेजें',
      addToBagBtn: 'ऑर्डर बैग में भी जोड़ें',
      confirmedTitle: 'आपका ऑर्डर सेव हो गया है',
      orderIdLabel: 'ऑर्डर आईडी',
      confirmedSubtitle: 'दुकान से ऑर्डर कन्फर्म करके अंतिम कीमत बताई जाएगी।',
      sendWhatsAppBtn: 'व्हाट्सएप पर ऑर्डर भेजें',
      dismissBtn: 'ठीक है',
      errRequired: 'कृपया नाम और मोबाइल नंबर भरें।',
      errDeliveryAddress: 'Home Delivery के लिए पूरा पता भरें।',
      errNoItem: 'कृपया कम-से-कम केक, बुके या कोई पार्टी आइटम चुनें।',
      errPhone: 'कृपया 8 से 15 अंकों का सही मोबाइल नंबर डालें।',
      errDate: 'कृपया डिलीवरी या पिकअप तारीख चुनें।',
      errPhotoType: 'कृपया केवल फोटो फ़ाइल चुनें।',
      errPhotoSize: 'कृपया 6 MB से छोटी फोटो चुनें।',
      storageTrimmedNotice:
        'Storage space कम होने के कारण पुराने ऑर्डर्स की फोटो हटा दी गई है। कृपया JSON Backup लें।',
      storageFullNotice:
        'Browser storage full है! कृपया पुराने ऑर्डर Delete करें या JSON Backup लेकर Reset करें।',
      shopNotesTitle: 'कस्टम बुकिंग जानकारी',
      shopNotesList: [
        'केक · बुके · पार्टी डेकोरेशन एक ही जगह उपलब्ध',
        'रोज़ाना सुबह 8:30 से रात 10:00 तक (रविवार भी खुला)',
        'कस्टम थीम केक के लिए कम-से-कम 1 दिन पहले ऑर्डर करें',
        'काशीपुर में 5 km तक डिलीवरी जानकारी दुकान से कन्फर्म करें',
      ],
    },
    admin: {
      btnLabel: 'एडमिन पैनल',
      loginTitle: 'ओनर एडमिन पैनल लॉगिन',
      pinLabel: 'एडमिन PIN',
      pinPlaceholder: '4–8 अंकों का PIN डालें',
      demoPinNote: 'डिफ़ॉल्ट PIN: 1234',
      loginBtn: 'एडमिन पैनल खोलें',
      wrongPin: 'गलत PIN, कृपया दोबारा प्रयास करें।',
      backToStore: 'कस्टमर पैनल',
      dashboardTitle: 'ओनर एडमिन पैनल',
      panelSubtitle: 'PartyPilot कस्टम बुकिंग व सभी 5 बेकरी SaaS मॉडल का एकीकृत ओनर पैनल।',
      saasSwitcherHeading: 'ऑपरेशंस मॉड्यूल · PartyPilot + सभी 5 SaaS मॉडल',
      partypilotTag: 'कस्टम स्टूडियो',
      partypilotTitle: 'PartyPilot ऑर्डर',
      partypilotDesc: 'कस्टम केक, बुके, KOT व PIN सेटिंग्स',
      occasionAdminTitle: 'Occasion स्टॉक',
      occasionAdminDesc: 'डेली रेडी केक, स्लॉट व व्हाट्सएप स्टॉक',
      logoutBtn: 'लॉगआउट',
      statTotal: 'कुल ऑर्डर',
      statNew: 'नए ऑर्डर',
      statValue: 'अनुमानित वैल्यू*',
      statDisclaimer: '*केवल अनुमानित राशि या एडमिन द्वारा भरी गई अंतिम राशि।',
      ordersTitle: 'ऑर्डर प्रबंधन',
      searchPlaceholder: 'नाम / फ़ोन / Order ID खोजें',
      allStatus: 'सभी स्टेटस',
      noOrders: 'अभी कोई ऑर्डर नहीं मिला।',
      estimateText: 'अनुमान',
      advanceText: 'एडवांस',
      balanceText: 'बाकी',
      statusField: 'ऑर्डर स्टेटस',
      finalAmountField: 'अंतिम राशि (₹)',
      whatsappBtn: 'व्हाट्सएप',
      printKotBtn: 'KOT प्रिंट',
      viewPhotoBtn: 'केक फोटो',
      deleteBtn: 'हटाएँ',
      confirmDeleteBtn: 'पक्का हटाएँ',
      cancelBtn: 'रद्द करें',
      settingsTitle: 'स्टोर व बैकअप सेटिंग्स',
      waLabel: 'दुकान का WhatsApp नंबर (country code सहित)',
      newPinLabel: 'नया एडमिन PIN',
      newPinPlaceholder: '4–8 अंकों का नया PIN',
      saveSettingsBtn: 'सेटिंग्स सेव करें',
      exportBtn: 'JSON बैकअप',
      importBtn: 'बैकअप रीस्टोर',
      resetBtn: 'डेटा रीसेट',
      confirmResetBtn: 'पक्का रीसेट करें',
      waHint: 'केवल अंकों में लिखें, जैसे 919917619695।',
      settingsSaved: 'सेटिंग्स सेव हो गईं।',
      invalidPinError: 'PIN 4 से 8 अंकों का होना चाहिए।',
      backupRestored: 'बैकअप रीस्टोर हो गया।',
      invalidBackup: 'गलत बैकअप फ़ाइल।',
      demoResetDone: 'ऑर्डर व सेटिंग्स रीसेट हो गए। डिफ़ॉल्ट PIN 1234 है।',
      kotTitle: 'किचन ऑर्डर टिकट (KOT)',
      printNowBtn: 'प्रिंट करें',
      closeBtn: 'बंद करें',
    },
    bakebot: {
      btnLabel: 'BakeBot',
      brandTitle: 'BakeBot',
      brandSub: 'देविदास बेकर्स',
      backToStore: 'स्टोर पर लौटें',
      navDashboard: 'डैशबोर्ड',
      navOrders: 'लाइव ऑर्डर',
      navMenu: 'मेनू मैनेजर',
      pageTitle: 'BakeBot ऑटोमेशन डैशबोर्ड',
      pageSubtitle: 'लाइव व्हाट्सएप बॉट ऑर्डर कैप्चर, तुरंत पेमेंट कन्फर्मेशन और मेनू कंट्रोल।',
      kpiRevenue: 'कुल कमाई (Revenue)',
      kpiOrders: 'बॉट द्वारा संभाले ऑर्डर',
      kpiPayments: 'ऑटो-कलेक्टेड पेमेंट',
      historyTitle: 'लाइव ऑर्डर हिस्ट्री',
      colCustomer: 'ग्राहक विवरण',
      colItems: 'आइटम्स',
      colAmount: 'राशि',
      colStatus: 'स्टेटस',
      emptyHistory: 'पहले ऑर्डर का इंतज़ार है...',
      trySimulatorHint: 'लाइव ऑर्डर टेस्ट करने के लिए दाईं ओर सिमुलेटर में "Hi" भेजें।',
      clearOrders: 'हिस्ट्री साफ़ करें',
      confirmClearOrders: 'पक्का साफ़ करें',
      cancel: 'रद्द करें',
      searchOrdersPlaceholder: 'नाम, फ़ोन या ऑर्डर ID खोजें...',
      allStatuses: 'सभी स्टेटस',
      menuManagerTitle: 'काउंटर मेनू मैनेजर',
      menuManagerSubtitle: 'किसी भी आइटम की कीमत बदलें या स्टॉक ऑन/ऑफ करें — बदलाव सीधे बॉट में दिखेंगे।',
      resetMenuDefaults: 'डिफ़ॉल्ट रीसेट करें',
      colId: '#',
      colItemName: 'मेनू आइटम',
      colPrice: 'कीमत (₹)',
      colAvailability: 'उपलब्धता',
      availableLabel: 'उपलब्ध',
      outOfStockLabel: 'स्टॉक समाप्त',
      simTitle: 'देविदास बेकर्स',
      simOnline: 'ऑनलाइन · ऑटो-ऑर्डर बॉट',
      simTyping: 'लिख रहा है...',
      simResetChat: 'चैट रीसेट',
      simInputPlaceholder: 'Hi, आइटम नंबर, या Done लिखें...',
      simWelcome: "देविदास कन्फेक्शनरी एंड बेकर्स में स्वागत है! ऑर्डर शुरू करने के लिए 'Hi' या 'Menu' भेजें।",
      simMenuHeader: 'देविदास बेकर्स मेनू',
      simMenuFooter: "आइटम जोड़ने के लिए नंबर भेजें (जैसे '4' या '15'), या पूरा होने पर 'Done' लिखें।",
      simPromptStart: "नया ऑर्डर शुरू करने के लिए 'Hi' या 'Menu' भेजें।",
      simEmptyCart: 'आपका कार्ट खाली है! पहले आइटम नंबर (1–16) भेजें।',
      simAddedSuffix: 'आपके ऑर्डर में जोड़ा गया।',
      simOutOfStock: 'क्षमा करें, यह आइटम अभी मेनू मैनेजर में आउट ऑफ स्टॉक है।',
      simInvalidChoice: "कृपया सही आइटम नंबर (1–16) डालें या 'Done' लिखें।",
      simAskName: 'बहुत बढ़िया! कृपया अपना पूरा नाम बताएं:',
      simAskPhone: 'कृपया अपना मोबाइल नंबर लिखें (8–15 अंक):',
      simInvalidPhone: 'कृपया 8 से 15 अंकों का सही मोबाइल नंबर डालें।',
      simAskAddress: 'काशीपुर में डिलीवरी पता लिखें (या "Counter Pickup" लिखें):',
      simSummaryTitle: 'ऑर्डर सारांश',
      simTotalLabel: 'कुल राशि',
      simDeliverTo: 'पता',
      simConfirmPrompt: "पेमेंट लिंक पाने के लिए 'YES' लिखें, या रद्द करने के लिए 'Cancel' भेजें।",
      simOrderCancelled: "ऑर्डर रद्द किया गया। नया ऑर्डर करने के लिए 'Hi' या 'Menu' भेजें।",
      simPaymentIntro: 'तुरंत पेमेंट और ऑर्डर कन्फर्म करने के लिए नीचे टैप करें:',
      simPayNowBtn: 'अभी पे करें',
      simPaidBadge: 'पेमेंट कन्फर्म हुआ',
      simReceiptTitle: 'ऑर्डर कन्फर्म हो गया!',
      simReceiptBody: 'देविदास बेकर्स से ऑर्डर करने के लिए धन्यवाद। आपका ऑर्डर लाइव ऑर्डर हिस्ट्री में जुड़ गया है।',
    },
    freshtrack: {
      kicker: 'FreshTrack · स्मार्ट इन्वेंट्री और वेस्टेज रिड्यूसर',
      heading: 'जीरो-वेस्ट डेली स्टॉक व कल के लिए स्मार्ट प्लान',
      subtitle:
        'हर BakeBot या काउंटर ऑर्डर से स्टॉक अपने-आप कम होता है। FreshTrack सुबह 8:30 – रात 10:00 की बिक्री का विश्लेषण कर बताता है कि कल कितना स्टॉक बनाना है।',
      syncBanner: 'लाइव ऑटो-डिडक्शन सक्रिय · BakeBot के पेड ऑर्डर्स सीधे नीचे स्टॉक को अपडेट करते हैं।',
      openBakeBotBtn: 'BakeBot कंसोल खोलें',
      resetBatchBtn: 'आज का बैच रीसेट करें',
      kpiPrepared: 'आज तैयार स्टॉक',
      kpiSold: 'बिक्री (8:30 AM – 10 PM)',
      kpiAtRiskValue: 'बचे स्टॉक का वेस्टेज रिस्क',
      kpiAdjustments: 'कल बदलाव की ज़रूरत',
      allCategories: 'सभी श्रेणियाँ',
      catBakery: 'केक व पेस्ट्री',
      catBreads: 'बन्स व ब्रेड',
      catSavory: 'मोमोज़ व स्नैक्स',
      catBeverages: 'सॉफ्ट ड्रिंक्स व कैफे',
      colItem: 'फ्रेश स्टॉक कैटेगरी',
      colPrepared: 'तैयार',
      colSold: 'बिका',
      colRemaining: 'शेष',
      colStatus: 'स्टॉक स्थिति',
      colTomorrowPlan: 'कल का स्मार्ट बैच',
      colActions: 'तुरंत एंट्री',
      statusLow: 'तेज़ मांग',
      statusOptimal: 'संतुलित बिक्री',
      statusSurplus: 'वेस्टेज रिस्क',
      recordSaleBtn: '-1 बिका',
      addPrepBtn: '+5 बैच',
      reasonLow: 'जल्दी खत्म हो रहा है — कल बैच बढ़ाएं',
      reasonOptimal: 'सुबह 8:30 – रात 10 की संतुलित बिक्री',
      reasonSurplus: 'वेस्टेज रोकने के लिए कल कम बनाएं',
      shelfLifeLabel: 'शेल्फ लाइफ',
      hoursSuffix: 'घंटे',
      sellThroughSuffix: 'बिका',
      wasteRiskPrefix: 'वेस्ट रिस्क',
      bakeLabel: 'बनाएं',
      pcsUnit: 'पीस',
      avg7dLabel: '7-दिन औसत',
    },
    localloyal: {
      kicker: 'LocalLoyal · हाइपरलोकल CRM और लॉयल्टी ऐप',
      heading: 'नए ग्राहकों को काशीपुर के रेगुलर ग्राहक बनाएं',
      subtitle:
        'फ्री स्ट्रीट पार्किंग, इन-स्टोर शॉपिंग या क्विक विज़िट और डेबिट/NFC मोबाइल पेमेंट पर हर बिल के पॉइंट्स जोड़ें — और WhatsApp पर तुरंत "फ्री कॉफी" जैसा ऑफर भेजें।',
      highlightsLine:
        'इन-स्टोर शॉपिंग · फ्री स्ट्रीट पार्किंग · डेबिट कार्ड व NFC मोबाइल पेमेंट · क्विक विज़िट',
      kpiMembers: 'एक्टिव लॉयल्टी सदस्य',
      kpiRepeatRate: 'रिपीट ग्राहक (2+ विज़िट)',
      kpiNfcShare: 'NFC व डेबिट पेमेंट',
      kpiReadyRewards: 'भेजने के लिए तैयार ऑफर्स',
      checkinTitle: 'इन-स्टोर विज़िट दर्ज करें व पॉइंट्स जोड़ें',
      checkinSubtitle: 'पुराने मोबाइल नंबर डालने पर पॉइंट्स उसी ग्राहक कार्ड में जुड़ जाएंगे (₹10 पर 1 पॉइंट)।',
      nameLabel: 'ग्राहक का नाम *',
      namePlaceholder: 'जैसे: आरव शर्मा',
      phoneLabel: 'मोबाइल नंबर *',
      phonePlaceholder: '10 अंकों का WhatsApp नंबर',
      billLabel: 'बिल राशि (₹) *',
      visitModeLabel: 'विज़िट का प्रकार',
      paymentMethodLabel: 'पेमेंट का तरीका',
      submitCheckinBtn: 'पॉइंट्स जोड़ें व रिवॉर्ड देखें',
      ptsHint: 'ऑफर लेवल: 100 अंक फ्री कॉफी · 250 अंक फ्री पेस्ट्री · 500 अंक केक पर ₹150 छूट',
      errNamePhone: 'कृपया ग्राहक का नाम और 8–15 अंकों का सही मोबाइल नंबर डालें।',
      errBill: 'कृपया कम से कम ₹10 की सही बिल राशि भरें।',
      checkinSuccess: 'ग्राहक कार्ड में पॉइंट्स जुड़ गए।',
      ledgerTitle: 'ग्राहक रिटेंशन व रिवॉर्ड लेजर',
      searchPlaceholder: 'नाम या मोबाइल खोजें...',
      resetDemoBtn: 'सैंपल रीसेट करें',
      colCustomer: 'ग्राहक',
      colVisitPayment: 'पिछली विज़िट व पेमेंट',
      colPointsVisits: 'लॉयल्टी बैलेंस',
      colReward: 'अनलॉक्ड ऑफर',
      colWhatsapp: 'व्हाट्सएप ऑफर',
      visitsLabel: 'विज़िट',
      ptsLabel: 'अंक',
      lifetimeLabel: 'कुल खर्च',
      nextGoalPrefix: 'अंक बाकी (फ्री कॉफी)',
      sendOfferBtn: 'व्हाट्सएप ऑफर भेजें',
      offerSentLabel: 'ऑफर भेजा गया',
      noRewardYet: '100 अंक की ओर',
      emptyList: 'इस खोज से कोई ग्राहक नहीं मिला।',
    },
    quickroute: {
      kicker: 'QuickRoute · मिनी-POS व हाइपरलोकल डिलीवरी डिस्पैचर',
      heading: 'नज़दीकी राइडर, रूट प्लानिंग और फ्री-पार्किंग पिकअप अलर्ट',
      subtitle:
        'Delivery Available, Takeaway और In-store Pick-up ऑर्डर्स को एक ही मिनी-POS से संभालें। नज़दीकी काशीपुर डिलीवरी राइडर असाइन करें, लाइव ट्रैकिंग भेजें, और फ्री-पार्किंग ग्राहकों को "Pickup Ready" SMS भेजें।',
      highlightsLine:
        'डिलीवरी उपलब्ध · टेकअवे · इन-स्टोर पिकअप · फ्री स्ट्रीट पार्किंग Pickup Ready SMS',
      resetQueueBtn: 'डेमो क्यू रीसेट करें',
      kpiQueue: 'एक्टिव डिस्पैच ऑर्डर्स',
      kpiRiders: 'तैयार डिलीवरी राइडर्स',
      kpiAvgEta: 'औसत रूट समय',
      kpiPickupsReady: 'पार्किंग पिकअप तैयार',
      posTitle: 'मिनी-POS ऑर्डर एंट्री',
      posSubtitle: 'डिलीवरी, टेकअवे या फ्री-पार्किंग पिकअप ऑर्डर तुरंत जोड़ें।',
      nameLabel: 'ग्राहक का नाम *',
      namePlaceholder: 'जैसे: करन मेहता',
      phoneLabel: 'मोबाइल नंबर *',
      phonePlaceholder: '10 अंकों का मोबाइल नंबर',
      itemsLabel: 'आइटम्स विवरण *',
      itemsPlaceholder: 'जैसे: 1x एगलेस केक, 2x कॉफी',
      amountLabel: 'बिल (₹)',
      fulfillmentLabel: 'ऑर्डर प्रकार',
      zoneLabel: 'काशीपुर रूट / काउंटर',
      createTicketBtn: 'डिस्पैच क्यू में जोड़ें',
      errNamePhone: 'ग्राहक का नाम और 8–15 अंकों का मोबाइल नंबर डालें।',
      errItems: 'कृपया ऑर्डर किए गए आइटम्स लिखें।',
      ticketCreatedToast: 'डिस्पैच टिकट जुड़ गया',
      riderRosterTitle: 'सक्रिय काशीपुर राइडर्स',
      stopsUnit: 'स्टॉप',
      boardTitle: 'लाइव रूट व पिकअप डिस्पैच बोर्ड',
      filterAll: 'सभी ऑर्डर',
      filterDelivery: 'केवल डिलीवरी',
      filterPickup: 'टेकअवे व पार्किंग पिकअप',
      colOrder: 'टिकट व आइटम्स',
      colRouteRider: 'रूट व राइडर',
      colStatus: 'स्टेटस',
      colAlerts: 'ट्रैकिंग / पिकअप SMS',
      unassignedLabel: 'अभी राइडर असाइन नहीं',
      autoAssignBtn: 'नज़दीकी राइडर जोड़ें',
      sendTrackingBtn: 'लाइव ट्रैकिंग भेजें',
      sendPickupSmsBtn: 'Pickup Ready SMS',
      alertSentLabel: 'ग्राहक को भेजा गया',
      emptyQueue: 'इस फ़िल्टर में कोई ऑर्डर नहीं है।',
      minsUnit: 'मिनट',
    },
    occasionFinder: {
      kicker: 'क्विक ओकेजन फाइंडर · सेम-डे स्टोरफ्रंट',
      heading: 'कुछ ही सेकंड में आज तैयार सेलिब्रेशन केक चुनें',
      subtitle:
        'अपना अवसर, डाइटरी पसंद और सेम-डे डिस्पैच फ़िल्टर चुनें — वज़न चुनकर सीधे व्हाट्सएप पर ऑर्डर भेजें।',
      tabCustomer: 'ग्राहक फ़ाइंडर',
      tabOwner: 'ओनर स्टॉक कंट्रोल',
      slotOpenTitle: 'सेम-डे डिलीवरी चालू है',
      slotLeftSingle: 'स्लॉट आज शेष',
      slotLeftPlural: 'स्लॉट आज शेष',
      slotCutoffPrefix: 'काशीपुर में आज ही डिस्पैच के लिए',
      slotCutoffSuffix: 'से पहले ऑर्डर करें',
      slotFullTitle: 'आज के डिलीवरी स्लॉट फुल · स्टोर पिकअप खुला है',
      slotFullSub: 'अगला डिलीवरी स्लॉट कल सुबह 8:30 बजे खुलेगा',
      step1Label: 'चरण 1: क्या अवसर है?',
      step2Label: 'चरण 2: डाइटरी पसंद',
      step3Title: 'चरण 3: केवल आज तैयार (Ready Today) दिखाएँ',
      step3Subtitle: 'आउट-ऑफ-स्टॉक या एडवांस ऑर्डर वाले केक छिपाएँ',
      allLabel: 'सभी',
      occasions: {
        Birthday: 'जन्मदिन',
        Anniversary: 'सालगिरह',
        'Kids Party': 'किड्स पार्टी',
        'Surprise Gift': 'सरप्राइज़ गिफ्ट',
      },
      dietaries: {
        Eggless: 'एगलेस',
        'Sugar-Free': 'शुगर-फ्री',
        Classic: 'क्लासिक',
      },
      showingPrefix: 'दिखाए जा रहे हैं',
      treatSingle: 'आइटम',
      treatPlural: 'आइटम्स',
      readyDispatchNote: 'आज डिस्पैच के लिए तैयार',
      resetFilters: 'फ़िल्टर रीसेट करें',
      readyTodayBadge: 'आज तैयार',
      leftLabel: 'शेष',
      nextDayBadge: 'अगले दिन बुकिंग',
      selectSizeLabel: 'वज़न चुनें',
      halfKgLabel: '0.5 किग्रा (4–6 लोग)',
      oneKgLabel: '1.0 किग्रा (8–12 लोग)',
      orderWhatsappBtn: 'व्हाट्सएप से ऑर्डर करें',
      addToBagBtn: 'बैग में जोड़ें',
      emptyTitle: 'इस फ़िल्टर में कोई केक नहीं मिला',
      emptyBody:
        'अगले दिन के प्री-ऑर्डर केक देखने के लिए "आज तैयार" टॉगल बंद करें या अवसर फ़िल्टर साफ़ करें।',
      emptyResetBtn: 'सभी उपलब्ध आइटम्स दिखाएँ',
      ownerHeading: 'दैनिक सेम-डे स्टॉक व स्लॉट पैनल',
      ownerSubtitle: 'यहाँ किया गया हर बदलाव अपने-आप सेव होकर तुरंत ग्राहक व्यू को अपडेट करता है।',
      resetDemoBtn: 'डेमो स्टॉक रीसेट करें',
      section1Title: '1. आज की डिलीवरी क्षमता व समय सीमा',
      slotsLeftLabel: 'आज के शेष डिलीवरी स्लॉट',
      slotsHelp: 'राइडर बुक हो जाने पर इसे 0 कर दें।',
      cutoffLabel: 'सेम-डे ऑर्डर कट-ऑफ समय',
      cutoffHelp: 'ग्राहक बैनर पर लाइव दिखता है।',
      waLabel: 'ऑर्डर WhatsApp नंबर (91 सहित)',
      waHelp: 'एक्सप्रेस ऑर्डर स्लिप सीधे इसी नंबर पर खुलती है।',
      section2Title: '2. नया सेम-डे केक या गिफ्ट बॉक्स जोड़ें',
      itemNameLabel: 'आइटम का नाम *',
      itemNamePlaceholder: 'जैसे: बेल्जियन ट्रफल बेंटो केक',
      occasionLabel: 'अवसर *',
      dietaryLabel: 'डाइटरी टैग *',
      priceLabel: '0.5 किग्रा कीमत (₹) *',
      stockLabel: 'स्टॉक',
      addBtn: 'जोड़ें',
      section3Title: '3. दैनिक स्टॉक व उपलब्धता काउंटर',
      section3Sub: 'हर सुबह "आज तैयार" चालू/बंद करें और सही स्टॉक संख्या सेट करें।',
      liveCountPrefix: '',
      liveCountMiddle: '/',
      liveCountSuffix: 'आइटम आज लाइव',
      colItem: 'आइटम',
      colTags: 'अवसर व प्रकार',
      colPrice: '0.5 किग्रा कीमत',
      colReadyToday: 'आज तैयार',
      colStockLeft: 'आज का स्टॉक',
      colAction: 'कार्रवाई',
      removeBtn: 'हटाएँ',
      modalKicker: 'सेम-डे एक्सप्रेस चेकआउट',
      modalTitle: 'कस्टमाइज़ करें व व्हाट्सएप ऑर्डर भेजें',
      yourNameLabel: 'आपका नाम *',
      yourNamePlaceholder: 'जैसे: रोहन शर्मा',
      slotLabel: 'आज का पसंदीदा समय',
      slotsList: [
        'एक्सप्रेस (2 घंटे के अंदर)',
        'शाम (5:00 PM - 7:00 PM)',
        'डिनर पार्टी (7:00 PM - 9:00 PM)',
        'स्टोर पिकअप आज (फ्री पार्किंग)',
      ],
      cakeMsgLabel: 'केक पर संदेश / गिफ्ट कार्ड नोट',
      cakeMsgOptional: '(वैकल्पिक)',
      cakeMsgPlaceholder: 'जैसे: Happy Birthday Aarav',
      slipPreviewLabel: 'लाइव व्हाट्सएप ऑर्डर स्लिप प्रीव्यू',
      copySlipBtn: 'टेक्स्ट कॉपी करें',
      copiedSlipToast: 'ऑर्डर स्लिप कॉपी हो गई',
      sendWhatsappBtn: 'व्हाट्सएप पर ऑर्डर भेजें',
      cancelBtn: 'रद्द करें',
      advanceOrderLabel: 'एडवांस ऑर्डर',
    },
    saasSuite: {
      kicker: 'ऑल-इन-वन बेकरी SaaS सूट · सभी 5 मॉडल एक साथ',
      heading: 'सभी 5 बेकरी SaaS मॉडल एक ही सेक्शन में',
      subtitle:
        'नीचे किसी भी मॉडल को चुनें—व्हाट्सएप ऑर्डर बॉट, स्मार्ट वेस्टेज ट्रैकर, सेम-डे ओकेजन स्टॉक फ़ाइंडर, लॉयल्टी CRM और राइडर डिलीवरी डिस्पैचर सब एक जगह।',
      bakebotTag: 'मॉडल 01',
      bakebotTitle: 'BakeBot',
      bakebotDesc: 'व्हाट्सएप ऑटो-ऑर्डर बॉट व मेनू',
      bakebotMetricSuffix: 'ऑर्डर',
      freshtrackTag: 'मॉडल 02',
      freshtrackTitle: 'FreshTrack',
      freshtrackDesc: 'स्मार्ट इन्वेंट्री और वेस्टेज कंट्रोल',
      freshtrackMetricSuffix: 'बैच',
      occasionTag: 'मॉडल 03',
      occasionTitle: 'Occasion Finder',
      occasionDesc: 'सेम-डे केक व डेली स्टॉक विजेट',
      occasionMetricSuffix: 'लाइव आज',
      localloyalTag: 'मॉडल 04',
      localloyalTitle: 'LocalLoyal',
      localloyalDesc: 'CRM, फ्री पार्किंग व NFC लॉयल्टी',
      localloyalMetricSuffix: 'सदस्य',
      quickrouteTag: 'मॉडल 05',
      quickrouteTitle: 'QuickRoute',
      quickrouteDesc: 'मिनी-POS, राइडर्स व पिकअप SMS',
      quickrouteMetricSuffix: 'टिकट',
    },
    customerHub: {
      kicker: 'कस्टमर सेल्फ-सर्विस · काउंटर से लाइव सिंक',
      heading: 'बॉट से ऑर्डर, ताज़ा स्टॉक देखें, पॉइंट्स पाएं और ऑर्डर ट्रैक करें',
      subtitle:
        'ग्राहकों के लिए सभी उपयोगी सेवाएँ एक जगह — आपके ऑर्डर, रिवॉर्ड पॉइंट्स और डिलीवरी स्टेटस सीधे दुकान के रिकॉर्ड से जुड़ते हैं।',
      tabOrderBot: 'ऑर्डर बॉट',
      tabFreshCounter: 'ताज़ा स्टॉक',
      tabLoyalty: 'मेरे रिवॉर्ड्स',
      tabTracker: 'ऑर्डर ट्रैक',
      botPanelTitle: 'ऑटोमेटेड व्हाट्सएप ऑर्डर असिस्टेंट',
      botPanelDesc: 'लाइव मेनू से ऑर्डर करने के लिए नीचे "Hi" भेजें या क्विक बटन दबाएं।',
      botMyOrdersTitle: 'आपके बॉट ऑर्डर्स (इस सेशन के)',
      botMyOrdersEmpty: 'ऑर्डर ID और लाइव स्टेटस रसीद पाने के लिए चैट बॉट में ऑर्डर पूरा करें।',
      botQuickTapHint: 'काउंटर पर उपलब्ध आइटम्स एडमिन मेनू से लाइव सिंक होते हैं।',
      botTrackThisBtn: 'स्टेटस ट्रैक करें',
      freshTitle: 'काउंटर पर आज का ताज़ा स्टॉक (पटेल नगर)',
      freshSubtitle: 'अभी काउंटर पर कितना ताज़ा बैच उपलब्ध है देखें और सीधे अपने ऑर्डर बैग में जोड़ें।',
      freshAvailableLabel: 'ताज़ा उपलब्ध',
      freshLowLabel: 'जल्दी खत्म हो रहा',
      freshSoldOutLabel: 'आज समाप्त',
      freshShelfNote: 'ताज़ा बना · शेल्फ लाइफ',
      freshAddBagBtn: 'बैग में जोड़ें',
      loyaltyLookupTitle: 'मेरे पॉइंट्स और फ्री रिवॉर्ड देखें',
      loyaltyLookupDesc: 'अपना लॉयल्टी बैलेंस और फ्री कॉफी/पेस्ट्री/केक ऑफर देखने के लिए मोबाइल नंबर डालें।',
      loyaltyPhonePlaceholder: '10 अंकों का मोबाइल नंबर डालें',
      loyaltyCheckBtn: 'बैलेंस देखें',
      loyaltySampleLabel: 'सैंपल नंबर:',
      loyaltyNotFound: 'इस नंबर पर अभी कोई कार्ड नहीं मिला। पॉइंट्स कमाने के लिए नीचे रजिस्टर करें!',
      loyaltyPointsLabel: 'कुल पॉइंट्स',
      loyaltyVisitsLabel: 'कुल विज़िट',
      loyaltyUnlockedLabel: 'अनलॉक्ड ऑफर',
      loyaltyNextTierLabel: 'अगले ऑफर तक शेष पॉइंट्स',
      loyaltyClaimWaBtn: 'व्हाट्सएप पर ऑफर क्लेम करें',
      loyaltyJoinTitle: 'आज की विज़िट पर पॉइंट्स जोड़ें / जुड़ें',
      loyaltyJoinDesc: 'NFC, डेबिट कार्ड या कैश/UPI से हर ₹10 पर 1 पॉइंट पाएं — सीधे स्टोर रिकॉर्ड में सेव होगा।',
      loyaltyJoinBtn: 'पॉइंट्स सेव करें',
      loyaltyJoinedToast: 'लॉयल्टी कार्ड अपडेट होकर स्टोर रिकॉर्ड में सेव हो गया',
      trackerTitle: 'लाइव डिलीवरी व काउंटर पिकअप ट्रैक करें',
      trackerDesc: 'राइडर का समय या फ्री-पार्किंग पिकअप स्थिति देखने के लिए Order ID (जैसे QR-401) या मोबाइल नंबर डालें।',
      trackerPlaceholder: 'Order ID (QR-401) या मोबाइल नंबर',
      trackerBtn: 'ऑर्डर ट्रैक करें',
      trackerSampleLabel: 'सैंपल ID देखें:',
      trackerNotFound: 'कोई ऑर्डर नहीं मिला। कृपया Order ID या मोबाइल नंबर जांचें।',
      trackerZoneLabel: 'काशीपुर रूट',
      trackerEtaLabel: 'अनुमानित समय',
      trackerRiderLabel: 'डिलीवरी राइडर',
      trackerPickupReadyNote: 'पटेल नगर काउंटर पर तैयार · बाहर फ्री स्ट्रीट पार्किंग उपलब्ध है।',
      trackerAskWaBtn: 'व्हाट्सएप पर संपर्क करें',
      requestTitle: 'एक्सप्रेस डिलीवरी / पार्किंग पिकअप रिक्वेस्ट',
      requestDesc: 'तुरंत डिलीवरी या फ्री-पार्किंग पिकअप चाहिए? यहाँ से सीधे डिस्पैच डेस्क पर भेजें।',
      requestBtn: 'डिस्पैच रिक्वेस्ट भेजें',
      requestSuccessPrefix: 'रिक्वेस्ट सेव हो गई! आपका Order ID है',
    },
  },
};
