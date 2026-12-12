import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bike,
  Bot,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  PackageCheck,
  ParkingCircle,
  RotateCcw,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import {
  BakeBotCartItem,
  BakeBotMenuItem,
  BakeBotOrder,
  BotState,
} from '../data/bakebot';
import {
  computeFreshTrackForecast,
  FreshTrackCategory,
  FreshTrackItem,
} from '../data/freshtrack';
import {
  getUnlockedReward,
  LOYAL_PAYMENT_METHODS,
  LOYAL_VISIT_MODES,
  LOYALTY_REWARD_TIERS,
  LocalLoyalCustomer,
  LoyalPaymentMethod,
  LoyalVisitMode,
} from '../data/localloyal';
import { formatINR } from '../data/partypilot';
import {
  findRiderById,
  findZoneById,
  QUICKROUTE_FULFILLMENTS,
  QUICKROUTE_ZONES,
  QuickRouteFulfillment,
  QuickRouteOrder,
} from '../data/quickroute';
import { Language, LocalizedContent } from '../data/translations';
import { TiltCard } from './TiltCard';

type CustomerTab = 'orderbot' | 'freshcounter' | 'rewards' | 'tracker';
type CategoryFilter = 'all' | FreshTrackCategory;

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  timestamp: string;
  kind: 'text' | 'menu' | 'summary' | 'payment' | 'receipt';
  text?: string;
  menuSnapshot?: BakeBotMenuItem[];
  summaryData?: {
    items: BakeBotCartItem[];
    total: number;
    customerName: string;
    phone: string;
    address: string;
  };
  paymentData?: {
    total: number;
    paid: boolean;
    orderId?: string;
  };
  receiptOrderId?: string;
}

interface CustomerSaasHubProps {
  allText: LocalizedContent;
  language: Language;
  waNumber: string;
  onAddToBag: (itemLabel: string) => void;
  onShowToast: (msg: string) => void;
  // Model 01: BakeBot (Customer Self-Ordering -> Admin Live Orders)
  bakeBotOrders: BakeBotOrder[];
  bakeBotMenu: BakeBotMenuItem[];
  onAddBakeBotOrder: (order: BakeBotOrder) => void;
  // Model 02: FreshTrack (Customer Counter Stock View)
  freshTrackItems: FreshTrackItem[];
  // Model 04: LocalLoyal (Customer Points Lookup & Self Check-in -> Admin CRM)
  loyalCustomers: LocalLoyalCustomer[];
  onRecordLocalLoyalCheckIn: (payload: {
    name: string;
    phone: string;
    billAmount: number;
    visitMode: LoyalVisitMode;
    paymentMethod: LoyalPaymentMethod;
  }) => void;
  // Model 05: QuickRoute (Customer Order Tracking & Express Request -> Admin Dispatch)
  quickRouteOrders: QuickRouteOrder[];
  onCreateQuickRouteTicket: (payload: {
    customerName: string;
    phone: string;
    itemsSummary: string;
    amount: number;
    fulfillment: QuickRouteFulfillment;
    zoneId: string;
  }) => string;
}

function getCurrentTimestamp(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function CustomerSaasHub({
  allText,
  language,
  waNumber,
  onAddToBag,
  onShowToast,
  bakeBotOrders,
  bakeBotMenu,
  onAddBakeBotOrder,
  freshTrackItems,
  loyalCustomers,
  onRecordLocalLoyalCheckIn,
  quickRouteOrders,
  onCreateQuickRouteTicket,
}: CustomerSaasHubProps) {
  const t = allText.customerHub;
  const botText = allText.bakebot;
  const freshText = allText.freshtrack;
  const loyalText = allText.localloyal;
  const routeText = allText.quickroute;

  const activeWa = waNumber.replace(/\D/g, '') || '919917619695';

  const [activeTab, setActiveTab] = useState<CustomerTab>('orderbot');

  // ==================== TAB 1: CUSTOMER ORDER BOT ====================
  const [botState, setBotState] = useState<BotState>('START');
  const [botCart, setBotCart] = useState<BakeBotCartItem[]>([]);
  const [botCustName, setBotCustName] = useState('');
  const [botCustPhone, setBotCustPhone] = useState('');
  const [botCustAddress, setBotCustAddress] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionBotOrderIds, setSessionBotOrderIds] = useState<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'cust-welcome-1',
      sender: 'bot',
      timestamp: getCurrentTimestamp(),
      kind: 'text',
      text: botText.simWelcome,
    },
  ]);
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      botState === 'START' &&
      messages.length === 1 &&
      messages[0]?.id.startsWith('cust-welcome') &&
      messages[0].text !== botText.simWelcome
    ) {
      setMessages([
        {
          id: messages[0].id,
          sender: 'bot',
          timestamp: messages[0].timestamp,
          kind: 'text',
          text: botText.simWelcome,
        },
      ]);
    }
  }, [botText.simWelcome, botState, messages]);

  useEffect(() => {
    const el = chatBodyRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isTyping]);

  const mySessionBotOrders = useMemo(
    () => bakeBotOrders.filter((o) => sessionBotOrderIds.includes(o.id)),
    [bakeBotOrders, sessionBotOrderIds]
  );

  const appendBotReply = (newMessages: Omit<ChatMessage, 'id' | 'timestamp' | 'sender'>[]) => {
    setIsTyping(true);
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    typingTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      const ts = getCurrentTimestamp();
      setMessages((prev) => [
        ...prev,
        ...newMessages.map((msg, idx) => ({
          ...msg,
          id: `cbot-${Date.now()}-${idx}`,
          sender: 'bot' as const,
          timestamp: ts,
        })),
      ]);
    }, 450);
  };

  const resetCustomerBot = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTyping(false);
    setBotState('START');
    setBotCart([]);
    setBotCustName('');
    setBotCustPhone('');
    setBotCustAddress('');
    setChatInput('');
    setMessages([
      {
        id: `cust-welcome-${Date.now()}`,
        sender: 'bot',
        timestamp: getCurrentTimestamp(),
        kind: 'text',
        text: botText.simWelcome,
      },
    ]);
  };

  const processUserMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    setMessages((prev) => [
      ...prev,
      {
        id: `cuser-${Date.now()}`,
        sender: 'user',
        timestamp: getCurrentTimestamp(),
        kind: 'text',
        text,
      },
    ]);
    setChatInput('');

    const lower = text.toLowerCase();

    if (lower === 'cancel' || lower === 'reset') {
      setBotState('START');
      setBotCart([]);
      setBotCustName('');
      setBotCustPhone('');
      setBotCustAddress('');
      appendBotReply([{ kind: 'text', text: botText.simOrderCancelled }]);
      return;
    }

    if (botState === 'START') {
      if (lower === 'hi' || lower === 'hello' || lower === 'menu' || lower === 'start') {
        setBotState('SELECTING');
        appendBotReply([{ kind: 'menu', menuSnapshot: bakeBotMenu }]);
      } else {
        appendBotReply([{ kind: 'text', text: botText.simPromptStart }]);
      }
      return;
    }

    if (botState === 'SELECTING') {
      if (lower === 'done') {
        if (botCart.length === 0) {
          appendBotReply([{ kind: 'text', text: botText.simEmptyCart }]);
        } else {
          setBotState('ASK_NAME');
          appendBotReply([{ kind: 'text', text: botText.simAskName }]);
        }
        return;
      }

      const matchedItem = bakeBotMenu.find((item) => item.id === text);
      if (matchedItem) {
        if (!matchedItem.available) {
          appendBotReply([{ kind: 'text', text: botText.simOutOfStock }]);
          return;
        }
        const displayName = language === 'hi' ? matchedItem.nameHi : matchedItem.name;
        const existing = botCart.find((c) => c.id === matchedItem.id);
        const nextCart = existing
          ? botCart.map((c) => (c.id === matchedItem.id ? { ...c, qty: c.qty + 1 } : c))
          : [...botCart, { id: matchedItem.id, name: displayName, price: matchedItem.price, qty: 1 }];
        setBotCart(nextCart);
        const runningTotal = nextCart.reduce((sum, i) => sum + i.price * i.qty, 0);
        const totalQty = nextCart.reduce((sum, i) => sum + i.qty, 0);
        appendBotReply([
          {
            kind: 'text',
            text: `${displayName} (₹${matchedItem.price}) ${botText.simAddedSuffix} [${totalQty} · ₹${runningTotal}]`,
          },
        ]);
      } else {
        appendBotReply([{ kind: 'text', text: botText.simInvalidChoice }]);
      }
      return;
    }

    if (botState === 'ASK_NAME') {
      setBotCustName(text);
      setBotState('ASK_PHONE');
      appendBotReply([{ kind: 'text', text: botText.simAskPhone }]);
      return;
    }

    if (botState === 'ASK_PHONE') {
      const digits = text.replace(/\D/g, '');
      if (digits.length < 8 || digits.length > 15) {
        appendBotReply([{ kind: 'text', text: botText.simInvalidPhone }]);
        return;
      }
      setBotCustPhone(digits);
      setBotState('ASK_ADDRESS');
      appendBotReply([{ kind: 'text', text: botText.simAskAddress }]);
      return;
    }

    if (botState === 'ASK_ADDRESS') {
      setBotCustAddress(text);
      setBotState('CONFIRMING');
      const total = botCart.reduce((sum, item) => sum + item.price * item.qty, 0);
      appendBotReply([
        {
          kind: 'summary',
          summaryData: {
            items: botCart,
            total,
            customerName: botCustName,
            phone: botCustPhone,
            address: text,
          },
        },
      ]);
      return;
    }

    if (botState === 'CONFIRMING') {
      if (lower === 'yes' || lower === 'y' || lower === 'ok' || lower === 'haan') {
        const total = botCart.reduce((sum, item) => sum + item.price * item.qty, 0);
        setBotState('AWAITING_PAYMENT');
        appendBotReply([
          {
            kind: 'payment',
            paymentData: { total, paid: false },
          },
        ]);
      } else {
        appendBotReply([{ kind: 'text', text: botText.simConfirmPrompt }]);
      }
      return;
    }

    if (botState === 'AWAITING_PAYMENT') {
      appendBotReply([{ kind: 'text', text: botText.simPaymentIntro }]);
    }
  };

  const handleCompleteBotPayment = (messageId: string, amount: number) => {
    const newOrderId = `BB-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: BakeBotOrder = {
      id: newOrderId,
      customerName: botCustName || 'Guest Customer',
      phone: botCustPhone || '9917619695',
      address: botCustAddress || 'Patel Nagar, Kashipur',
      items: botCart,
      total: amount,
      status: 'Paid & Confirmed',
      createdAt: getCurrentTimestamp(),
    };

    onAddBakeBotOrder(newOrder);
    setSessionBotOrderIds((prev) => [newOrderId, ...prev]);

    setMessages((prev) => [
      ...prev.map((m) =>
        m.id === messageId && m.paymentData
          ? { ...m, paymentData: { ...m.paymentData, paid: true, orderId: newOrderId } }
          : m
      ),
      {
        id: `creceipt-${Date.now()}`,
        sender: 'bot',
        timestamp: getCurrentTimestamp(),
        kind: 'receipt',
        receiptOrderId: newOrderId,
      },
    ]);

    setBotState('START');
    setBotCart([]);
    setBotCustName('');
    setBotCustPhone('');
    setBotCustAddress('');
  };

  const quickBotChips = useMemo(() => {
    if (botState === 'START') return ['Hi'];
    if (botState === 'SELECTING') {
      const availIds = bakeBotMenu
        .filter((m) => m.available)
        .slice(0, 4)
        .map((m) => m.id);
      return [...availIds, 'Done'];
    }
    if (botState === 'ASK_ADDRESS') return ['Counter Pickup', 'Patel Nagar, Kashipur'];
    if (botState === 'CONFIRMING') return ['YES', 'Cancel'];
    return [];
  }, [botState, bakeBotMenu]);

  // ==================== TAB 2: FRESH COUNTER LIVE ====================
  const [freshCategory, setFreshCategory] = useState<CategoryFilter>('all');

  const filteredFreshItems = useMemo(() => {
    if (freshCategory === 'all') return freshTrackItems;
    return freshTrackItems.filter((item) => item.category === freshCategory);
  }, [freshTrackItems, freshCategory]);

  const freshCategories: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: freshText.allCategories },
    { id: 'bakery', label: freshText.catBakery },
    { id: 'breads', label: freshText.catBreads },
    { id: 'savory', label: freshText.catSavory },
    { id: 'beverages', label: freshText.catBeverages },
  ];

  // ==================== TAB 3: CUSTOMER REWARDS WALLET ====================
  const [lookupPhone, setLookupPhone] = useState('9837012345');
  const [searchedPhone, setSearchedPhone] = useState('9837012345');

  const [joinName, setJoinName] = useState('');
  const [joinPhone, setJoinPhone] = useState('');
  const [joinBill, setJoinBill] = useState('200');
  const [joinVisitMode, setJoinVisitMode] = useState<LoyalVisitMode>('In-store Shopping');
  const [joinPayment, setJoinPayment] = useState<LoyalPaymentMethod>('NFC Mobile Payment');
  const [joinFeedback, setJoinFeedback] = useState<{ text: string; isError?: boolean } | null>(
    null
  );

  const matchedCustomer = useMemo(() => {
    const cleaned = searchedPhone.replace(/\D/g, '');
    if (cleaned.length < 6) return null;
    return (
      loyalCustomers.find((c) => {
        const custDigits = c.phone.replace(/\D/g, '');
        return custDigits === cleaned || custDigits.endsWith(cleaned);
      }) || null
    );
  }, [loyalCustomers, searchedPhone]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchedPhone(lookupPhone);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = joinName.trim();
    const cleanedPhone = joinPhone.replace(/\D/g, '');
    const billAmount = Math.floor(Number(joinBill) || 0);

    if (!trimmedName || cleanedPhone.length < 8 || cleanedPhone.length > 15) {
      setJoinFeedback({ text: loyalText.errNamePhone, isError: true });
      return;
    }
    if (billAmount < 10) {
      setJoinFeedback({ text: loyalText.errBill, isError: true });
      return;
    }

    onRecordLocalLoyalCheckIn({
      name: trimmedName,
      phone: cleanedPhone,
      billAmount,
      visitMode: joinVisitMode,
      paymentMethod: joinPayment,
    });

    setLookupPhone(cleanedPhone);
    setSearchedPhone(cleanedPhone);
    setJoinFeedback({ text: t.loyaltyJoinedToast });
    setJoinName('');
    setJoinPhone('');
  };

  // ==================== TAB 4: TRACK ORDER & EXPRESS REQUEST ====================
  const [trackQuery, setTrackQuery] = useState('QR-401');
  const [activeTrackQuery, setActiveTrackQuery] = useState('QR-401');

  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqFulfillment, setReqFulfillment] =
    useState<QuickRouteFulfillment>('Delivery Available');
  const [reqZoneId, setReqZoneId] = useState('patel-nagar');
  const [reqItems, setReqItems] = useState('');
  const [reqFeedback, setReqFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  const trackedOrders = useMemo(() => {
    const q = activeTrackQuery.trim().toLowerCase();
    if (!q) return [];
    return quickRouteOrders.filter((o) => {
      const idMatch = o.id.toLowerCase() === q;
      const phoneDigits = q.replace(/\D/g, '');
      const phoneMatch =
        phoneDigits.length >= 6 && o.phone.replace(/\D/g, '').includes(phoneDigits);
      return idMatch || phoneMatch;
    });
  }, [quickRouteOrders, activeTrackQuery]);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveTrackQuery(trackQuery);
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = reqName.trim();
    const cleanedPhone = reqPhone.replace(/\D/g, '');
    const cleanedItems = reqItems.trim();

    if (!cleanedName || cleanedPhone.length < 8 || cleanedPhone.length > 15) {
      setReqFeedback({ text: routeText.errNamePhone, isError: true });
      return;
    }
    if (!cleanedItems) {
      setReqFeedback({ text: routeText.errItems, isError: true });
      return;
    }

    const createdId = onCreateQuickRouteTicket({
      customerName: cleanedName,
      phone: cleanedPhone,
      itemsSummary: cleanedItems,
      amount: 0,
      fulfillment: reqFulfillment,
      zoneId: reqFulfillment === 'Delivery Available' ? reqZoneId : 'store-counter',
    });

    setTrackQuery(createdId);
    setActiveTrackQuery(createdId);
    setReqFeedback({ text: `${t.requestSuccessPrefix} ${createdId}` });
    setReqName('');
    setReqPhone('');
    setReqItems('');
  };

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500';

  const tabs: { id: CustomerTab; label: string; Icon: typeof Bot }[] = [
    { id: 'orderbot', label: t.tabOrderBot, Icon: Bot },
    { id: 'freshcounter', label: t.tabFreshCounter, Icon: PackageCheck },
    { id: 'rewards', label: t.tabLoyalty, Icon: Award },
    { id: 'tracker', label: t.tabTracker, Icon: Navigation },
  ];

  return (
    <section
      id="customer-services"
      className="py-16 lg:py-24 bg-[#F5F1EB] dark:bg-[#17110F] border-b border-[#E6E0D8] dark:border-[#2E221D] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header & 4-Tab Self-Service Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400 mb-2">
              {t.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1613] dark:text-[#FAF9F6] text-balance">
              {t.heading}
            </h2>
            <p className="mt-3 text-base text-[#574942] dark:text-[#CFC4BC] leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.heading}
            className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1.5 rounded-xl bg-[#EAE4DC] dark:bg-[#120D0B] border border-[#DCD4CA] dark:border-[#342722] shrink-0"
          >
            {tabs.map((tab) => {
              const Icon = tab.Icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#1F1613] dark:bg-amber-600 text-white shadow-xs'
                      : 'text-[#574942] dark:text-[#CFC4BC] hover:text-[#1F1613] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ==================== TAB 1: CUSTOMER ORDER BOT ==================== */}
        {activeTab === 'orderbot' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start perspective-stage">
            {/* Interactive Customer Order Chat */}
            <div className="xl:col-span-7 surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden flex flex-col h-[520px] sm:h-[580px]">
              <div className="bg-[#0F6E5C] dark:bg-[#0B4F43] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{t.botPanelTitle}</p>
                  <p className="text-xs text-emerald-100 truncate">
                    {isTyping ? botText.simTyping : t.botPanelDesc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetCustomerBot}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{botText.simResetChat}</span>
                </button>
              </div>

              <div
                ref={chatBodyRef}
                className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#EFEAE2] dark:bg-[#111918]"
              >
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm shadow-xs border ${
                          isUser
                            ? 'bg-[#DCF8C6] dark:bg-[#144D37] text-[#1F1613] dark:text-[#FAF9F6] border-[#C5E8AD] dark:border-[#1E6A4C]'
                            : 'bg-white dark:bg-[#1E1613] text-[#1F1613] dark:text-[#FAF9F6] border-[#E6E0D8] dark:border-[#342722]'
                        }`}
                      >
                        {msg.kind === 'text' && (
                          <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>
                        )}

                        {msg.kind === 'menu' && msg.menuSnapshot && (
                          <div className="space-y-2">
                            <p className="font-bold text-[#1F1613] dark:text-amber-300">
                              {botText.simMenuHeader}
                            </p>
                            <ul className="space-y-1 text-xs divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
                              {msg.menuSnapshot.map((item) => (
                                <li
                                  key={item.id}
                                  className={`pt-1 flex items-center justify-between gap-4 ${
                                    item.available ? '' : 'opacity-45 line-through'
                                  }`}
                                >
                                  <span>
                                    <span className="font-semibold tabular-nums">{item.id}.</span>{' '}
                                    {language === 'hi' ? item.nameHi : item.name}
                                  </span>
                                  <span className="font-semibold tabular-nums shrink-0">
                                    ₹{item.price}
                                  </span>
                                </li>
                              ))}
                            </ul>
                            <p className="text-xs text-[#574942] dark:text-[#CFC4BC] pt-1">
                              {botText.simMenuFooter}
                            </p>
                          </div>
                        )}

                        {msg.kind === 'summary' && msg.summaryData && (
                          <div className="space-y-2">
                            <p className="font-bold text-[#1F1613] dark:text-amber-300">
                              {botText.simSummaryTitle}
                            </p>
                            <div className="space-y-1 text-xs border-y border-[#EFECE6] dark:border-[#2E221D] py-2">
                              {msg.summaryData.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between gap-3 tabular-nums"
                                >
                                  <span>
                                    {item.name} × {item.qty}
                                  </span>
                                  <span className="font-semibold">
                                    ₹{item.price * item.qty}
                                  </span>
                                </div>
                              ))}
                            </div>
                            <p className="text-sm font-bold tabular-nums flex items-center justify-between">
                              <span>{botText.simTotalLabel}:</span>
                              <span>{formatINR(msg.summaryData.total)}</span>
                            </p>
                            <p className="text-xs text-[#574942] dark:text-[#CFC4BC]">
                              {botText.simDeliverTo}: {msg.summaryData.address} (
                              {msg.summaryData.customerName})
                            </p>
                            <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                              {botText.simConfirmPrompt}
                            </p>
                          </div>
                        )}

                        {msg.kind === 'payment' && msg.paymentData && (
                          <div className="space-y-2.5">
                            <p className="text-sm">{botText.simPaymentIntro}</p>
                            {msg.paymentData.paid ? (
                              <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 tabular-nums">
                                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                                <span>
                                  {botText.simPaidBadge} · {msg.paymentData.orderId} (
                                  {formatINR(msg.paymentData.total)})
                                </span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCompleteBotPayment(msg.id, msg.paymentData!.total)
                                }
                                className="w-full py-2.5 px-4 min-h-[40px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold transition-colors cursor-pointer tabular-nums"
                              >
                                {botText.simPayNowBtn} · {formatINR(msg.paymentData.total)}
                              </button>
                            )}
                          </div>
                        )}

                        {msg.kind === 'receipt' && (
                          <div className="space-y-1">
                            <p className="font-bold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>
                                {botText.simReceiptTitle} ({msg.receiptOrderId})
                              </span>
                            </p>
                            <p className="text-xs text-[#574942] dark:text-[#CFC4BC]">
                              {botText.simReceiptBody}
                            </p>
                          </div>
                        )}

                        <p className="mt-1 text-[10px] text-right text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                          {msg.timestamp}
                        </p>
                      </div>
                    </div>
                  );
                })}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white dark:bg-[#1E1613] border border-[#E6E0D8] dark:border-[#342722] rounded-xl px-3.5 py-2 text-xs font-medium text-[#6B5B53] dark:text-[#A99B92]">
                      {botText.simTyping}
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-[#E6E0D8] dark:border-[#342722] bg-[#FAF9F6] dark:bg-[#16100E] p-3 space-y-2 shrink-0">
                {quickBotChips.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {quickBotChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => processUserMessage(chip)}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#241B17] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-600 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    processUserMessage(chatInput);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={botText.simInputPlaceholder}
                    className={`${inputClass} flex-1`}
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="w-10 h-10 rounded-xl bg-[#0F6E5C] hover:bg-[#0B5547] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Customer's Own Orders & Live Menu Reference */}
            <div className="xl:col-span-5 space-y-6">
              <TiltCard
                maxTilt={3}
                interactiveScale={false}
                className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                    {t.botMyOrdersTitle}
                  </h3>
                  <span className="text-xs font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                    {mySessionBotOrders.length}
                  </span>
                </div>

                {mySessionBotOrders.length === 0 ? (
                  <p className="text-sm text-[#6B5B53] dark:text-[#A99B92] py-4">
                    {t.botMyOrdersEmpty}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {mySessionBotOrders.map((order) => (
                      <div
                        key={order.id}
                        className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                            {order.id}
                          </span>
                          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#574942] dark:text-[#CFC4BC]">
                          {order.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-sm font-bold tabular-nums">
                            {formatINR(order.total)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setTrackQuery(order.id);
                              setActiveTrackQuery(order.id);
                              setActiveTab('tracker');
                            }}
                            className="text-xs font-semibold text-amber-800 dark:text-amber-400 hover:underline cursor-pointer"
                          >
                            {t.botTrackThisBtn}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] pt-2 border-t border-[#EFECE6] dark:border-[#2E221D]">
                  {t.botQuickTapHint}
                </p>
              </TiltCard>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: FRESH COUNTER LIVE (CUSTOMER FRESHTRACK) ==================== */}
        {activeTab === 'freshcounter' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                  {t.freshTitle}
                </h3>
                <p className="text-sm text-[#574942] dark:text-[#CFC4BC] mt-1">
                  {t.freshSubtitle}
                </p>
              </div>

              <div
                role="group"
                aria-label={freshText.allCategories}
                className="flex items-center gap-1 p-1 rounded-xl bg-[#EAE4DC] dark:bg-[#120D0B] border border-[#DCD4CA] dark:border-[#342722] w-full md:w-fit overflow-x-auto"
              >
                {freshCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFreshCategory(cat.id)}
                    className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      freshCategory === cat.id
                        ? 'bg-white dark:bg-[#2A1F1B] text-[#1F1613] dark:text-[#FAF9F6] shadow-xs'
                        : 'text-[#574942] dark:text-[#B5A89F] hover:text-[#1F1613] dark:hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-stage">
              {filteredFreshItems.map((item) => {
                const forecast = computeFreshTrackForecast(item);
                const displayName = language === 'hi' ? item.nameHi : item.name;
                const leftCount = forecast.remaining;
                const isSoldOut = leftCount <= 0;
                const isLow = leftCount > 0 && leftCount <= 5;

                return (
                  <TiltCard
                    key={item.id}
                    maxTilt={6}
                    className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <span className="text-[#7A6A62] dark:text-[#A99B92]">
                          {t.freshShelfNote}:{' '}
                          {item.shelfLifeHours >= 48
                            ? `${Math.round(item.shelfLifeHours / 24)}d`
                            : `${item.shelfLifeHours} ${freshText.hoursSuffix}`}
                        </span>
                        {isSoldOut ? (
                          <span className="text-red-700 dark:text-red-400 shrink-0">
                            {t.freshSoldOutLabel}
                          </span>
                        ) : isLow ? (
                          <span className="text-amber-800 dark:text-amber-400 tabular-nums shrink-0">
                            {t.freshLowLabel} · {leftCount} {freshText.pcsUnit}
                          </span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                            {t.freshAvailableLabel} · {leftCount} {freshText.pcsUnit}
                          </span>
                        )}
                      </div>

                      <h4 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6] leading-snug">
                        {displayName}
                      </h4>
                    </div>

                    <div className="pt-3 border-t border-[#EFECE6] dark:border-[#2E221D] flex items-center justify-between gap-3">
                      <span className="text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                        {formatINR(item.unitPrice)}
                      </span>
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => onAddToBag(`${displayName} (${formatINR(item.unitPrice)})`)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-xs sm:text-sm font-semibold hover:bg-amber-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.freshAddBagBtn}</span>
                      </button>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: MY REWARDS (CUSTOMER LOCALLOYAL) ==================== */}
        {activeTab === 'rewards' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start perspective-stage">
            {/* Left: Lookup Single Customer's Points & Free Reward */}
            <div className="xl:col-span-6">
              <TiltCard
                maxTilt={3}
                interactiveScale={false}
                className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6 space-y-5"
              >
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                    {t.loyaltyLookupTitle}
                  </h3>
                  <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-1">
                    {t.loyaltyLookupDesc}
                  </p>
                </div>

                <form onSubmit={handleLookupSubmit} className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-[#7A6A62] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="tel"
                      value={lookupPhone}
                      onChange={(e) => setLookupPhone(e.target.value)}
                      placeholder={t.loyaltyPhonePlaceholder}
                      className="pl-9 pr-3 py-2.5 min-h-[42px] w-full rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm tabular-nums text-[#1F1613] dark:text-[#FAF9F6]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 min-h-[42px] rounded-xl bg-[#1F1613] dark:bg-amber-600 text-white text-sm font-semibold hover:bg-[#3A2923] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.loyaltyCheckBtn}
                  </button>
                </form>

                {/* Sample Phone Quick Test Buttons */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#7A6A62] dark:text-[#A99B92]">{t.loyaltySampleLabel}</span>
                  {['9837012345', '9756098765', '9412055432'].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setLookupPhone(sample);
                        setSearchedPhone(sample);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] font-mono tabular-nums font-semibold hover:border-amber-700 cursor-pointer"
                    >
                      {sample}
                    </button>
                  ))}
                </div>

                {/* Single Customer Reward Card */}
                {matchedCustomer ? (
                  (() => {
                    const reward = getUnlockedReward(matchedCustomer.points);
                    const nextTier = LOYALTY_REWARD_TIERS.slice()
                      .reverse()
                      .find((tier) => tier.threshold > matchedCustomer.points);
                    const waClaimText =
                      language === 'hi'
                        ? `नमस्ते देविदास बेकर्स! मैं ${matchedCustomer.name} (${matchedCustomer.phone}) अपना लॉयल्टी ऑफर क्लेम करना चाहता/चाहती हूँ। मेरे पास ${matchedCustomer.points} पॉइंट्स हैं।`
                        : `Hi Devidass Bakers! I am ${matchedCustomer.name} (${matchedCustomer.phone}) with ${matchedCustomer.points} points, and would like to claim my loyalty reward.`;

                    return (
                      <div className="p-5 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722] space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                              {matchedCustomer.id} · {matchedCustomer.lastVisitMode}
                            </p>
                            <h4 className="font-serif text-2xl font-bold text-[#1F1613] dark:text-[#FAF9F6] mt-0.5">
                              {matchedCustomer.name}
                            </h4>
                          </div>
                          <Sparkles
                            className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#EFECE6] dark:border-[#2E221D]">
                          <div>
                            <p className="text-xs text-[#7A6A62] dark:text-[#A99B92]">
                              {t.loyaltyPointsLabel}
                            </p>
                            <p className="text-2xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                              {matchedCustomer.points} {loyalText.ptsLabel}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-[#7A6A62] dark:text-[#A99B92]">
                              {t.loyaltyVisitsLabel}
                            </p>
                            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                              {matchedCustomer.visits}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#EFECE6] dark:border-[#2E221D] space-y-1.5">
                          <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                            {t.loyaltyUnlockedLabel}
                          </p>
                          <p className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                            {reward
                              ? language === 'hi'
                                ? reward.titleHi
                                : reward.titleEn
                              : loyalText.noRewardYet}
                          </p>
                          {nextTier && (
                            <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                              {t.loyaltyNextTierLabel}:{' '}
                              <strong>{nextTier.threshold - matchedCustomer.points}</strong> (
                              {language === 'hi' ? nextTier.titleHi : nextTier.titleEn})
                            </p>
                          )}
                        </div>

                        {reward && (
                          <a
                            href={`https://wa.me/${activeWa}?text=${encodeURIComponent(waClaimText)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[42px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                          >
                            <MessageCircle className="w-4 h-4" aria-hidden="true" />
                            <span>{t.loyaltyClaimWaBtn}</span>
                          </a>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <p className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722] text-sm text-[#574942] dark:text-[#CFC4BC]">
                    {t.loyaltyNotFound}
                  </p>
                )}
              </TiltCard>
            </div>

            {/* Right: Self Check-In & Register Visit -> Saved in Admin LocalLoyal CRM */}
            <div className="xl:col-span-6">
              <TiltCard
                maxTilt={3}
                interactiveScale={false}
                className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6"
              >
                <form onSubmit={handleJoinSubmit} className="space-y-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                      {t.loyaltyJoinTitle}
                    </h3>
                    <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-1">
                      {t.loyaltyJoinDesc}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="cust-ll-name"
                        className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                      >
                        {loyalText.nameLabel}
                      </label>
                      <input
                        id="cust-ll-name"
                        type="text"
                        value={joinName}
                        onChange={(e) => setJoinName(e.target.value)}
                        placeholder={loyalText.namePlaceholder}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cust-ll-phone"
                        className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                      >
                        {loyalText.phoneLabel}
                      </label>
                      <input
                        id="cust-ll-phone"
                        type="tel"
                        value={joinPhone}
                        onChange={(e) => setJoinPhone(e.target.value)}
                        placeholder={loyalText.phonePlaceholder}
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label
                        htmlFor="cust-ll-bill"
                        className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                      >
                        {loyalText.billLabel}
                      </label>
                      <input
                        id="cust-ll-bill"
                        type="number"
                        min={10}
                        step={10}
                        value={joinBill}
                        onChange={(e) => setJoinBill(e.target.value)}
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cust-ll-visit"
                        className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                      >
                        {loyalText.visitModeLabel}
                      </label>
                      <select
                        id="cust-ll-visit"
                        value={joinVisitMode}
                        onChange={(e) => setJoinVisitMode(e.target.value as LoyalVisitMode)}
                        className={inputClass}
                      >
                        {LOYAL_VISIT_MODES.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="cust-ll-payment"
                        className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                      >
                        {loyalText.paymentMethodLabel}
                      </label>
                      <select
                        id="cust-ll-payment"
                        value={joinPayment}
                        onChange={(e) => setJoinPayment(e.target.value as LoyalPaymentMethod)}
                        className={inputClass}
                      >
                        {LOYAL_PAYMENT_METHODS.map((pm) => (
                          <option key={pm} value={pm}>
                            {pm}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {joinFeedback && (
                    <p
                      role="status"
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
                        joinFeedback.isError
                          ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                      }`}
                    >
                      {joinFeedback.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[44px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-sm font-semibold shadow-[0_4px_0_#78350F] hover:bg-amber-800 dark:hover:bg-amber-500 active:translate-y-[2px] transition-all cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    <span>{t.loyaltyJoinBtn}</span>
                  </button>
                </form>
              </TiltCard>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: TRACK ORDER & EXPRESS REQUEST (CUSTOMER QUICKROUTE) ==================== */}
        {activeTab === 'tracker' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start perspective-stage">
            {/* Left: Customer Order Tracker */}
            <div className="xl:col-span-7">
              <TiltCard
                maxTilt={3}
                interactiveScale={false}
                className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6 space-y-5"
              >
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                    {t.trackerTitle}
                  </h3>
                  <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-1">
                    {t.trackerDesc}
                  </p>
                </div>

                <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 text-[#7A6A62] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={trackQuery}
                      onChange={(e) => setTrackQuery(e.target.value)}
                      placeholder={t.trackerPlaceholder}
                      className="pl-9 pr-3 py-2.5 min-h-[42px] w-full rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 min-h-[42px] rounded-xl bg-[#1F1613] dark:bg-amber-600 text-white text-sm font-semibold hover:bg-[#3A2923] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.trackerBtn}
                  </button>
                </form>

                {/* Quick Demo Sample IDs */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#7A6A62] dark:text-[#A99B92]">{t.trackerSampleLabel}</span>
                  {['QR-401', 'QR-402', 'QR-403'].map((sampleId) => (
                    <button
                      key={sampleId}
                      type="button"
                      onClick={() => {
                        setTrackQuery(sampleId);
                        setActiveTrackQuery(sampleId);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] font-mono tabular-nums font-semibold hover:border-amber-700 cursor-pointer"
                    >
                      {sampleId}
                    </button>
                  ))}
                </div>

                {trackedOrders.length === 0 ? (
                  <p className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722] text-sm text-[#574942] dark:text-[#CFC4BC]">
                    {t.trackerNotFound}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {trackedOrders.map((order) => {
                      const zone = findZoneById(order.zoneId);
                      const rider = findRiderById(order.assignedRiderId);
                      const isPickup = order.fulfillment !== 'Delivery Available';
                      const askUrl = `https://wa.me/${activeWa}?text=${encodeURIComponent(
                        `Hi Devidass Bakers, checking status for Order ${order.id} (${order.customerName}).`
                      )}`;

                      return (
                        <div
                          key={order.id}
                          className="p-5 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722] space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-sm font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                              {order.id} · {order.createdAt}
                            </span>
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                              {order.status}
                            </span>
                          </div>

                          <p className="text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                            {order.itemsSummary}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#EFECE6] dark:border-[#2E221D] text-xs text-[#574942] dark:text-[#CFC4BC]">
                            <p className="inline-flex items-center gap-1.5">
                              {isPickup ? (
                                <ParkingCircle
                                  className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                                  aria-hidden="true"
                                />
                              ) : (
                                <MapPin
                                  className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                <strong>{t.trackerZoneLabel}:</strong>{' '}
                                {language === 'hi' ? zone.labelHi : zone.label}
                              </span>
                            </p>

                            <p className="inline-flex items-center gap-1.5 tabular-nums">
                              <Clock
                                className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                <strong>{t.trackerEtaLabel}:</strong> {zone.etaMinutes}{' '}
                                {routeText.minsUnit}
                              </span>
                            </p>
                          </div>

                          {isPickup ? (
                            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                              {t.trackerPickupReadyNote}
                            </p>
                          ) : (
                            <p className="text-xs font-medium text-[#1F1613] dark:text-[#FAF9F6] inline-flex items-center gap-1.5">
                              <Bike
                                className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                <strong>{t.trackerRiderLabel}:</strong>{' '}
                                {rider
                                  ? `${rider.name} (${rider.vehicle})`
                                  : routeText.unassignedLabel}
                              </span>
                            </p>
                          )}

                          <div className="pt-1">
                            <a
                              href={askUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.trackerAskWaBtn}</span>
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </TiltCard>
            </div>

            {/* Right: Request Express Delivery or Free-Parking Pickup -> Synced to Admin QuickRoute */}
            <div className="xl:col-span-5">
              <TiltCard
                maxTilt={3}
                interactiveScale={false}
                className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6"
              >
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                      {t.requestTitle}
                    </h3>
                    <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-1">
                      {t.requestDesc}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="cust-qr-name"
                        className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                      >
                        {routeText.nameLabel}
                      </label>
                      <input
                        id="cust-qr-name"
                        type="text"
                        value={reqName}
                        onChange={(e) => setReqName(e.target.value)}
                        placeholder={routeText.namePlaceholder}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cust-qr-phone"
                        className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                      >
                        {routeText.phoneLabel}
                      </label>
                      <input
                        id="cust-qr-phone"
                        type="tel"
                        value={reqPhone}
                        onChange={(e) => setReqPhone(e.target.value)}
                        placeholder={routeText.phonePlaceholder}
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cust-qr-items"
                      className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                    >
                      {routeText.itemsLabel}
                    </label>
                    <input
                      id="cust-qr-items"
                      type="text"
                      value={reqItems}
                      onChange={(e) => setReqItems(e.target.value)}
                      placeholder={routeText.itemsPlaceholder}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="cust-qr-type"
                        className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                      >
                        {routeText.fulfillmentLabel}
                      </label>
                      <select
                        id="cust-qr-type"
                        value={reqFulfillment}
                        onChange={(e) => {
                          const next = e.target.value as QuickRouteFulfillment;
                          setReqFulfillment(next);
                          if (next !== 'Delivery Available') {
                            setReqZoneId('store-counter');
                          } else if (reqZoneId === 'store-counter') {
                            setReqZoneId('patel-nagar');
                          }
                        }}
                        className={inputClass}
                      >
                        {QUICKROUTE_FULFILLMENTS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="cust-qr-zone"
                        className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                      >
                        {routeText.zoneLabel}
                      </label>
                      <select
                        id="cust-qr-zone"
                        disabled={reqFulfillment !== 'Delivery Available'}
                        value={reqFulfillment === 'Delivery Available' ? reqZoneId : 'store-counter'}
                        onChange={(e) => setReqZoneId(e.target.value)}
                        className={`${inputClass} disabled:opacity-60`}
                      >
                        {QUICKROUTE_ZONES.map((z) => (
                          <option key={z.id} value={z.id}>
                            {language === 'hi' ? z.labelHi : z.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {reqFeedback && (
                    <p
                      role="status"
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
                        reqFeedback.isError
                          ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                      }`}
                    >
                      {reqFeedback.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[44px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-sm font-semibold shadow-[0_4px_0_#78350F] hover:bg-amber-800 dark:hover:bg-amber-500 active:translate-y-[2px] transition-all cursor-pointer"
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" />
                    <span>{t.requestBtn}</span>
                  </button>
                </form>
              </TiltCard>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
