import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AnnouncementStrip } from './components/AnnouncementStrip';
import { CartDrawer } from './components/CartDrawer';
import { CustomerOrderSection } from './components/CustomerOrderSection';
import { Hero } from './components/Hero';
import { MenuSection } from './components/MenuSection';
import { Navbar } from './components/Navbar';
import { PartyPilotSection } from './components/PartyPilotSection';
import { VisitSection } from './components/VisitSection';
import {
  BakeBotMenuItem,
  BakeBotOrder,
  BakeBotOrderStatus,
  loadBakeBotMenu,
  loadBakeBotOrders,
  saveBakeBotMenu,
  saveBakeBotOrders,
} from './data/bakebot';
import {
  DEFAULT_FRESHTRACK_ITEMS,
  FreshTrackItem,
  loadFreshTrackItems,
  saveFreshTrackItems,
} from './data/freshtrack';
import {
  DEFAULT_LOCALLOYAL_CUSTOMERS,
  loadLocalLoyalCustomers,
  LocalLoyalCustomer,
  LoyalPaymentMethod,
  LoyalVisitMode,
  saveLocalLoyalCustomers,
} from './data/localloyal';
import { STORE_INFO } from './data/menu';
import {
  DEFAULT_OCCASION_FINDER_STATE,
  loadOccasionFinderState,
  OccasionFinderState,
  saveOccasionFinderState,
} from './data/occasionFinder';
import {
  clearPartyPilotStorage,
  loadOrders,
  loadSettings,
  OrderStatus,
  PartyPilotOrder,
  PartyPilotSettings,
  saveOrdersSafe,
  saveSettings,
} from './data/partypilot';
import {
  DEFAULT_QUICKROUTE_ORDERS,
  findZoneById,
  loadQuickRouteOrders,
  QuickRouteFulfillment,
  QuickRouteOrder,
  QuickRouteStatus,
  saveQuickRouteOrders,
} from './data/quickroute';
import { Language, ThemeMode, TRANSLATIONS } from './data/translations';

const CART_STORAGE_KEY = 'devidass_cart_v1';
const LANG_STORAGE_KEY = 'devidass_lang_v1';
const THEME_STORAGE_KEY = 'devidass_theme_v1';

function loadInitialCart(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const cleaned: Record<string, number> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          cleaned[k] = Math.floor(v);
        }
      }
      return cleaned;
    }
  } catch {
    // Ignore storage read errors
  }
  return {};
}

function loadInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'hi' || saved === 'en') return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'light';
}

export default function App() {
  const [cart, setCart] = useState<Record<string, number>>(loadInitialCart);
  const [language, setLanguage] = useState<Language>(loadInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [viewMode, setViewMode] = useState<'store' | 'admin'>('store');
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);

  // Storefront Customer Feed + Admin SaaS Suite State
  const [bookings, setBookings] = useState<PartyPilotOrder[]>(loadOrders);
  const [ppSettings, setPpSettings] = useState<PartyPilotSettings>(loadSettings);
  const [customerOrders, setCustomerOrders] = useState<BakeBotOrder[]>(loadBakeBotOrders);
  const [bakeBotMenu, setBakeBotMenu] = useState<BakeBotMenuItem[]>(loadBakeBotMenu);
  const [freshTrackItems, setFreshTrackItems] = useState<FreshTrackItem[]>(loadFreshTrackItems);
  const [loyalCustomers, setLoyalCustomers] = useState<LocalLoyalCustomer[]>(
    loadLocalLoyalCustomers
  );
  const [quickRouteOrders, setQuickRouteOrders] = useState<QuickRouteOrder[]>(
    loadQuickRouteOrders
  );
  const [occasionFinderState, setOccasionFinderState] = useState<OccasionFinderState>(
    loadOccasionFinderState
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart]);

  useEffect(() => {
    saveSettings(ppSettings);
  }, [ppSettings]);

  useEffect(() => {
    saveBakeBotOrders(customerOrders);
  }, [customerOrders]);

  useEffect(() => {
    saveBakeBotMenu(bakeBotMenu);
  }, [bakeBotMenu]);

  useEffect(() => {
    saveFreshTrackItems(freshTrackItems);
  }, [freshTrackItems]);

  useEffect(() => {
    saveLocalLoyalCustomers(loyalCustomers);
  }, [loyalCustomers]);

  useEffect(() => {
    saveQuickRouteOrders(quickRouteOrders);
  }, [quickRouteOrders]);

  useEffect(() => {
    saveOccasionFinderState(occasionFinderState);
  }, [occasionFinderState]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors
    }
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  };

  const handleAddItem = (itemName: string) => {
    setCart((prev) => ({
      ...prev,
      [itemName]: (prev[itemName] || 0) + 1,
    }));
    showToast(`${itemName} ${t.cart.addedToast}`);
  };

  const handleRemoveItem = (itemName: string) => {
    setCart((prev) => {
      const current = prev[itemName] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[itemName];
        return next;
      }
      return {
        ...prev,
        [itemName]: current - 1,
      };
    });
  };

  const handleDeleteItem = (itemName: string) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[itemName];
      return next;
    });
  };

  const handleClearCart = () => {
    setCart({});
    showToast(t.cart.clearedToast);
  };

  // Sync Customer Order across Customer Feed, FreshTrack Inventory & QuickRoute Dispatch
  const handleAddCustomerOrder = (order: BakeBotOrder) => {
    setCustomerOrders((prev) => [order, ...prev]);

    // Deduct sold quantities in FreshTrack
    setFreshTrackItems((prev) =>
      prev.map((ft) => {
        const soldQty = order.items.reduce(
          (sum, item) => (ft.linkedMenuIds.includes(item.id) ? sum + item.qty : sum),
          0
        );
        if (soldQty === 0) return ft;
        return {
          ...ft,
          soldToday: Math.min(ft.preparedToday, ft.soldToday + soldQty),
        };
      })
    );

    // Sync into QuickRoute dispatch queue
    const isPickup = order.address.toLowerCase().includes('pickup');
    const syncedTicket: QuickRouteOrder = {
      id: order.id,
      customerName: order.customerName,
      phone: order.phone,
      fulfillment: isPickup ? 'In-store Pick-up (Free Parking)' : 'Delivery Available',
      zoneId: isPickup ? 'store-counter' : 'patel-nagar',
      itemsSummary: order.items.map((i) => `${i.qty}x ${i.name}`).join(', '),
      amount: order.total,
      assignedRiderId: null,
      status: isPickup ? 'Pickup Ready (Free Parking)' : 'Queued',
      createdAt: order.createdAt,
      alertSent: false,
    };
    setQuickRouteOrders((prev) => [syncedTicket, ...prev.filter((q) => q.id !== order.id)]);
  };

  const handleUpdateCustomerOrderStatus = (id: string, status: BakeBotOrderStatus) => {
    setCustomerOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const handleDeleteCustomerOrder = (id: string) => {
    setCustomerOrders((prev) => prev.filter((o) => o.id !== id));
  };

  // PartyPilot Bookings -> Admin Customer Feed
  const handleSaveBooking = (newBooking: PartyPilotOrder): boolean => {
    const nextBookings = [newBooking, ...bookings];
    const res = saveOrdersSafe(nextBookings);
    if (!res.ok) return false;
    setBookings(res.orders);
    if (res.trimmedPhotos) {
      showToast(t.partyPilot.storageTrimmedNotice);
    } else {
      showToast(`${newBooking.id} · ${t.partyPilot.confirmedTitle}`);
    }
    return true;
  };

  const handleUpdateBookingStatus = (id: string, status: OrderStatus) => {
    const nextBookings = bookings.map((o) => (o.id === id ? { ...o, status } : o));
    const res = saveOrdersSafe(nextBookings);
    setBookings(res.orders);
  };

  const handleUpdateBookingFinalAmount = (id: string, finalAmount: number) => {
    const nextBookings = bookings.map((o) => (o.id === id ? { ...o, finalAmount } : o));
    const res = saveOrdersSafe(nextBookings);
    setBookings(res.orders);
  };

  const handleDeleteBooking = (id: string) => {
    const nextBookings = bookings.filter((o) => o.id !== id);
    const res = saveOrdersSafe(nextBookings);
    setBookings(res.orders);
  };

  const handleResetAll = () => {
    setBookings([]);
    setPpSettings({ waNumber: STORE_INFO.whatsappNumber, pin: '1234' });
    clearPartyPilotStorage();
  };

  // Menu Bag Checkout -> Customer Feed + SaaS Sync
  const resolveEstimatedUnitPrice = (label: string): { id: string; price: number } => {
    const embeddedPriceMatch = label.match(/₹\s*(\d+)/);
    const lower = label.toLowerCase();
    const matchedMenu = bakeBotMenu.find(
      (item) =>
        lower.includes(item.name.toLowerCase()) ||
        item.name.toLowerCase().includes(lower.split(' (')[0].trim())
    );
    const matchedId = matchedMenu?.id || 'bag-item';
    if (embeddedPriceMatch) {
      return { id: matchedId, price: Number(embeddedPriceMatch[1]) || 100 };
    }
    return { id: matchedId, price: matchedMenu?.price || 80 };
  };

  const handleRecordCartOrder = (payload: {
    customerName: string;
    phone: string;
    items: [string, number][];
    note: string;
  }) => {
    const mappedItems = payload.items.map(([name, qty]) => {
      const resolved = resolveEstimatedUnitPrice(name);
      return {
        id: resolved.id,
        name,
        price: resolved.price,
        qty,
      };
    });
    const total = mappedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const order: BakeBotOrder = {
      id: `BAG-${101 + customerOrders.length}`,
      customerName: payload.customerName,
      phone: payload.phone,
      address: payload.note
        ? `Menu Bag · ${payload.note}`
        : 'Menu Bag Order (Patel Nagar Counter)',
      items: mappedItems,
      total,
      status: 'Preparing',
      createdAt: `Today · ${timeLabel}`,
    };
    handleAddCustomerOrder(order);
    showToast(`${order.id} · ${order.customerName}`);
  };

  // Admin SaaS Handlers (FreshTrack, LocalLoyal, QuickRoute)
  const handleRecordFreshTrackSale = (id: string) => {
    setFreshTrackItems((prev) =>
      prev.map((ft) =>
        ft.id === id && ft.soldToday < ft.preparedToday
          ? { ...ft, soldToday: ft.soldToday + 1 }
          : ft
      )
    );
  };

  const handleAddFreshTrackPrep = (id: string) => {
    setFreshTrackItems((prev) =>
      prev.map((ft) =>
        ft.id === id ? { ...ft, preparedToday: ft.preparedToday + 5 } : ft
      )
    );
  };

  const handleRecordLocalLoyalCheckIn = (payload: {
    name: string;
    phone: string;
    billAmount: number;
    visitMode: LoyalVisitMode;
    paymentMethod: LoyalPaymentMethod;
  }) => {
    const earnedPoints = Math.max(1, Math.floor(payload.billAmount / 10));
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setLoyalCustomers((prev) => {
      const existingIndex = prev.findIndex(
        (c) => c.phone.replace(/\D/g, '') === payload.phone.replace(/\D/g, '')
      );
      if (existingIndex >= 0) {
        return prev.map((c, idx) =>
          idx === existingIndex
            ? {
                ...c,
                name: payload.name || c.name,
                visits: c.visits + 1,
                points: c.points + earnedPoints,
                lifetimeSpend: c.lifetimeSpend + payload.billAmount,
                lastPaymentMethod: payload.paymentMethod,
                lastVisitMode: payload.visitMode,
                lastVisitDate: `Today · ${timeLabel}`,
                whatsappSent: false,
              }
            : c
        );
      }

      const nextCustomer: LocalLoyalCustomer = {
        id: `LL-${101 + prev.length}`,
        name: payload.name,
        phone: payload.phone,
        visits: 1,
        points: earnedPoints,
        lifetimeSpend: payload.billAmount,
        lastPaymentMethod: payload.paymentMethod,
        lastVisitMode: payload.visitMode,
        lastVisitDate: `Today · ${timeLabel}`,
        whatsappSent: false,
      };
      return [nextCustomer, ...prev];
    });

    showToast(`${payload.name} · +${earnedPoints} ${t.localloyal.ptsLabel}`);
  };

  const handleMarkLocalLoyalOfferSent = (id: string) => {
    setLoyalCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, whatsappSent: true } : c))
    );
  };

  const handleCreateQuickRouteTicket = (payload: {
    customerName: string;
    phone: string;
    itemsSummary: string;
    amount: number;
    fulfillment: QuickRouteFulfillment;
    zoneId: string;
  }) => {
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nextId = `QR-${401 + quickRouteOrders.length}`;
    const nextOrder: QuickRouteOrder = {
      id: nextId,
      customerName: payload.customerName,
      phone: payload.phone,
      fulfillment: payload.fulfillment,
      zoneId: payload.zoneId,
      itemsSummary: payload.itemsSummary,
      amount: payload.amount,
      assignedRiderId: null,
      status:
        payload.fulfillment === 'In-store Pick-up (Free Parking)'
          ? 'Pickup Ready (Free Parking)'
          : 'Queued',
      createdAt: timeLabel,
      alertSent: false,
    };
    setQuickRouteOrders((prev) => [nextOrder, ...prev]);
    showToast(`${nextId} · ${t.quickroute.ticketCreatedToast}`);
  };

  const handleAutoAssignQuickRouteRider = (orderId: string) => {
    setQuickRouteOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const zone = findZoneById(order.zoneId);
        return {
          ...order,
          assignedRiderId: zone.preferredRiderId || 'rider-vikram',
          status: order.status === 'Queued' ? 'Rider Assigned' : order.status,
        };
      })
    );
  };

  const handleAssignQuickRouteRider = (orderId: string, riderId: string) => {
    setQuickRouteOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              assignedRiderId: riderId || null,
              status: riderId && order.status === 'Queued' ? 'Rider Assigned' : order.status,
            }
          : order
      )
    );
  };

  const handleUpdateQuickRouteStatus = (orderId: string, status: QuickRouteStatus) => {
    setQuickRouteOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const handleMarkQuickRouteAlertSent = (orderId: string) => {
    setQuickRouteOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, alertSent: true } : order))
    );
  };

  const openAdmin = () => {
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#120D0B] text-[#1F1613] dark:text-[#FAF9F6] transition-colors duration-200">
      {/* Shared Toast Notification */}
      <div
        aria-live="polite"
        className={`no-print fixed top-20 right-4 sm:right-6 z-50 transition-all duration-200 pointer-events-none ${
          toastMessage ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        }`}
      >
        {toastMessage && (
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F1613] dark:bg-[#2A1F1B] text-[#FAF9F6] text-sm font-medium shadow-lg border border-white/10">
            <Check className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      {viewMode === 'admin' ? (
        /* ==================== ADMIN PANEL: CUSTOMER FEED + ALL ADMIN SAAS ==================== */
        <main className="flex-1">
          <AdminDashboard
            allText={t}
            language={language}
            onChangeLanguage={setLanguage}
            theme={theme}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            orders={bookings}
            bakeBotOrders={customerOrders}
            bakeBotMenu={bakeBotMenu}
            settings={ppSettings}
            isAuthenticated={adminAuthenticated}
            onAuthenticate={() => setAdminAuthenticated(true)}
            onLogout={() => {
              setAdminAuthenticated(false);
              setViewMode('store');
            }}
            onBackToStore={() => setViewMode('store')}
            onAddToBag={handleAddItem}
            onShowToast={showToast}
            onUpdateBookingStatus={handleUpdateBookingStatus}
            onUpdateBookingFinalAmount={handleUpdateBookingFinalAmount}
            onDeleteBooking={handleDeleteBooking}
            onReplaceBookingsAndSettings={(nextBookings, nextSettings) => {
              const res = saveOrdersSafe(nextBookings);
              setBookings(res.orders);
              setPpSettings(nextSettings);
            }}
            onResetAll={handleResetAll}
            onSaveSettings={setPpSettings}
            onAddBakeBotOrder={handleAddCustomerOrder}
            onUpdateOrderStatus={handleUpdateCustomerOrderStatus}
            onDeleteCustomerOrder={handleDeleteCustomerOrder}
            onClearCustomerOrders={() => setCustomerOrders([])}
            onUpdateBakeBotMenu={setBakeBotMenu}
            freshTrackItems={freshTrackItems}
            onRecordFreshTrackSale={handleRecordFreshTrackSale}
            onAddFreshTrackPrep={handleAddFreshTrackPrep}
            onResetFreshTrackBatches={() => setFreshTrackItems(DEFAULT_FRESHTRACK_ITEMS)}
            occasionFinderState={occasionFinderState}
            onUpdateOccasionFinderState={setOccasionFinderState}
            onResetOccasionFinderDemo={() => {
              setOccasionFinderState(DEFAULT_OCCASION_FINDER_STATE);
              showToast(t.occasionFinder.resetDemoBtn);
            }}
            loyalCustomers={loyalCustomers}
            onRecordLocalLoyalCheckIn={handleRecordLocalLoyalCheckIn}
            onMarkLocalLoyalOfferSent={handleMarkLocalLoyalOfferSent}
            onResetLocalLoyalDemo={() => setLoyalCustomers(DEFAULT_LOCALLOYAL_CUSTOMERS)}
            quickRouteOrders={quickRouteOrders}
            onCreateQuickRouteTicket={handleCreateQuickRouteTicket}
            onAutoAssignQuickRouteRider={handleAutoAssignQuickRouteRider}
            onAssignQuickRouteRider={handleAssignQuickRouteRider}
            onUpdateQuickRouteStatus={handleUpdateQuickRouteStatus}
            onMarkQuickRouteAlertSent={handleMarkQuickRouteAlertSent}
            onResetQuickRouteQueue={() => setQuickRouteOrders(DEFAULT_QUICKROUTE_ORDERS)}
          />
        </main>
      ) : (
        /* ==================== CUSTOMER PANEL: CLEAN FULL BAKERY SITE (MENU, ORDER, BOOKING) ==================== */
        <>
          <div className="no-print">
            <AnnouncementStrip t={t.announcement} />
            <Navbar
              cartCount={totalCount}
              onOpenCart={() => setIsCartOpen(true)}
              onNavigate={() => setViewMode('store')}
              t={t.nav}
            />
          </div>

          <main className="flex-1">
            <Hero
              t={t.hero}
              controlsText={t.controls}
              language={language}
              onChangeLanguage={setLanguage}
              theme={theme}
              onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              onOpenAdmin={openAdmin}
            />

            {/* 1. Bakery Menu */}
            <MenuSection
              cart={cart}
              onAddItem={handleAddItem}
              onRemoveItem={handleRemoveItem}
              t={t.menu}
            />

            {/* 2. Quick Order & Status Check */}
            <CustomerOrderSection
              language={language}
              menu={bakeBotMenu}
              orders={customerOrders}
              waNumber={ppSettings.waNumber}
              onPlaceOrder={handleAddCustomerOrder}
              onShowToast={showToast}
            />

            {/* 3. Custom Cake & Party Booking + Full Store Counter Info */}
            <PartyPilotSection
              specialtiesText={t.specialties}
              t={t.partyPilot}
              waNumber={ppSettings.waNumber}
              onSaveOrder={handleSaveBooking}
              onAddToBag={handleAddItem}
            />

            {/* 4. Store Address, Hours, Call, WhatsApp & Google Map */}
            <VisitSection t={t.visit} waNumber={ppSettings.waNumber} />
          </main>

          <footer className="no-print bg-[#140E0C] dark:bg-[#090605] text-[#A89B93] border-t border-white/10 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
              <p className="font-medium text-[#D7CEC7]">
                &copy; {new Date().getFullYear()} {t.footer.rights}
              </p>
              <div className="flex flex-wrap items-center gap-6">
                <a
                  href="#menu"
                  onClick={() => setViewMode('store')}
                  className="hover:text-[#FAF9F6] transition-colors"
                >
                  {t.nav.menu}
                </a>
                <a
                  href="#order"
                  onClick={() => setViewMode('store')}
                  className="hover:text-[#FAF9F6] transition-colors"
                >
                  {t.nav.occasions}
                </a>
                <a
                  href="#booking"
                  onClick={() => setViewMode('store')}
                  className="hover:text-[#FAF9F6] transition-colors"
                >
                  {t.nav.services}
                </a>
                <a
                  href="#visit"
                  onClick={() => setViewMode('store')}
                  className="hover:text-[#FAF9F6] transition-colors"
                >
                  {t.footer.locationLink}
                </a>
                <a
                  href={STORE_INFO.phoneHref}
                  className="hover:text-[#FAF9F6] transition-colors tabular-nums"
                >
                  {STORE_INFO.phoneDisplay}
                </a>
                <button
                  type="button"
                  onClick={openAdmin}
                  className="hover:text-[#FAF9F6] transition-colors cursor-pointer"
                >
                  {t.admin.btnLabel}
                </button>
              </div>
            </div>
          </footer>

          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cart={cart}
            onAddItem={handleAddItem}
            onRemoveItem={handleRemoveItem}
            onDeleteItem={handleDeleteItem}
            onClearCart={handleClearCart}
            t={t.cart}
            menuText={t.menu}
            waNumber={ppSettings.waNumber}
            onRecordCartOrder={handleRecordCartOrder}
          />
        </>
      )}
    </div>
  );
}
