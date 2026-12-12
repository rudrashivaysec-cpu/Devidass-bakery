import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  IndianRupee,
  LayoutDashboard,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import {
  BAKEBOT_ORDER_STATUSES,
  BakeBotCartItem,
  BakeBotMenuItem,
  BakeBotOrder,
  BakeBotOrderStatus,
  BotState,
  DEFAULT_BAKEBOT_MENU,
} from '../data/bakebot';
import { formatINR } from '../data/partypilot';
import { Language, LocalizedContent } from '../data/translations';
import { TiltCard } from './TiltCard';

interface BakeBotDashboardProps {
  t: LocalizedContent['bakebot'];
  language: Language;
  orders: BakeBotOrder[];
  menu: BakeBotMenuItem[];
  onAddOrder: (order: BakeBotOrder) => void;
  onUpdateOrderStatus: (id: string, status: BakeBotOrderStatus) => void;
  onClearOrders: () => void;
  onUpdateMenu: (nextMenu: BakeBotMenuItem[]) => void;
  onBackToStore: () => void;
  embedded?: boolean;
  adminOnly?: boolean;
}

type BakeBotTab = 'dashboard' | 'orders' | 'menu';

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

function getCurrentTimestamp(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function BakeBotDashboard({
  t,
  language,
  orders,
  menu,
  onAddOrder,
  onUpdateOrderStatus,
  onClearOrders,
  onUpdateMenu,
  onBackToStore,
  embedded = false,
  adminOnly = false,
}: BakeBotDashboardProps) {
  const [activeTab, setActiveTab] = useState<BakeBotTab>('dashboard');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [confirmClearOrders, setConfirmClearOrders] = useState(false);

  // WhatsApp Simulator State
  const [botState, setBotState] = useState<BotState>('START');
  const [botCart, setBotCart] = useState<BakeBotCartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'bot',
      timestamp: getCurrentTimestamp(),
      kind: 'text',
      text: t.simWelcome,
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
    const el = chatBodyRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isTyping]);

  const kpiStats = useMemo(() => {
    const revenue = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const paidOrders = orders.length;
    return { revenue, totalOrders, paidOrders };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = !orderStatusFilter || order.status === orderStatusFilter;
      const matchesQuery =
        !q ||
        [order.customerName, order.phone, order.address, order.id]
          .join(' ')
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, orderSearch, orderStatusFilter]);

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
          id: `bot-${Date.now()}-${idx}`,
          sender: 'bot' as const,
          timestamp: ts,
        })),
      ]);
    }, 550);
  };

  const resetChatSimulator = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTyping(false);
    setBotState('START');
    setBotCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setChatInput('');
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'bot',
        timestamp: getCurrentTimestamp(),
        kind: 'text',
        text: t.simWelcome,
      },
    ]);
  };

  const processUserMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      timestamp: getCurrentTimestamp(),
      kind: 'text',
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');

    const lower = text.toLowerCase();

    if (lower === 'cancel' || lower === 'reset') {
      setBotState('START');
      setBotCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerAddress('');
      appendBotReply([{ kind: 'text', text: t.simOrderCancelled }]);
      return;
    }

    if (botState === 'START') {
      if (lower === 'hi' || lower === 'hello' || lower === 'menu' || lower === 'start') {
        setBotState('SELECTING');
        appendBotReply([{ kind: 'menu', menuSnapshot: menu }]);
      } else {
        appendBotReply([{ kind: 'text', text: t.simPromptStart }]);
      }
      return;
    }

    if (botState === 'SELECTING') {
      if (lower === 'done') {
        if (botCart.length === 0) {
          appendBotReply([{ kind: 'text', text: t.simEmptyCart }]);
        } else {
          setBotState('ASK_NAME');
          appendBotReply([{ kind: 'text', text: t.simAskName }]);
        }
        return;
      }

      const matchedItem = menu.find((item) => item.id === text);
      if (matchedItem) {
        if (!matchedItem.available) {
          appendBotReply([{ kind: 'text', text: t.simOutOfStock }]);
          return;
        }
        const displayName = language === 'hi' ? matchedItem.nameHi : matchedItem.name;
        const nextCart = (() => {
          const existing = botCart.find((c) => c.id === matchedItem.id);
          if (existing) {
            return botCart.map((c) =>
              c.id === matchedItem.id ? { ...c, qty: c.qty + 1 } : c
            );
          }
          return [
            ...botCart,
            { id: matchedItem.id, name: displayName, price: matchedItem.price, qty: 1 },
          ];
        })();
        setBotCart(nextCart);
        const runningTotal = nextCart.reduce((sum, i) => sum + i.price * i.qty, 0);
        const totalQty = nextCart.reduce((sum, i) => sum + i.qty, 0);
        appendBotReply([
          {
            kind: 'text',
            text: `${displayName} (₹${matchedItem.price}) ${t.simAddedSuffix} [${totalQty} · ₹${runningTotal}]`,
          },
        ]);
      } else {
        appendBotReply([{ kind: 'text', text: t.simInvalidChoice }]);
      }
      return;
    }

    if (botState === 'ASK_NAME') {
      setCustomerName(text);
      setBotState('ASK_PHONE');
      appendBotReply([{ kind: 'text', text: t.simAskPhone }]);
      return;
    }

    if (botState === 'ASK_PHONE') {
      const digits = text.replace(/\D/g, '');
      if (digits.length < 8 || digits.length > 15) {
        appendBotReply([{ kind: 'text', text: t.simInvalidPhone }]);
        return;
      }
      setCustomerPhone(digits);
      setBotState('ASK_ADDRESS');
      appendBotReply([{ kind: 'text', text: t.simAskAddress }]);
      return;
    }

    if (botState === 'ASK_ADDRESS') {
      setCustomerAddress(text);
      setBotState('CONFIRMING');
      const total = botCart.reduce((sum, item) => sum + item.price * item.qty, 0);
      appendBotReply([
        {
          kind: 'summary',
          summaryData: {
            items: botCart,
            total,
            customerName,
            phone: customerPhone,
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
            paymentData: {
              total,
              paid: false,
            },
          },
        ]);
      } else {
        appendBotReply([{ kind: 'text', text: t.simConfirmPrompt }]);
      }
      return;
    }

    if (botState === 'AWAITING_PAYMENT') {
      appendBotReply([{ kind: 'text', text: t.simPaymentIntro }]);
    }
  };

  const handleCompletePayment = (messageId: string, amount: number) => {
    const newOrderId = `BB-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: BakeBotOrder = {
      id: newOrderId,
      customerName: customerName || 'Walk-in Guest',
      phone: customerPhone || '9917619695',
      address: customerAddress || 'Patel Nagar, Kashipur',
      items: botCart,
      total: amount,
      status: 'Paid & Confirmed',
      createdAt: getCurrentTimestamp(),
    };

    onAddOrder(newOrder);

    setMessages((prev) => [
      ...prev.map((m) =>
        m.id === messageId && m.paymentData
          ? { ...m, paymentData: { ...m.paymentData, paid: true, orderId: newOrderId } }
          : m
      ),
      {
        id: `receipt-${Date.now()}`,
        sender: 'bot',
        timestamp: getCurrentTimestamp(),
        kind: 'receipt',
        receiptOrderId: newOrderId,
      },
    ]);

    setBotCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setBotState('START');
  };

  const handleToggleItemAvailability = (itemId: string) => {
    onUpdateMenu(
      menu.map((item) => (item.id === itemId ? { ...item, available: !item.available } : item))
    );
  };

  const handleUpdateItemPrice = (itemId: string, rawValue: string) => {
    const parsed = Math.max(0, Math.floor(Number(rawValue) || 0));
    onUpdateMenu(menu.map((item) => (item.id === itemId ? { ...item, price: parsed } : item)));
  };

  const quickChips = useMemo(() => {
    if (botState === 'START') return ['Hi', 'Menu'];
    if (botState === 'SELECTING') {
      return botCart.length > 0 ? ['1', '4', '15', 'Done'] : ['1', '4', '10', '15'];
    }
    if (botState === 'CONFIRMING') return ['YES', 'Cancel'];
    return [];
  }, [botState, botCart.length]);

  const inputClass =
    'px-3.5 py-2 min-h-[40px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500';

  return (
    <div
      className={
        embedded
          ? 'rounded-2xl overflow-hidden border border-[#E6E0D8] dark:border-[#342722] surface-3d bg-[#FAF9F6] dark:bg-[#120D0B] text-[#1F1613] dark:text-[#FAF9F6] flex flex-col lg:flex-row'
          : 'min-h-[82vh] bg-[#FAF9F6] dark:bg-[#120D0B] text-[#1F1613] dark:text-[#FAF9F6] flex flex-col lg:flex-row'
      }
    >
      {/* Sidebar Workspace Navigation */}
      <aside className="w-full lg:w-64 shrink-0 bg-[#1C1411] dark:bg-[#16100E] text-[#FAF9F6] border-b lg:border-b-0 lg:border-r border-[#342722] flex flex-col justify-between">
        <div>
          <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-amber-400" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-serif text-lg font-bold leading-tight truncate">
                  {t.brandTitle}
                </p>
                <p className="text-xs text-[#CFC4BC] truncate">{t.brandSub}</p>
              </div>
            </div>

            {!embedded && (
              <button
                type="button"
                onClick={onBackToStore}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.backToStore}</span>
              </button>
            )}
          </div>

          <nav
            aria-label="BakeBot Console"
            className="p-3 lg:p-4 flex lg:flex-col gap-1.5 overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-amber-600 text-white'
                  : 'text-[#CFC4BC] hover:bg-white/10 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.navDashboard}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-amber-600 text-white'
                  : 'text-[#CFC4BC] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-3">
                <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.navOrders}</span>
              </span>
              <span
                className={`tabular-nums text-xs font-bold px-2 py-0.5 rounded-md ${
                  activeTab === 'orders'
                    ? 'bg-white/20 text-white'
                    : 'bg-white/10 text-amber-300'
                }`}
              >
                {orders.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'menu'
                  ? 'bg-amber-600 text-white'
                  : 'text-[#CFC4BC] hover:bg-white/10 hover:text-white'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.navMenu}</span>
            </button>
          </nav>
        </div>

        {!embedded && (
          <div className="hidden lg:block p-4 border-t border-white/10">
            <button
              type="button"
              onClick={onBackToStore}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.backToStore}</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Top Bar Contract: Breadcrumb / Title Left, Primary Action Right */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E6E0D8] dark:border-[#2E221D]">
          <div>
            <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92] mb-1">
              {t.brandSub} · {t.brandTitle}
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] text-balance">
              {t.pageTitle}
            </h1>
            <p className="text-sm text-[#574942] dark:text-[#CFC4BC] mt-1">{t.pageSubtitle}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {orders.length > 0 && (
              confirmClearOrders ? (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearOrders();
                      setConfirmClearOrders(false);
                    }}
                    className="px-3.5 py-2 min-h-[38px] rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800 whitespace-nowrap cursor-pointer"
                  >
                    {t.confirmClearOrders}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearOrders(false)}
                    className="px-2.5 py-2 text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] whitespace-nowrap cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearOrders(true)}
                  className="px-3.5 py-2 min-h-[38px] rounded-lg bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] hover:border-red-500 hover:text-red-700 dark:hover:text-red-300 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {t.clearOrders}
                </button>
              )
            )}
          </div>
        </div>

        {/* KPI Metric Row (Tabular Numerals + 3D Tilt) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 perspective-stage">
          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                {t.kpiRevenue}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {formatINR(kpiStats.revenue)}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/40 flex items-center justify-center shrink-0">
              <IndianRupee className="w-5 h-5 text-amber-800 dark:text-amber-400" aria-hidden="true" />
            </div>
          </TiltCard>

          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                {t.kpiOrders}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {kpiStats.totalOrders}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5 text-amber-800 dark:text-amber-400" aria-hidden="true" />
            </div>
          </TiltCard>

          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                {t.kpiPayments}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {kpiStats.paidOrders}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/40 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            </div>
          </TiltCard>
        </div>

        {/* DASHBOARD VIEW: Live Order History (+ Simulator when not adminOnly) */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left: Live Order History */}
            <div
              className={`${
                adminOnly ? 'xl:col-span-12' : 'xl:col-span-7'
              } surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden`}
            >
              <div className="px-5 sm:px-6 py-4 border-b border-[#EFECE6] dark:border-[#2E221D] flex items-center justify-between gap-4">
                <h2 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                  {t.historyTitle}
                </h2>
                <span className="text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                  {orders.length} {t.navOrders}
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="px-6 py-16 text-center space-y-3">
                  <MessageSquare
                    className="w-8 h-8 mx-auto text-[#A89B93] dark:text-[#6B5B53]"
                    aria-hidden="true"
                  />
                  <p className="text-base font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                    {t.emptyHistory}
                  </p>
                  <p className="text-sm text-[#6B5B53] dark:text-[#A99B92] max-w-sm mx-auto">
                    {t.trySimulatorHint}
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile Card Layout */}
                  <div className="md:hidden divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
                    {orders.map((order) => (
                      <div key={order.id} className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[#1F1613] dark:text-[#FAF9F6]">
                              {order.customerName}
                            </p>
                            <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                              {order.id} · {order.phone} · {order.createdAt}
                            </p>
                            <p className="text-xs text-[#7A6A62] dark:text-[#968880] truncate">
                              {order.address}
                            </p>
                          </div>
                          <span className="font-bold text-sm text-[#1F1613] dark:text-[#FAF9F6] tabular-nums shrink-0">
                            {formatINR(order.total)}
                          </span>
                        </div>
                        <div className="text-xs text-[#574942] dark:text-[#CFC4BC] space-y-0.5">
                          {order.items.map((item) => (
                            <div key={item.id} className="tabular-nums">
                              {item.name} × {item.qty}
                            </div>
                          ))}
                        </div>
                        <select
                          aria-label={`${t.colStatus} ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(
                              order.id,
                              e.target.value as BakeBotOrderStatus
                            )
                          }
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-emerald-800 dark:text-emerald-300"
                        >
                          {BAKEBOT_ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#EFECE6] dark:border-[#2E221D] text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                          <th className="py-3 px-4">{t.colCustomer}</th>
                          <th className="py-3 px-4">{t.colItems}</th>
                          <th className="py-3 px-4 text-right">{t.colAmount}</th>
                          <th className="py-3 px-4">{t.colStatus}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE6] dark:divide-[#2E221D] text-sm">
                        {orders.map((order) => (
                          <tr
                            key={order.id}
                            className="hover:bg-[#FAF9F6] dark:hover:bg-[#17110F] transition-colors"
                          >
                            <td className="py-3.5 px-4 align-top">
                              <p className="font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                                {order.customerName}
                              </p>
                              <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                                {order.id} · {order.phone} · {order.createdAt}
                              </p>
                              <p className="text-xs text-[#7A6A62] dark:text-[#968880] truncate max-w-[220px]">
                                {order.address}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 align-top text-xs text-[#574942] dark:text-[#CFC4BC]">
                              {order.items.map((item) => (
                                <div key={item.id} className="tabular-nums">
                                  {item.name} × {item.qty}
                                </div>
                              ))}
                            </td>
                            <td className="py-3.5 px-4 align-top text-right font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums whitespace-nowrap">
                              {formatINR(order.total)}
                            </td>
                            <td className="py-3.5 px-4 align-top">
                              <select
                                aria-label={`${t.colStatus} ${order.id}`}
                                value={order.status}
                                onChange={(e) =>
                                  onUpdateOrderStatus(
                                    order.id,
                                    e.target.value as BakeBotOrderStatus
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-emerald-800 dark:text-emerald-300"
                              >
                                {BAKEBOT_ORDER_STATUSES.map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>

            {/* Right: Interactive WhatsApp Simulator (hidden in Admin-only records mode) */}
            {!adminOnly && (
              <div className="xl:col-span-5 surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden flex flex-col h-[500px] sm:h-[590px]">
              {/* WhatsApp Header */}
              <div className="bg-[#0F6E5C] dark:bg-[#0B4F43] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0 font-serif font-bold text-base">
                    D
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{t.simTitle}</p>
                    <p className="text-xs text-emerald-100 truncate">
                      {isTyping ? t.simTyping : t.simOnline}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetChatSimulator}
                  title={t.simResetChat}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.simResetChat}</span>
                </button>
              </div>

              {/* Chat Message Stream */}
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
                        className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm shadow-xs border ${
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
                              {t.simMenuHeader}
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
                              {t.simMenuFooter}
                            </p>
                          </div>
                        )}

                        {msg.kind === 'summary' && msg.summaryData && (
                          <div className="space-y-2">
                            <p className="font-bold text-[#1F1613] dark:text-amber-300">
                              {t.simSummaryTitle}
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
                              <span>{t.simTotalLabel}:</span>
                              <span>{formatINR(msg.summaryData.total)}</span>
                            </p>
                            <p className="text-xs text-[#574942] dark:text-[#CFC4BC]">
                              {t.simDeliverTo}: {msg.summaryData.address} ({msg.summaryData.customerName})
                            </p>
                            <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                              {t.simConfirmPrompt}
                            </p>
                          </div>
                        )}

                        {msg.kind === 'payment' && msg.paymentData && (
                          <div className="space-y-2.5">
                            <p className="text-sm">{t.simPaymentIntro}</p>
                            {msg.paymentData.paid ? (
                              <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 tabular-nums">
                                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                                <span>
                                  {t.simPaidBadge} · {msg.paymentData.orderId} (
                                  {formatINR(msg.paymentData.total)})
                                </span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCompletePayment(msg.id, msg.paymentData!.total)
                                }
                                className="w-full py-2.5 px-4 min-h-[40px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold transition-colors cursor-pointer tabular-nums"
                              >
                                {t.simPayNowBtn} · {formatINR(msg.paymentData.total)}
                              </button>
                            )}
                          </div>
                        )}

                        {msg.kind === 'receipt' && (
                          <div className="space-y-1">
                            <p className="font-bold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>
                                {t.simReceiptTitle} ({msg.receiptOrderId})
                              </span>
                            </p>
                            <p className="text-xs text-[#574942] dark:text-[#CFC4BC]">
                              {t.simReceiptBody}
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
                      {t.simTyping}
                    </div>
                  </div>
                )}
              </div>

              {/* Contextual Quick-Reply Chips + Input Composer */}
              <div className="border-t border-[#E6E0D8] dark:border-[#342722] bg-[#FAF9F6] dark:bg-[#16100E] p-3 space-y-2 shrink-0">
                {quickChips.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {quickChips.map((chip) => (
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
                    placeholder={t.simInputPlaceholder}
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
            )}
          </div>
        )}

        {/* LIVE ORDERS VIEW */}
        {activeTab === 'orders' && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-[#EFECE6] dark:border-[#2E221D] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h2 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                {t.historyTitle}
              </h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#7A6A62] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder={t.searchOrdersPlaceholder}
                    className="pl-9 pr-3 py-2 min-h-[40px] w-full sm:w-64 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6]"
                  />
                </div>
                <select
                  aria-label={t.colStatus}
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-3 py-2 min-h-[40px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6]"
                >
                  <option value="">{t.allStatuses}</option>
                  {BAKEBOT_ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="px-6 py-16 text-center space-y-3">
                <p className="text-base font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                  {t.emptyHistory}
                </p>
                <p className="text-sm text-[#6B5B53] dark:text-[#A99B92]">
                  {t.trySimulatorHint}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  className="px-4 py-2 min-h-[40px] rounded-lg bg-amber-700 text-white text-xs font-semibold hover:bg-amber-800 cursor-pointer"
                >
                  {t.navDashboard}
                </button>
              </div>
            ) : (
              <>
                {/* Mobile Card Layout */}
                <div className="md:hidden divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#1F1613] dark:text-[#FAF9F6]">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                            {order.id} · {order.phone} · {order.createdAt}
                          </p>
                          <p className="text-xs text-[#7A6A62] dark:text-[#968880]">
                            {order.address}
                          </p>
                        </div>
                        <span className="font-bold text-sm tabular-nums shrink-0">
                          {formatINR(order.total)}
                        </span>
                      </div>
                      <div className="text-xs text-[#574942] dark:text-[#CFC4BC] space-y-0.5">
                        {order.items.map((item) => (
                          <div key={item.id} className="tabular-nums">
                            {item.name} × {item.qty}
                          </div>
                        ))}
                      </div>
                      <select
                        aria-label={`${t.colStatus} ${order.id}`}
                        value={order.status}
                        onChange={(e) =>
                          onUpdateOrderStatus(
                            order.id,
                            e.target.value as BakeBotOrderStatus
                          )
                        }
                        className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-emerald-800 dark:text-emerald-300"
                      >
                        {BAKEBOT_ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#EFECE6] dark:border-[#2E221D] text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                        <th className="py-3 px-4">{t.colCustomer}</th>
                        <th className="py-3 px-4">{t.colItems}</th>
                        <th className="py-3 px-4 text-right">{t.colAmount}</th>
                        <th className="py-3 px-4">{t.colStatus}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE6] dark:divide-[#2E221D] text-sm">
                      {filteredOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-[#FAF9F6] dark:hover:bg-[#17110F] transition-colors"
                        >
                          <td className="py-3.5 px-4 align-top">
                            <p className="font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                              {order.customerName}
                            </p>
                            <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                              {order.id} · {order.phone} · {order.createdAt}
                            </p>
                            <p className="text-xs text-[#7A6A62] dark:text-[#968880]">
                              {order.address}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 align-top text-xs text-[#574942] dark:text-[#CFC4BC]">
                            {order.items.map((item) => (
                              <div key={item.id} className="tabular-nums">
                                {item.name} × {item.qty}
                              </div>
                            ))}
                          </td>
                          <td className="py-3.5 px-4 align-top text-right font-bold tabular-nums whitespace-nowrap">
                            {formatINR(order.total)}
                          </td>
                          <td className="py-3.5 px-4 align-top">
                            <select
                              aria-label={`${t.colStatus} ${order.id}`}
                              value={order.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(
                                  order.id,
                                  e.target.value as BakeBotOrderStatus
                                )
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-emerald-800 dark:text-emerald-300"
                            >
                              {BAKEBOT_ORDER_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* MENU MANAGER VIEW */}
        {activeTab === 'menu' && (
          <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-[#EFECE6] dark:border-[#2E221D] flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                  {t.menuManagerTitle}
                </h2>
                <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-0.5">
                  {t.menuManagerSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateMenu(DEFAULT_BAKEBOT_MENU)}
                className="px-3.5 py-2 min-h-[40px] rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 whitespace-nowrap cursor-pointer"
              >
                {t.resetMenuDefaults}
              </button>
            </div>

            {/* Mobile Card Layout */}
            <div className="md:hidden divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
              {menu.map((item) => (
                <div key={item.id} className="p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-bold text-[#7A6A62] dark:text-[#A99B92] tabular-nums mr-2">
                        #{item.id}
                      </span>
                      <span className="font-semibold text-sm text-[#1F1613] dark:text-[#FAF9F6]">
                        {language === 'hi' ? item.nameHi : item.name}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#7A6A62] dark:text-[#A99B92]">₹</span>
                      <input
                        type="number"
                        min={0}
                        aria-label={`${item.name} price`}
                        value={item.price}
                        onChange={(e) => handleUpdateItemPrice(item.id, e.target.value)}
                        className="w-24 min-h-[40px] px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-right text-sm font-semibold tabular-nums text-[#1F1613] dark:text-[#FAF9F6]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleItemAvailability(item.id)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        item.available
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                          : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {item.available ? t.availableLabel : t.outOfStockLabel}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EFECE6] dark:border-[#2E221D] text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                    <th className="py-3 px-4 w-14">{t.colId}</th>
                    <th className="py-3 px-4">{t.colItemName}</th>
                    <th className="py-3 px-4 w-36 text-right">{t.colPrice}</th>
                    <th className="py-3 px-4 w-44 text-right">{t.colAvailability}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6] dark:divide-[#2E221D] text-sm">
                  {menu.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FAF9F6] dark:hover:bg-[#17110F] transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs font-bold text-[#7A6A62] dark:text-[#A99B92] tabular-nums">
                        {item.id}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                        {language === 'hi' ? item.nameHi : item.name}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          min={0}
                          aria-label={`${item.name} price`}
                          value={item.price}
                          onChange={(e) => handleUpdateItemPrice(item.id, e.target.value)}
                          className="w-24 px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-right text-sm font-semibold tabular-nums text-[#1F1613] dark:text-[#FAF9F6]"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleItemAvailability(item.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                            item.available
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                          }`}
                        >
                          {item.available ? t.availableLabel : t.outOfStockLabel}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
