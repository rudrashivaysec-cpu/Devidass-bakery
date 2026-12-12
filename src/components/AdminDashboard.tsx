import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bot,
  Cake,
  Download,
  Globe,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Moon,
  PackageCheck,
  Phone,
  Printer,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import {
  BAKEBOT_ORDER_STATUSES,
  BakeBotMenuItem,
  BakeBotOrder,
  BakeBotOrderStatus,
} from '../data/bakebot';
import { FreshTrackItem } from '../data/freshtrack';
import {
  LocalLoyalCustomer,
  LoyalPaymentMethod,
  LoyalVisitMode,
} from '../data/localloyal';
import { STORE_INFO } from '../data/menu';
import { OccasionFinderState } from '../data/occasionFinder';
import {
  buildOrderWhatsAppUrl,
  formatINR,
  formatOrderSummary,
  ORDER_STATUSES,
  OrderStatus,
  PartyPilotOrder,
  PartyPilotSettings,
} from '../data/partypilot';
import {
  QuickRouteFulfillment,
  QuickRouteOrder,
  QuickRouteStatus,
} from '../data/quickroute';
import { Language, LocalizedContent, ThemeMode } from '../data/translations';
import { BakeBotDashboard } from './BakeBotDashboard';
import { FreshTrackSection } from './FreshTrackSection';
import { LocalLoyalSection } from './LocalLoyalSection';
import { OccasionFinderSection } from './OccasionFinderSection';
import { QuickRouteSection } from './QuickRouteSection';
import { TiltCard } from './TiltCard';

export type AdminModuleTab =
  | 'feed'
  | 'bakebot'
  | 'freshtrack'
  | 'occasion'
  | 'localloyal'
  | 'quickroute'
  | 'partypilot';

interface AdminDashboardProps {
  allText: LocalizedContent;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  orders: PartyPilotOrder[];
  bakeBotOrders: BakeBotOrder[];
  bakeBotMenu: BakeBotMenuItem[];
  settings: PartyPilotSettings;
  isAuthenticated: boolean;
  onAuthenticate: () => void;
  onLogout: () => void;
  onBackToStore: () => void;
  onAddToBag: (itemLabel: string) => void;
  onShowToast: (msg: string) => void;
  // Bookings (PartyPilot)
  onUpdateBookingStatus: (id: string, status: OrderStatus) => void;
  onUpdateBookingFinalAmount: (id: string, amount: number) => void;
  onDeleteBooking: (id: string) => void;
  onReplaceBookingsAndSettings: (
    bookings: PartyPilotOrder[],
    nextSettings: PartyPilotSettings
  ) => void;
  onResetAll: () => void;
  onSaveSettings: (next: PartyPilotSettings) => void;
  // Model 01: BakeBot Orders & Menu Control
  onAddBakeBotOrder: (order: BakeBotOrder) => void;
  onUpdateOrderStatus: (id: string, status: BakeBotOrderStatus) => void;
  onDeleteCustomerOrder: (id: string) => void;
  onClearCustomerOrders: () => void;
  onUpdateBakeBotMenu: (nextMenu: BakeBotMenuItem[]) => void;
  // Model 02: FreshTrack
  freshTrackItems: FreshTrackItem[];
  onRecordFreshTrackSale: (id: string) => void;
  onAddFreshTrackPrep: (id: string) => void;
  onResetFreshTrackBatches: () => void;
  // Model 03: Occasion Stock Control
  occasionFinderState: OccasionFinderState;
  onUpdateOccasionFinderState: (next: OccasionFinderState) => void;
  onResetOccasionFinderDemo: () => void;
  // Model 04: LocalLoyal CRM
  loyalCustomers: LocalLoyalCustomer[];
  onRecordLocalLoyalCheckIn: (payload: {
    name: string;
    phone: string;
    billAmount: number;
    visitMode: LoyalVisitMode;
    paymentMethod: LoyalPaymentMethod;
  }) => void;
  onMarkLocalLoyalOfferSent: (id: string) => void;
  onResetLocalLoyalDemo: () => void;
  // Model 05: QuickRoute Dispatcher
  quickRouteOrders: QuickRouteOrder[];
  onCreateQuickRouteTicket: (payload: {
    customerName: string;
    phone: string;
    itemsSummary: string;
    amount: number;
    fulfillment: QuickRouteFulfillment;
    zoneId: string;
  }) => void;
  onAutoAssignQuickRouteRider: (orderId: string) => void;
  onAssignQuickRouteRider: (orderId: string, riderId: string) => void;
  onUpdateQuickRouteStatus: (orderId: string, status: QuickRouteStatus) => void;
  onMarkQuickRouteAlertSent: (orderId: string) => void;
  onResetQuickRouteQueue: () => void;
}

type FeedFilter = 'all' | 'orders' | 'bookings';
type FeedStatusBucket = 'all' | 'active' | 'ready' | 'completed';

type UnifiedFeedItem =
  | {
      kind: 'order';
      id: string;
      customerName: string;
      phone: string;
      timestamp: string;
      address: string;
      summary: string;
      amount: number;
      status: BakeBotOrderStatus;
      order: BakeBotOrder;
    }
  | {
      kind: 'booking';
      id: string;
      customerName: string;
      phone: string;
      timestamp: string;
      address: string;
      summary: string;
      amount: number;
      status: OrderStatus;
      booking: PartyPilotOrder;
    };

function getOrderBucket(status: BakeBotOrderStatus): Exclude<FeedStatusBucket, 'all'> {
  if (status === 'Ready') return 'ready';
  if (status === 'Delivered') return 'completed';
  return 'active';
}

function getBookingBucket(status: OrderStatus): Exclude<FeedStatusBucket, 'all'> {
  if (status === 'Ready' || status === 'Out for Delivery') return 'ready';
  if (status === 'Delivered' || status === 'Cancelled') return 'completed';
  return 'active';
}

export function AdminDashboard({
  allText,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  orders: bookings,
  bakeBotOrders: customerOrders,
  bakeBotMenu,
  settings,
  isAuthenticated,
  onAuthenticate,
  onLogout,
  onBackToStore,
  onAddToBag,
  onShowToast,
  onUpdateBookingStatus,
  onUpdateBookingFinalAmount,
  onDeleteBooking,
  onReplaceBookingsAndSettings,
  onResetAll,
  onSaveSettings,
  onAddBakeBotOrder,
  onUpdateOrderStatus,
  onDeleteCustomerOrder,
  onClearCustomerOrders,
  onUpdateBakeBotMenu,
  freshTrackItems,
  onRecordFreshTrackSale,
  onAddFreshTrackPrep,
  onResetFreshTrackBatches,
  occasionFinderState,
  onUpdateOccasionFinderState,
  onResetOccasionFinderDemo,
  loyalCustomers,
  onRecordLocalLoyalCheckIn,
  onMarkLocalLoyalOfferSent,
  onResetLocalLoyalDemo,
  quickRouteOrders,
  onCreateQuickRouteTicket,
  onAutoAssignQuickRouteRider,
  onAssignQuickRouteRider,
  onUpdateQuickRouteStatus,
  onMarkQuickRouteAlertSent,
  onResetQuickRouteQueue,
}: AdminDashboardProps) {
  const t = allText.admin;
  const s = allText.saasSuite;
  const c = allText.controls;
  const hi = language === 'hi';
  const importInputRef = useRef<HTMLInputElement>(null);

  const [activeModule, setActiveModule] = useState<AdminModuleTab>('feed');
  const [pinInput, setPinInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [feedFilter, setFeedFilter] = useState<FeedFilter>('all');
  const [statusBucket, setStatusBucket] = useState<FeedStatusBucket>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const [waDraft, setWaDraft] = useState(settings.waNumber);
  const [newPinDraft, setNewPinDraft] = useState('');
  const [settingsFeedback, setSettingsFeedback] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  const [kotBooking, setKotBooking] = useState<PartyPilotOrder | null>(null);
  const [photoBooking, setPhotoBooking] = useState<PartyPilotOrder | null>(null);

  const activeWa =
    (settings.waNumber || STORE_INFO.whatsappNumber).replace(/\D/g, '') || '919917619695';

  // Unified Live Customer Feed Data
  const unifiedFeed = useMemo<UnifiedFeedItem[]>(() => {
    const orderItems: UnifiedFeedItem[] = customerOrders.map((order) => ({
      kind: 'order',
      id: order.id,
      customerName: order.customerName,
      phone: order.phone,
      timestamp: order.createdAt,
      address: order.address,
      summary: order.items.map((i) => `${i.name} × ${i.qty}`).join(', '),
      amount: order.total,
      status: order.status,
      order,
    }));

    const bookingItems: UnifiedFeedItem[] = bookings.map((booking) => ({
      kind: 'booking',
      id: booking.id,
      customerName: booking.name,
      phone: booking.phone,
      timestamp: `${booking.date} · ${booking.time}`,
      address: `${booking.fulfillment} · ${booking.address}`,
      summary: formatOrderSummary(booking),
      amount: booking.finalAmount || booking.estimate || 0,
      status: booking.status,
      booking,
    }));

    return [...orderItems, ...bookingItems];
  }, [customerOrders, bookings]);

  const filteredFeed = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unifiedFeed.filter((item) => {
      if (feedFilter === 'orders' && item.kind !== 'order') return false;
      if (feedFilter === 'bookings' && item.kind !== 'booking') return false;

      if (statusBucket !== 'all') {
        const bucket =
          item.kind === 'order' ? getOrderBucket(item.status) : getBookingBucket(item.status);
        if (bucket !== statusBucket) return false;
      }

      if (!q) return true;
      return [item.id, item.customerName, item.phone, item.address, item.summary]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [unifiedFeed, feedFilter, statusBucket, searchQuery]);

  const feedSummary = useMemo(() => {
    const totalEntries = unifiedFeed.length;
    const totalOrders = customerOrders.length;
    const totalBookings = bookings.length;
    const totalValue = unifiedFeed.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    return { totalEntries, totalOrders, totalBookings, totalValue };
  }, [unifiedFeed, customerOrders.length, bookings.length]);

  const liveOccasionCount = useMemo(
    () => occasionFinderState.products.filter((p) => p.readyToday && p.stockLeft > 0).length,
    [occasionFinderState.products]
  );

  const activeDispatchCount = useMemo(
    () => quickRouteOrders.filter((o) => o.status !== 'Completed').length,
    [quickRouteOrders]
  );

  const moduleCards: {
    id: AdminModuleTab;
    tag: string;
    title: string;
    desc: string;
    metric: string;
    Icon: typeof Layers;
  }[] = [
    {
      id: 'feed',
      tag: hi ? 'ग्राहक फ़ीड' : 'Live Feed',
      title: hi ? 'ग्राहक फ़ीड डेटा' : 'Customer Feed Data',
      desc: hi
        ? 'सभी लाइव ऑर्डर और केक/पार्टी बुकिंग एक जगह'
        : 'All live storefront orders & custom bookings',
      metric: `${feedSummary.totalEntries} ${hi ? 'एंट्री' : 'entries'}`,
      Icon: Layers,
    },
    {
      id: 'bakebot',
      tag: s.bakebotTag,
      title: s.bakebotTitle,
      desc: hi ? 'ऑर्डर लेजर व मेनू कीमत/स्टॉक नियंत्रण' : 'Orders ledger & menu availability',
      metric: `${customerOrders.length} ${s.bakebotMetricSuffix}`,
      Icon: Bot,
    },
    {
      id: 'freshtrack',
      tag: s.freshtrackTag,
      title: s.freshtrackTitle,
      desc: s.freshtrackDesc,
      metric: `${freshTrackItems.length} ${s.freshtrackMetricSuffix}`,
      Icon: PackageCheck,
    },
    {
      id: 'occasion',
      tag: s.occasionTag,
      title: t.occasionAdminTitle,
      desc: t.occasionAdminDesc,
      metric: `${liveOccasionCount} ${s.occasionMetricSuffix}`,
      Icon: Cake,
    },
    {
      id: 'localloyal',
      tag: s.localloyalTag,
      title: s.localloyalTitle,
      desc: s.localloyalDesc,
      metric: `${loyalCustomers.length} ${s.localloyalMetricSuffix}`,
      Icon: Award,
    },
    {
      id: 'quickroute',
      tag: s.quickrouteTag,
      title: s.quickrouteTitle,
      desc: s.quickrouteDesc,
      metric: `${quickRouteOrders.length} ${s.quickrouteMetricSuffix}`,
      Icon: Truck,
    },
    {
      id: 'partypilot',
      tag: t.partypilotTag,
      title: t.partypilotTitle,
      desc: t.partypilotDesc,
      metric: `${bookings.length} ${hi ? 'बुकिंग' : 'bookings'}`,
      Icon: Sparkles,
    },
  ];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === (settings.pin || '1234')) {
      setLoginError(null);
      setPinInput('');
      setWaDraft(settings.waNumber);
      onAuthenticate();
    } else {
      setLoginError(t.wrongPin);
    }
  };

  const handleSaveSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedWa = waDraft.replace(/\D/g, '');
    const trimmedPin = newPinDraft.trim();

    if (trimmedPin && !/^\d{4,8}$/.test(trimmedPin)) {
      setSettingsFeedback({ text: t.invalidPinError, isError: true });
      return;
    }

    onSaveSettings({
      waNumber: cleanedWa || STORE_INFO.whatsappNumber,
      pin: trimmedPin || settings.pin || '1234',
    });
    setNewPinDraft('');
    setSettingsFeedback({ text: t.settingsSaved });
  };

  const handleExportJson = () => {
    const payload = { orders: bookings, settings };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'devidass-customer-feed-backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as {
          orders?: unknown;
          settings?: Partial<PartyPilotSettings>;
        };
        if (!Array.isArray(parsed.orders)) throw new Error('Invalid');
        const nextSettings: PartyPilotSettings = {
          waNumber: parsed.settings?.waNumber || settings.waNumber,
          pin: parsed.settings?.pin || settings.pin,
        };
        onReplaceBookingsAndSettings(parsed.orders as PartyPilotOrder[], nextSettings);
        setWaDraft(nextSettings.waNumber);
        setSettingsFeedback({ text: t.backupRestored });
      } catch {
        setSettingsFeedback({ text: t.invalidBackup, isError: true });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmResetAll = () => {
    onResetAll();
    onClearCustomerOrders();
    setConfirmReset(false);
    setWaDraft(STORE_INFO.whatsappNumber);
    setNewPinDraft('');
    setSettingsFeedback({ text: t.demoResetDone });
  };

  const buildCustomerWhatsAppReply = (item: Extract<UnifiedFeedItem, { kind: 'order' }>) => {
    const targetDigits = item.phone.replace(/\D/g, '');
    const targetNumber =
      targetDigits.length >= 10
        ? targetDigits.length === 10
          ? `91${targetDigits}`
          : targetDigits
        : activeWa;
    const text = hi
      ? `नमस्ते ${item.customerName}! देविदास बेकर्स (पटेल नगर, काशीपुर) से आपका ऑर्डर ${item.id} (${item.summary}) अभी "${item.status}" स्थिति में है। कुल राशि: ₹${item.amount}।`
      : `Hi ${item.customerName}! Update from Devidass Bakers Kashipur: your order ${item.id} (${item.summary}) is currently "${item.status}". Total: ₹${item.amount}.`;
    return `https://wa.me/${targetNumber}?text=${encodeURIComponent(text)}`;
  };

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500';

  const adminTopHeader = (
    <header className="no-print sticky top-0 z-40 w-full bg-[#1C1411] dark:bg-[#0D0908] text-[#FAF9F6] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
          <span className="font-serif text-lg sm:text-xl font-bold tracking-tight truncate">
            {STORE_INFO.brandShort} · {c.adminPanel}
          </span>
          <span className="hidden md:inline text-xs text-[#CFC4BC] border-l border-white/15 pl-3">
            {hi ? 'ग्राहक फ़ीड व SaaS टूल्स' : 'Customer Feed & Admin SaaS'}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            role="group"
            aria-label={c.languageLabel}
            className="hidden sm:inline-flex items-center p-1 rounded-lg bg-white/10 border border-white/10"
          >
            <Globe className="w-3.5 h-3.5 text-amber-300 ml-1.5 mr-1" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                language === 'en' ? 'bg-amber-600 text-white' : 'text-[#D7CEC7] hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('hi')}
              className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                language === 'hi' ? 'bg-amber-600 text-white' : 'text-[#D7CEC7] hover:text-white'
              }`}
            >
              हिंदी
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? c.lightMode : c.darkMode}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            )}
            <span className="hidden md:inline">
              {theme === 'dark' ? c.lightMode : c.darkMode}
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{c.customerPanel}</span>
          </button>

          {isAuthenticated && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.logoutBtn}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#120D0B] flex flex-col">
        {adminTopHeader}
        <div className="flex-1 py-16 px-4 flex items-center justify-center">
          <div className="w-full max-w-md surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                <h1 className="font-serif text-2xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                  {t.loginTitle}
                </h1>
              </div>
              <button
                type="button"
                onClick={onBackToStore}
                className="text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] hover:text-[#1F1613] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{c.customerPanel}</span>
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-pin-input"
                  className="block text-xs uppercase tracking-wider font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-1.5"
                >
                  {t.pinLabel}
                </label>
                <input
                  id="admin-pin-input"
                  type="password"
                  inputMode="numeric"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder={t.pinPlaceholder}
                  className={inputClass}
                />
                <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] mt-1.5">{t.demoPinNote}</p>
              </div>

              {loginError && (
                <p
                  role="alert"
                  className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-800 dark:text-red-300"
                >
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 min-h-[44px] rounded-xl bg-[#1F1613] dark:bg-amber-600 text-white text-sm font-semibold hover:bg-[#3A2923] dark:hover:bg-amber-500 transition-colors cursor-pointer"
              >
                {t.loginBtn}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#120D0B]">
      {adminTopHeader}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Heading + Settings Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400">
              {STORE_INFO.brandFull}
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] mt-0.5">
              {t.dashboardTitle}
            </h1>
            <p className="text-sm text-[#574942] dark:text-[#CFC4BC] mt-1">{t.panelSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <span>{hi ? 'पिन व बैकअप सेटिंग्स' : 'PIN & Backup Settings'}</span>
          </button>
        </div>

        {/* 4 Live Customer Metrics Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 perspective-stage">
          <TiltCard
            maxTilt={5}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-4"
          >
            <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
              {hi ? 'ग्राहक ऑर्डर्स (बैग/क्विक/बॉट)' : 'Customer Orders (Bag/Quick)'}
            </p>
            <p className="mt-1 text-2xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
              {feedSummary.totalOrders}
            </p>
          </TiltCard>
          <TiltCard
            maxTilt={5}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-4"
          >
            <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
              {hi ? 'केक व पार्टी बुकिंग्स' : 'Cake & Party Bookings'}
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-800 dark:text-amber-400 tabular-nums">
              {feedSummary.totalBookings}
            </p>
          </TiltCard>
          <TiltCard
            maxTilt={5}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-4"
          >
            <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
              {hi ? 'लॉयल्टी ग्राहक (CRM)' : 'Loyalty Members (CRM)'}
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {loyalCustomers.length}
            </p>
          </TiltCard>
          <TiltCard
            maxTilt={5}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-4"
          >
            <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
              {hi ? 'सक्रिय डिलीवरी / पिकअप' : 'Active Delivery & Pickup'}
            </p>
            <p className="mt-1 text-2xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
              {activeDispatchCount}
            </p>
          </TiltCard>
        </div>

        {/* Collapsible PIN / WhatsApp / Backup Panel */}
        {showSettings && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                {t.settingsTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="p-1.5 rounded-lg hover:bg-[#EFECE6] dark:hover:bg-[#2A1F1B] cursor-pointer"
                aria-label={t.closeBtn}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSettingsSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="admin-wa-number"
                    className="block text-xs uppercase tracking-wider font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-1.5"
                  >
                    {t.waLabel}
                  </label>
                  <input
                    id="admin-wa-number"
                    type="text"
                    inputMode="numeric"
                    value={waDraft}
                    onChange={(e) => setWaDraft(e.target.value)}
                    placeholder="919917619695"
                    className={`${inputClass} tabular-nums`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-new-pin"
                    className="block text-xs uppercase tracking-wider font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-1.5"
                  >
                    {t.newPinLabel}
                  </label>
                  <input
                    id="admin-new-pin"
                    type="password"
                    inputMode="numeric"
                    value={newPinDraft}
                    onChange={(e) => setNewPinDraft(e.target.value)}
                    placeholder={t.newPinPlaceholder}
                    className={inputClass}
                  />
                </div>
              </div>

              {settingsFeedback && (
                <p
                  role="status"
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
                    settingsFeedback.isError
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  }`}
                >
                  {settingsFeedback.text}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 min-h-[38px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-xs sm:text-sm font-semibold hover:bg-amber-800 cursor-pointer whitespace-nowrap"
                >
                  {t.saveSettingsBtn}
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.exportBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.importBtn}</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="sr-only"
                />

                {confirmReset ? (
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmResetAll}
                      className="px-3.5 py-2 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 cursor-pointer whitespace-nowrap"
                    >
                      {t.confirmResetBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      {t.cancelBtn}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-700 dark:text-red-300 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{hi ? 'फ़ीड साफ़ करें' : 'Clear Feed'}</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Admin Live Feed + All 6 SaaS Modules Switcher */}
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-wider font-semibold text-[#6B5B53] dark:text-[#A99B92]">
            {t.saasSwitcherHeading}
          </p>
          <div
            role="tablist"
            aria-label={t.saasSwitcherHeading}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 perspective-stage"
          >
            {moduleCards.map((mod) => {
              const Icon = mod.Icon;
              const isActive = activeModule === mod.id;

              return (
                <TiltCard key={mod.id} maxTilt={5}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveModule(mod.id)}
                    className={`w-full h-full text-left p-4 rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col justify-between gap-2 ${
                      isActive
                        ? 'bg-[#1F1613] dark:bg-amber-600 text-white border-[#1F1613] dark:border-amber-500 shadow-[0_8px_0_#3A2923] dark:shadow-[0_8px_0_#92400E] -translate-y-0.5'
                        : 'surface-3d bg-white dark:bg-[#1E1613] text-[#1F1613] dark:text-[#FAF9F6] border-[#E6E0D8] dark:border-[#342722] hover:border-amber-700/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] uppercase tracking-wider font-semibold ${
                          isActive
                            ? 'text-amber-300 dark:text-amber-100'
                            : 'text-amber-800 dark:text-amber-400'
                        }`}
                      >
                        {mod.tag}
                      </span>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? 'text-amber-300 dark:text-white'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <h2 className="font-serif text-base font-bold leading-snug">{mod.title}</h2>
                      <p
                        className={`text-xs mt-1 leading-relaxed line-clamp-2 ${
                          isActive
                            ? 'text-[#E5DDD5] dark:text-amber-50'
                            : 'text-[#6B5B53] dark:text-[#A99B92]'
                        }`}
                      >
                        {mod.desc}
                      </p>
                    </div>

                    <p
                      className={`text-xs font-bold tabular-nums pt-2 border-t ${
                        isActive
                          ? 'border-white/15 text-amber-300 dark:text-white'
                          : 'border-[#EFECE6] dark:border-[#2E221D] text-[#1F1613] dark:text-[#FAF9F6]'
                      }`}
                    >
                      {mod.metric}
                    </p>
                  </button>
                </TiltCard>
              );
            })}
          </div>
        </div>

        {/* ==================== TAB 1: UNIFIED LIVE CUSTOMER FEED DATA ==================== */}
        {activeModule === 'feed' && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#EFECE6] dark:border-[#2E221D] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div
                role="group"
                aria-label="Customer Feed Filter"
                className="inline-flex items-center p-1 rounded-xl bg-[#EFECE6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722] w-full sm:w-fit"
              >
                {(
                  [
                    {
                      id: 'all',
                      label: hi
                        ? `सभी (${feedSummary.totalEntries})`
                        : `All Feed (${feedSummary.totalEntries})`,
                    },
                    {
                      id: 'orders',
                      label: hi
                        ? `ऑर्डर्स (${feedSummary.totalOrders})`
                        : `Orders (${feedSummary.totalOrders})`,
                    },
                    {
                      id: 'bookings',
                      label: hi
                        ? `बुकिंग्स (${feedSummary.totalBookings})`
                        : `Bookings (${feedSummary.totalBookings})`,
                    },
                  ] as { id: FeedFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFeedFilter(tab.id)}
                    className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      feedFilter === tab.id
                        ? 'bg-[#1F1613] dark:bg-amber-600 text-white shadow-xs'
                        : 'text-[#574942] dark:text-[#CFC4BC] hover:text-[#1F1613] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#7A6A62] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      hi
                        ? 'नाम, मोबाइल, आइटम या ID खोजें...'
                        : 'Search name, phone, ID, items...'
                    }
                    className="pl-9 pr-3 py-2 min-h-[40px] w-full sm:w-64 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6]"
                  />
                </div>

                <select
                  value={statusBucket}
                  onChange={(e) => setStatusBucket(e.target.value as FeedStatusBucket)}
                  aria-label={t.statusField}
                  className="px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6]"
                >
                  <option value="all">{hi ? 'सभी स्टेटस' : 'All Status'}</option>
                  <option value="active">{hi ? 'नया / बन रहा है' : 'New / Preparing'}</option>
                  <option value="ready">{hi ? 'तैयार (Ready)' : 'Ready for Dispatch'}</option>
                  <option value="completed">{hi ? 'पूर्ण / डिलीवर' : 'Completed / Delivered'}</option>
                </select>
              </div>
            </div>

            {filteredFeed.length === 0 ? (
              <div className="px-6 py-16 text-center space-y-3">
                <p className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                  {unifiedFeed.length === 0
                    ? hi
                      ? 'अभी तक कोई ग्राहक ऑर्डर या बुकिंग नहीं आई है'
                      : 'No Customer Feed Data Yet'
                    : hi
                      ? 'फ़िल्टर से कोई ग्राहक रिकॉर्ड नहीं मिला'
                      : 'No Matching Customer Records'}
                </p>
                <p className="text-sm text-[#6B5B53] dark:text-[#A99B92] max-w-md mx-auto">
                  {unifiedFeed.length === 0
                    ? hi
                      ? 'जब भी कोई ग्राहक कस्टमर पैनल से मेनू ऑर्डर, क्विक ऑर्डर या केक बुकिंग भेजेगा, वह सीधे यहाँ लाइव दिखाई देगा।'
                      : 'Whenever a customer submits an Order or Cake/Party Booking on the storefront, it appears live here.'
                    : hi
                      ? 'खोज शब्द या फ़िल्टर बदलकर देखें।'
                      : 'Try clearing your search or switching the feed filter.'}
                </p>
                {unifiedFeed.length === 0 && (
                  <button
                    type="button"
                    onClick={onBackToStore}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer mt-2"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{c.customerPanel}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
                {filteredFeed.map((entry) => {
                  const isConfirmingDelete = confirmDeleteId === entry.id;
                  const isOrder = entry.kind === 'order';

                  return (
                    <div key={entry.id} className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                            {isOrder ? (
                              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <Cake className="w-4 h-4 shrink-0" aria-hidden="true" />
                            )}
                            <span>{entry.id}</span>
                          </span>

                          <span className="text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92]">
                            ·{' '}
                            {isOrder
                              ? entry.id.startsWith('BAG-')
                                ? hi
                                  ? 'मेनू बैग ऑर्डर'
                                  : 'Menu Bag Order'
                                : hi
                                  ? 'सीधा ऑर्डर'
                                  : 'Quick Order'
                              : hi
                                ? `पार्टी बुकिंग (${entry.booking.occasion})`
                                : `Party Booking (${entry.booking.occasion})`}
                          </span>

                          <span className="text-xs text-[#7A6A62] dark:text-[#A99B92] tabular-nums">
                            · {entry.timestamp}
                          </span>
                        </div>

                        <p className="text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                          {formatINR(entry.amount)}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-sm">
                        <div className="lg:col-span-5 space-y-1">
                          <p className="font-bold text-base text-[#1F1613] dark:text-[#FAF9F6]">
                            {entry.customerName}
                          </p>
                          <p className="text-xs text-[#574942] dark:text-[#CFC4BC] tabular-nums inline-flex items-center gap-1.5">
                            <Phone
                              className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400"
                              aria-hidden="true"
                            />
                            <a href={`tel:${entry.phone}`} className="hover:underline">
                              {entry.phone}
                            </a>
                          </p>
                          <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] flex items-start gap-1.5">
                            <MapPin
                              className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{entry.address}</span>
                          </p>
                        </div>

                        <div className="lg:col-span-7 space-y-1 bg-[#FAF9F6] dark:bg-[#140F0D] rounded-xl p-3.5 border border-[#EFECE6] dark:border-[#2E221D]">
                          <p className="font-medium text-[#1F1613] dark:text-[#FAF9F6]">
                            {entry.summary}
                          </p>
                          {entry.kind === 'booking' && (
                            <>
                              {entry.booking.cake?.message && (
                                <p className="text-xs text-[#574942] dark:text-[#CFC4BC]">
                                  {hi ? 'केक संदेश:' : 'Cake Message:'} &ldquo;
                                  {entry.booking.cake.message}&rdquo;
                                </p>
                              )}
                              {(entry.booking.cake?.notes || entry.booking.notes) && (
                                <p className="text-xs text-[#6B5B53] dark:text-[#A99B92]">
                                  {[entry.booking.cake?.notes, entry.booking.notes]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFECE6] dark:border-[#2E221D]">
                        <div className="flex flex-wrap items-center gap-3">
                          <select
                            aria-label={`${t.statusField} (${entry.id})`}
                            value={entry.status}
                            onChange={(e) => {
                              if (entry.kind === 'order') {
                                onUpdateOrderStatus(
                                  entry.id,
                                  e.target.value as BakeBotOrderStatus
                                );
                              } else {
                                onUpdateBookingStatus(entry.id, e.target.value as OrderStatus);
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6]"
                          >
                            {(entry.kind === 'order' ? BAKEBOT_ORDER_STATUSES : ORDER_STATUSES).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>

                          {entry.kind === 'booking' && (
                            <div className="inline-flex items-center gap-1.5 text-xs">
                              <span className="text-[#6B5B53] dark:text-[#A99B92] font-semibold">
                                {t.finalAmountField}:
                              </span>
                              <input
                                type="number"
                                min={0}
                                aria-label={`${t.finalAmountField} (${entry.id})`}
                                value={entry.booking.finalAmount || 0}
                                onChange={(e) =>
                                  onUpdateBookingFinalAmount(
                                    entry.id,
                                    Math.max(0, Number(e.target.value) || 0)
                                  )
                                }
                                className="w-24 px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-bold tabular-nums text-[#1F1613] dark:text-[#FAF9F6]"
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={
                              entry.kind === 'booking'
                                ? buildOrderWhatsAppUrl(entry.booking, activeWa)
                                : buildCustomerWhatsAppReply(entry)
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.whatsappBtn}</span>
                          </a>

                          {entry.kind === 'booking' && (
                            <button
                              type="button"
                              onClick={() => setKotBooking(entry.booking)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold hover:border-amber-700 cursor-pointer whitespace-nowrap"
                            >
                              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.printKotBtn}</span>
                            </button>
                          )}

                          {entry.kind === 'booking' && entry.booking.cake?.photo && (
                            <button
                              type="button"
                              onClick={() => setPhotoBooking(entry.booking)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold hover:border-amber-700 cursor-pointer whitespace-nowrap"
                            >
                              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.viewPhotoBtn}</span>
                            </button>
                          )}

                          {isConfirmingDelete ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (entry.kind === 'order') {
                                    onDeleteCustomerOrder(entry.id);
                                  } else {
                                    onDeleteBooking(entry.id);
                                  }
                                  setConfirmDeleteId(null);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800 cursor-pointer whitespace-nowrap"
                              >
                                {t.confirmDeleteBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                              >
                                {t.cancelBtn}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(entry.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 cursor-pointer whitespace-nowrap"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.deleteBtn}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== SAAS MODEL 01: BAKEBOT ORDERS & MENU CONTROL ==================== */}
        {activeModule === 'bakebot' && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-4 sm:p-6">
            <BakeBotDashboard
              embedded
              adminOnly
              t={allText.bakebot}
              language={language}
              orders={customerOrders}
              menu={bakeBotMenu}
              onAddOrder={onAddBakeBotOrder}
              onUpdateOrderStatus={onUpdateOrderStatus}
              onClearOrders={onClearCustomerOrders}
              onUpdateMenu={onUpdateBakeBotMenu}
              onBackToStore={onBackToStore}
            />
          </div>
        )}

        {/* ==================== SAAS MODEL 02: FRESHTRACK INVENTORY & WASTE ==================== */}
        {activeModule === 'freshtrack' && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-4 sm:p-6">
            <FreshTrackSection
              embedded
              t={allText.freshtrack}
              language={language}
              items={freshTrackItems}
              onRecordSale={onRecordFreshTrackSale}
              onAddPrepBatch={onAddFreshTrackPrep}
              onResetBatches={onResetFreshTrackBatches}
              onOpenBakeBot={() => setActiveModule('bakebot')}
            />
          </div>
        )}

        {/* ==================== SAAS MODEL 03: OCCASION STOCK CONTROL ==================== */}
        {activeModule === 'occasion' && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-4 sm:p-6">
            <OccasionFinderSection
              embedded
              panelRole="owner"
              t={allText.occasionFinder}
              language={language}
              state={occasionFinderState}
              defaultWaNumber={settings.waNumber}
              onUpdateState={onUpdateOccasionFinderState}
              onResetDemo={onResetOccasionFinderDemo}
              onAddToBag={onAddToBag}
              onShowToast={onShowToast}
            />
          </div>
        )}

        {/* ==================== SAAS MODEL 04: LOCALLOYAL CUSTOMER CRM ==================== */}
        {activeModule === 'localloyal' && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-4 sm:p-6">
            <LocalLoyalSection
              embedded
              t={allText.localloyal}
              language={language}
              customers={loyalCustomers}
              onRecordCheckIn={onRecordLocalLoyalCheckIn}
              onMarkOfferSent={onMarkLocalLoyalOfferSent}
              onResetDemo={onResetLocalLoyalDemo}
            />
          </div>
        )}

        {/* ==================== SAAS MODEL 05: QUICKROUTE DELIVERY DISPATCHER ==================== */}
        {activeModule === 'quickroute' && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-4 sm:p-6">
            <QuickRouteSection
              embedded
              t={allText.quickroute}
              language={language}
              orders={quickRouteOrders}
              onCreateTicket={onCreateQuickRouteTicket}
              onAutoAssignRider={onAutoAssignQuickRouteRider}
              onAssignRider={onAssignQuickRouteRider}
              onUpdateStatus={onUpdateQuickRouteStatus}
              onMarkAlertSent={onMarkQuickRouteAlertSent}
              onResetQueue={onResetQuickRouteQueue}
            />
          </div>
        )}

        {/* ==================== SAAS MODEL 06: PARTYPILOT BOOKINGS & KOT ==================== */}
        {activeModule === 'partypilot' && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFECE6] dark:border-[#2E221D] pb-4">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400">
                  {t.partypilotTag}
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#1F1613] dark:text-[#FAF9F6] mt-0.5">
                  {t.ordersTitle}
                </h2>
              </div>
              <span className="text-sm font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                {bookings.length} {hi ? 'बुकिंग्स' : 'bookings'}
              </span>
            </div>

            {bookings.length === 0 ? (
              <p className="text-sm text-[#6B5B53] dark:text-[#A99B92] py-8 text-center">
                {t.noOrders}
              </p>
            ) : (
              <div className="divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
                {bookings.map((order) => (
                  <div key={order.id} className="py-4 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-mono text-sm font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                          {order.id}
                        </span>
                        <span className="font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                          {order.name}
                        </span>
                        <span className="text-xs text-[#6B5B53] dark:text-[#A99B92]">
                          · {order.occasion} · {order.date} ({order.time})
                        </span>
                      </div>
                      <span className="text-sm font-bold tabular-nums">
                        {formatINR(order.finalAmount || order.estimate || 0)}
                      </span>
                    </div>
                    <p className="text-sm text-[#574942] dark:text-[#CFC4BC]">
                      {formatOrderSummary(order)}
                      {order.cake?.message ? ` · "${order.cake.message}"` : ''}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          onUpdateBookingStatus(order.id, e.target.value as OrderStatus)
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <a
                        href={buildOrderWhatsAppUrl(order, activeWa)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.whatsappBtn}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setKotBooking(order)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.printKotBtn}</span>
                      </button>
                      {order.cake?.photo && (
                        <button
                          type="button"
                          onClick={() => setPhotoBooking(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.viewPhotoBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* KOT Print Modal */}
      {kotBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140E0C]/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kot-modal-title"
        >
          <div className="w-full max-w-md bg-white text-[#1F1613] rounded-2xl border border-[#E6E0D8] shadow-2xl overflow-hidden">
            <div id="kot-print-sheet" className="p-6 space-y-3 text-sm">
              <div className="border-b border-dashed border-[#C7BEB5] pb-3">
                <p className="font-serif text-lg font-bold">{STORE_INFO.brandFull}</p>
                <p
                  id="kot-modal-title"
                  className="text-xs uppercase tracking-wider font-semibold text-[#6B5B53]"
                >
                  {t.kotTitle}
                </p>
              </div>
              <p className="tabular-nums">
                <strong>Order:</strong> {kotBooking.id}
              </p>
              <p>
                <strong>Customer:</strong> {kotBooking.name} ({kotBooking.phone})
              </p>
              <p>
                <strong>Items:</strong> {formatOrderSummary(kotBooking)}
              </p>
              <p>
                <strong>Cake Message:</strong> {kotBooking.cake?.message || '—'}
              </p>
              <p>
                <strong>Instructions:</strong> {kotBooking.cake?.notes || kotBooking.notes || '—'}
              </p>
              <p className="tabular-nums">
                <strong>Schedule:</strong> {kotBooking.fulfillment} · {kotBooking.date} ·{' '}
                {kotBooking.time}
              </p>
              <p>
                <strong>Address:</strong> {kotBooking.address}
              </p>
            </div>

            <div className="no-print px-6 py-4 bg-[#FAF9F6] border-t border-[#E6E0D8] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setKotBooking(null)}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-[#574942] hover:text-[#1F1613] cursor-pointer"
              >
                {t.closeBtn}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1F1613] text-white text-sm font-semibold hover:bg-[#3A2923] cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{t.printNowBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reference Cake Photo Lightbox */}
      {photoBooking?.cake?.photo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140E0C]/80 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Cake reference photo"
          onClick={() => setPhotoBooking(null)}
        >
          <div
            className="relative max-w-lg w-full bg-white dark:bg-[#1E1613] rounded-2xl p-4 border border-[#E6E0D8] dark:border-[#342722]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-3">
              <p className="font-semibold text-sm text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {photoBooking.id} · {photoBooking.name}
              </p>
              <button
                type="button"
                onClick={() => setPhotoBooking(null)}
                aria-label={t.closeBtn}
                className="p-1.5 rounded-lg text-[#574942] dark:text-[#CFC4BC] hover:bg-[#EFECE6] dark:hover:bg-[#2A1F1B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={photoBooking.cake.photo}
              alt={`Cake reference for ${photoBooking.name}`}
              className="w-full max-h-[70vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
