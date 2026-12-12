import React, { useEffect, useMemo, useState } from 'react';
import {
  Cake,
  Calendar,
  Check,
  Clock,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { formatINR } from '../data/partypilot';
import {
  DIETARY_OPTIONS,
  DietaryType,
  getPriceForWeight,
  OCCASION_OPTIONS,
  OccasionFinderState,
  OccasionProduct,
  OccasionType,
  WeightChoice,
} from '../data/occasionFinder';
import { Language, LocalizedContent } from '../data/translations';
import { TiltCard } from './TiltCard';

interface OccasionFinderSectionProps {
  t: LocalizedContent['occasionFinder'];
  language: Language;
  state: OccasionFinderState;
  defaultWaNumber: string;
  onUpdateState: (next: OccasionFinderState) => void;
  onResetDemo: () => void;
  onAddToBag: (itemLabel: string) => void;
  onShowToast: (msg: string) => void;
  embedded?: boolean;
  panelRole?: 'customer' | 'owner' | 'both';
  onRecordExpressOrder?: (payload: {
    customerName: string;
    productName: string;
    weight: string;
    price: number;
    slot: string;
    message: string;
  }) => void;
}

type OccasionFilter = 'All' | OccasionType;
type DietaryFilter = 'All' | DietaryType;
type FinderMode = 'customer' | 'owner';

export function OccasionFinderSection({
  t,
  language,
  state,
  defaultWaNumber,
  onUpdateState,
  onResetDemo,
  onAddToBag,
  onShowToast,
  embedded = false,
  panelRole = 'both',
  onRecordExpressOrder,
}: OccasionFinderSectionProps) {
  const [mode, setMode] = useState<FinderMode>(panelRole === 'owner' ? 'owner' : 'customer');
  const activeMode: FinderMode = panelRole === 'both' ? mode : panelRole;
  const [occasionFilter, setOccasionFilter] = useState<OccasionFilter>('All');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('All');
  const [readyTodayOnly, setReadyTodayOnly] = useState(true);
  const [selectedWeights, setSelectedWeights] = useState<Record<string, WeightChoice>>({});

  // Express WhatsApp Checkout Modal State
  const [modalProduct, setModalProduct] = useState<OccasionProduct | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [deliverySlot, setDeliverySlot] = useState(t.slotsList[0]);
  const [cakeMessage, setCakeMessage] = useState('');
  const [copiedSlip, setCopiedSlip] = useState(false);

  // Quick Add Item Form State (Owner Control)
  const [newName, setNewName] = useState('');
  const [newOccasion, setNewOccasion] = useState<OccasionType>('Birthday');
  const [newDietary, setNewDietary] = useState<DietaryType>('Eggless');
  const [newPrice, setNewPrice] = useState('450');
  const [newStock, setNewStock] = useState('3');

  useEffect(() => {
    setDeliverySlot(t.slotsList[0]);
  }, [t.slotsList]);

  useEffect(() => {
    if (!modalProduct) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalProduct(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalProduct]);

  const activeWa =
    (state.settings.whatsappNumber || defaultWaNumber).replace(/\D/g, '') || '919917619695';

  const filteredProducts = useMemo(() => {
    return state.products.filter((item) => {
      if (occasionFilter !== 'All' && item.occasion !== occasionFilter) return false;
      if (dietaryFilter !== 'All' && item.dietary !== dietaryFilter) return false;
      if (readyTodayOnly && (!item.readyToday || item.stockLeft <= 0)) return false;
      return true;
    });
  }, [state.products, occasionFilter, dietaryFilter, readyTodayOnly]);

  const readyLiveCount = useMemo(
    () => state.products.filter((p) => p.readyToday && p.stockLeft > 0).length,
    [state.products]
  );

  const hasCustomFilters =
    occasionFilter !== 'All' || dietaryFilter !== 'All' || !readyTodayOnly;

  const resetCustomerFilters = () => {
    setOccasionFilter('All');
    setDietaryFilter('All');
    setReadyTodayOnly(true);
  };

  const getDisplayName = (item: OccasionProduct) =>
    language === 'hi' ? item.nameHi : item.name;

  const getDisplayNote = (item: OccasionProduct) =>
    language === 'hi' ? item.prepNoteHi : item.prepNote;

  // Owner Mutations
  const updateSlotsLeft = (delta: number) => {
    const nextSlots = Math.max(0, Math.min(50, state.settings.slotsLeft + delta));
    onUpdateState({
      ...state,
      settings: { ...state.settings, slotsLeft: nextSlots },
    });
  };

  const updateCutoffTime = (value: string) => {
    onUpdateState({
      ...state,
      settings: { ...state.settings, cutoffTime: value.trim() || '6:00 PM' },
    });
  };

  const updateWhatsappNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '') || defaultWaNumber;
    onUpdateState({
      ...state,
      settings: { ...state.settings, whatsappNumber: cleaned },
    });
  };

  const toggleItemReadyToday = (id: string) => {
    onUpdateState({
      ...state,
      products: state.products.map((item) => {
        if (item.id !== id) return item;
        const nextReady = !item.readyToday;
        const nextStock = nextReady && item.stockLeft === 0 ? 2 : item.stockLeft;
        return { ...item, readyToday: nextReady, stockLeft: nextStock };
      }),
    });
  };

  const adjustItemStock = (id: string, delta: number) => {
    onUpdateState({
      ...state,
      products: state.products.map((item) => {
        if (item.id !== id) return item;
        const nextStock = Math.max(0, Math.min(99, item.stockLeft + delta));
        const nextReady =
          nextStock === 0 ? false : delta > 0 && !item.readyToday ? true : item.readyToday;
        return { ...item, stockLeft: nextStock, readyToday: nextReady };
      }),
    });
  };

  const handleDeleteProduct = (id: string) => {
    onUpdateState({
      ...state,
      products: state.products.filter((item) => item.id !== id),
    });
  };

  const handleQuickAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = newName.trim();
    if (!cleanedName) return;
    const priceHalfKg = Math.max(50, Math.floor(Number(newPrice) || 450));
    const stockLeft = Math.max(0, Math.min(99, Math.floor(Number(newStock) || 0)));

    const created: OccasionProduct = {
      id: `occ-${Date.now()}`,
      name: cleanedName,
      nameHi: cleanedName,
      occasion: newOccasion,
      dietary: newDietary,
      priceHalfKg,
      readyToday: stockLeft > 0,
      stockLeft,
      prepNote: 'Freshly added to today’s counter',
      prepNoteHi: 'आज के काउंटर में नया जोड़ा गया',
    };

    onUpdateState({
      ...state,
      products: [created, ...state.products],
    });
    setNewName('');
    setNewStock('3');
    onShowToast(`${cleanedName} · ${t.addBtn}`);
  };

  // Express Modal Slip Text
  const modalWeight: WeightChoice = modalProduct
    ? selectedWeights[modalProduct.id] || '0.5'
    : '0.5';
  const modalPrice = modalProduct
    ? getPriceForWeight(modalProduct.priceHalfKg, modalWeight)
    : 0;
  const modalReadyToday = modalProduct
    ? modalProduct.readyToday && modalProduct.stockLeft > 0
    : false;

  const slipText = useMemo(() => {
    if (!modalProduct) return '';
    const displayName = language === 'hi' ? modalProduct.nameHi : modalProduct.name;
    const safeName = customerName.trim() || (language === 'hi' ? 'ग्राहक' : 'Guest Customer');
    const cleanMsg = cakeMessage.trim();

    return [
      '*DEVIDASS CONFECTIONARY & BAKERS — EXPRESS SAME-DAY ORDER*',
      'Patel Nagar, Kashipur',
      '-----------------------------',
      `*Item:* ${displayName}`,
      `*Occasion:* ${t.occasions[modalProduct.occasion]}`,
      `*Dietary:* ${t.dietaries[modalProduct.dietary]}`,
      `*Weight:* ${modalWeight} kg`,
      `*Dispatch:* ${modalReadyToday ? t.readyTodayBadge : t.nextDayBadge}`,
      `*Preferred Slot:* ${deliverySlot}`,
      `*Message / Card Note:* ${cleanMsg ? `"${cleanMsg}"` : 'None'}`,
      `*Estimated Total:* ₹${modalPrice}`,
      '-----------------------------',
      `*Customer:* ${safeName}`,
      'Please confirm counter availability & UPI payment link.',
    ].join('\n');
  }, [
    modalProduct,
    language,
    customerName,
    cakeMessage,
    t,
    modalWeight,
    modalReadyToday,
    deliverySlot,
    modalPrice,
  ]);

  const handleCopySlip = () => {
    if (!slipText) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(slipText).catch(() => {});
    }
    setCopiedSlip(true);
    onShowToast(t.copiedSlipToast);
    window.setTimeout(() => setCopiedSlip(false), 2000);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500';

  const Wrapper = embedded ? 'div' : 'section';

  return (
    <Wrapper
      id={embedded ? undefined : 'occasion-finder'}
      className={
        embedded
          ? 'py-4 sm:py-6 transition-colors duration-200'
          : 'py-16 lg:py-24 bg-[#FAF9F6] dark:bg-[#120D0B] border-b border-[#E6E0D8] dark:border-[#2E221D] transition-colors duration-200'
      }
    >
      <div className={embedded ? 'space-y-8' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8'}>
        {/* Header + Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400 mb-2">
              {t.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1613] dark:text-[#FAF9F6] text-balance">
              {activeMode === 'customer' ? t.heading : t.ownerHeading}
            </h2>
            <p className="mt-3 text-base text-[#574942] dark:text-[#CFC4BC] leading-relaxed">
              {activeMode === 'customer' ? t.subtitle : t.ownerSubtitle}
            </p>
          </div>

          {/* Inline Mode Switcher (shown only when panelRole === 'both') */}
          {panelRole === 'both' && (
            <div
              role="tablist"
              aria-label="Occasion Finder mode"
              className="inline-flex items-center gap-1 p-1.5 rounded-xl bg-[#EFECE6] dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] w-full sm:w-fit shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'customer'}
                onClick={() => setMode('customer')}
                className={`flex-1 sm:flex-initial px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeMode === 'customer'
                    ? 'bg-[#1F1613] dark:bg-amber-600 text-white shadow-xs'
                    : 'text-[#574942] dark:text-[#CFC4BC] hover:text-[#1F1613] dark:hover:text-white'
                }`}
              >
                {t.tabCustomer}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'owner'}
                onClick={() => setMode('owner')}
                className={`flex-1 sm:flex-initial px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeMode === 'owner'
                    ? 'bg-[#1F1613] dark:bg-amber-600 text-white shadow-xs'
                    : 'text-[#574942] dark:text-[#CFC4BC] hover:text-[#1F1613] dark:hover:text-white'
                }`}
              >
                {t.tabOwner}
              </button>
            </div>
          )}
        </div>

        {/* ==================== VIEW 1: CUSTOMER FINDER ==================== */}
        {activeMode === 'customer' ? (
          <div className="space-y-6">
            {/* Live Same-Day Filter & Capacity Console */}
            <div className="perspective-stage">
              <TiltCard
                maxTilt={3}
                interactiveScale={false}
                className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6 space-y-5"
              >
                {/* Live Slot Banner */}
                <div
                  className={`rounded-xl px-4 py-3 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    state.settings.slotsLeft > 0
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
                      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3">
                    {state.settings.slotsLeft > 0 ? (
                      <Zap className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                    ) : (
                      <Clock className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                    )}
                    <div>
                      <p className="text-sm font-bold tabular-nums">
                        {state.settings.slotsLeft > 0
                          ? `${t.slotOpenTitle} · ${state.settings.slotsLeft} ${
                              state.settings.slotsLeft === 1
                                ? t.slotLeftSingle
                                : t.slotLeftPlural
                            }`
                          : t.slotFullTitle}
                      </p>
                      <p className="text-xs opacity-90 mt-0.5">
                        {state.settings.slotsLeft > 0
                          ? `${t.slotCutoffPrefix} ${state.settings.cutoffTime} ${t.slotCutoffSuffix}`
                          : t.slotFullSub}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Step 1: Occasion */}
                <div>
                  <p className="text-xs uppercase tracking-wider font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-2.5">
                    {t.step1Label}
                  </p>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {(['All', ...OCCASION_OPTIONS] as OccasionFilter[]).map((occ) => {
                      const active = occasionFilter === occ;
                      return (
                        <button
                          key={occ}
                          type="button"
                          onClick={() => setOccasionFilter(occ)}
                          className={`px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#1F1613] dark:bg-amber-600 text-white border-[#1F1613] dark:border-amber-600'
                              : 'bg-[#FAF9F6] dark:bg-[#140F0D] text-[#1F1613] dark:text-[#FAF9F6] border-[#DCD4CA] dark:border-[#3D2E28] hover:border-amber-700'
                          }`}
                        >
                          {occ === 'All' ? t.allLabel : t.occasions[occ]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2 & Step 3 */}
                <div className="pt-4 border-t border-[#EFECE6] dark:border-[#2E221D] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-2.5">
                      {t.step2Label}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {(['All', ...DIETARY_OPTIONS] as DietaryFilter[]).map((diet) => {
                        const active = dietaryFilter === diet;
                        return (
                          <button
                            key={diet}
                            type="button"
                            onClick={() => setDietaryFilter(diet)}
                            className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? 'bg-amber-700 dark:bg-amber-600 text-white border-amber-700 dark:border-amber-600'
                                : 'bg-[#FAF9F6] dark:bg-[#140F0D] text-[#1F1613] dark:text-[#FAF9F6] border-[#DCD4CA] dark:border-[#3D2E28] hover:border-amber-700'
                            }`}
                          >
                            {diet === 'All' ? t.allLabel : t.dietaries[diet]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Ready Today Switch */}
                  <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] px-4 py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                        {t.step3Title}
                      </p>
                      <p className="text-[11px] text-[#6B5B53] dark:text-[#A99B92]">
                        {t.step3Subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={readyTodayOnly}
                      aria-label={t.step3Title}
                      onClick={() => setReadyTodayOnly((prev) => !prev)}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                        readyTodayOnly
                          ? 'bg-amber-700 dark:bg-amber-600'
                          : 'bg-[#CFC4BC] dark:bg-[#3D2E28]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200 ${
                          readyTodayOnly ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </TiltCard>
            </div>

            {/* Results Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <p className="text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {t.showingPrefix} {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? t.treatSingle : t.treatPlural}
                {readyTodayOnly ? ` · ${t.readyDispatchNote}` : ''}
              </p>

              {hasCustomFilters && (
                <button
                  type="button"
                  onClick={resetCustomerFilters}
                  className="text-xs font-semibold text-amber-800 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  {t.resetFilters}
                </button>
              )}
            </div>

            {/* 3D Filtered Product Cards */}
            {filteredProducts.length === 0 ? (
              <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-10 text-center space-y-3">
                <Cake
                  className="w-9 h-9 mx-auto text-amber-700 dark:text-amber-400"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                  {t.emptyTitle}
                </h3>
                <p className="text-sm text-[#574942] dark:text-[#CFC4BC] max-w-md mx-auto">
                  {t.emptyBody}
                </p>
                <button
                  type="button"
                  onClick={resetCustomerFilters}
                  className="mt-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-sm font-semibold hover:bg-amber-800 transition-colors cursor-pointer"
                >
                  {t.emptyResetBtn}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-stage">
                {filteredProducts.map((item) => {
                  const weight: WeightChoice = selectedWeights[item.id] || '0.5';
                  const price = getPriceForWeight(item.priceHalfKg, weight);
                  const isReadyToday = item.readyToday && item.stockLeft > 0;
                  const displayName = getDisplayName(item);
                  const displayNote = getDisplayNote(item);

                  return (
                    <TiltCard
                      key={item.id}
                      maxTilt={7}
                      className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-6 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        {/* Unboxed Metadata Line */}
                        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6B5B53] dark:text-[#A99B92]">
                          <span className="uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400">
                            {t.occasions[item.occasion]} · {t.dietaries[item.dietary]}
                          </span>
                          {isReadyToday ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                              {t.readyTodayBadge} · {item.stockLeft} {t.leftLabel}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-800 dark:text-amber-300 shrink-0">
                              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                              {t.nextDayBadge}
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6] leading-snug">
                            {displayName}
                          </h3>
                          <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-1">
                            {displayNote}
                          </p>
                        </div>

                        {/* Weight Selector + Price */}
                        <div className="pt-3 border-t border-[#EFECE6] dark:border-[#2E221D] space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                              {t.selectSizeLabel}
                            </span>
                            <span className="text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                              {formatINR(price)}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedWeights((prev) => ({ ...prev, [item.id]: '0.5' }))
                              }
                              className={`py-2 px-2.5 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                                weight === '0.5'
                                  ? 'bg-[#1F1613] dark:bg-amber-600 text-white border-[#1F1613] dark:border-amber-600'
                                  : 'bg-[#FAF9F6] dark:bg-[#140F0D] text-[#1F1613] dark:text-[#FAF9F6] border-[#DCD4CA] dark:border-[#3D2E28]'
                              }`}
                            >
                              {t.halfKgLabel}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedWeights((prev) => ({ ...prev, [item.id]: '1' }))
                              }
                              className={`py-2 px-2.5 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                                weight === '1'
                                  ? 'bg-[#1F1613] dark:bg-amber-600 text-white border-[#1F1613] dark:border-amber-600'
                                  : 'bg-[#FAF9F6] dark:bg-[#140F0D] text-[#1F1613] dark:text-[#FAF9F6] border-[#DCD4CA] dark:border-[#3D2E28]'
                              }`}
                            >
                              {t.oneKgLabel}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="mt-5 pt-4 border-t border-[#EFECE6] dark:border-[#2E221D] flex flex-col sm:flex-row gap-2.5">
                        <button
                          type="button"
                          onClick={() => setModalProduct(item)}
                          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[42px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-xs sm:text-sm font-semibold shadow-[0_4px_0_#78350F] hover:bg-amber-800 dark:hover:bg-amber-500 active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{t.orderWhatsappBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onAddToBag(`${displayName} (${weight} kg · ${formatINR(price)})`)
                          }
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 min-h-[42px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.addToBagBtn}</span>
                        </button>
                      </div>
                    </TiltCard>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* ==================== VIEW 2: OWNER DAILY STOCK CONTROL ==================== */
          <div className="space-y-6 perspective-stage">
            {/* Section 1: Daily Dispatch & Slot Capacity */}
            <TiltCard
              maxTilt={3}
              interactiveScale={false}
              className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                  {t.section1Title}
                </h3>
                <button
                  type="button"
                  onClick={onResetDemo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.resetDemoBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Slots Left */}
                <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722]">
                  <p className="text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-2">
                    {t.slotsLeftLabel}
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateSlotsLeft(-1)}
                      aria-label="Decrease slots"
                      className="w-10 h-10 rounded-lg bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#3D2E28] flex items-center justify-center font-bold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-2xl font-bold tabular-nums min-w-[2.5rem] text-center text-[#1F1613] dark:text-[#FAF9F6]">
                      {state.settings.slotsLeft}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateSlotsLeft(1)}
                      aria-label="Increase slots"
                      className="w-10 h-10 rounded-lg bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#3D2E28] flex items-center justify-center font-bold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#7A6A62] dark:text-[#A99B92] mt-2">
                    {t.slotsHelp}
                  </p>
                </div>

                {/* Cutoff Time */}
                <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722]">
                  <label
                    htmlFor="occ-cutoff-input"
                    className="block text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-2"
                  >
                    {t.cutoffLabel}
                  </label>
                  <input
                    id="occ-cutoff-input"
                    type="text"
                    value={state.settings.cutoffTime}
                    onChange={(e) => updateCutoffTime(e.target.value)}
                    className={inputClass}
                  />
                  <p className="text-[11px] text-[#7A6A62] dark:text-[#A99B92] mt-2">
                    {t.cutoffHelp}
                  </p>
                </div>

                {/* WhatsApp Number */}
                <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722]">
                  <label
                    htmlFor="occ-wa-input"
                    className="block text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-2"
                  >
                    {t.waLabel}
                  </label>
                  <input
                    id="occ-wa-input"
                    type="text"
                    inputMode="numeric"
                    value={state.settings.whatsappNumber}
                    onChange={(e) => updateWhatsappNumber(e.target.value)}
                    className={`${inputClass} tabular-nums`}
                  />
                  <p className="text-[11px] text-[#7A6A62] dark:text-[#A99B92] mt-2">
                    {t.waHelp}
                  </p>
                </div>
              </div>
            </TiltCard>

            {/* Section 2: Quick Add Same-Day Item */}
            <TiltCard
              maxTilt={3}
              interactiveScale={false}
              className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6"
            >
              <h3 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6] mb-4">
                {t.section2Title}
              </h3>

              <form
                onSubmit={handleQuickAddProduct}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
              >
                <div className="lg:col-span-2">
                  <label
                    htmlFor="occ-new-name"
                    className="block text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-1.5"
                  >
                    {t.itemNameLabel}
                  </label>
                  <input
                    id="occ-new-name"
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={t.itemNamePlaceholder}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="occ-new-occasion"
                    className="block text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-1.5"
                  >
                    {t.occasionLabel}
                  </label>
                  <select
                    id="occ-new-occasion"
                    value={newOccasion}
                    onChange={(e) => setNewOccasion(e.target.value as OccasionType)}
                    className={inputClass}
                  >
                    {OCCASION_OPTIONS.map((occ) => (
                      <option key={occ} value={occ}>
                        {t.occasions[occ]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="occ-new-diet"
                    className="block text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-1.5"
                  >
                    {t.dietaryLabel}
                  </label>
                  <select
                    id="occ-new-diet"
                    value={newDietary}
                    onChange={(e) => setNewDietary(e.target.value as DietaryType)}
                    className={inputClass}
                  >
                    {DIETARY_OPTIONS.map((diet) => (
                      <option key={diet} value={diet}>
                        {t.dietaries[diet]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="occ-new-price"
                    className="block text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-1.5"
                  >
                    {t.priceLabel}
                  </label>
                  <input
                    id="occ-new-price"
                    type="number"
                    min={50}
                    step={10}
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>

                <div className="flex items-end gap-2">
                  <div className="w-24">
                    <label
                      htmlFor="occ-new-stock"
                      className="block text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-1.5"
                    >
                      {t.stockLabel}
                    </label>
                    <input
                      id="occ-new-stock"
                      type="number"
                      min={0}
                      max={99}
                      required
                      value={newStock}
                      onChange={(e) => setNewStock(e.target.value)}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-sm font-semibold hover:bg-amber-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{t.addBtn}</span>
                  </button>
                </div>
              </form>
            </TiltCard>

            {/* Section 3: Daily Stock Availability (Mobile Cards + Desktop Table) */}
            <TiltCard
              maxTilt={2}
              interactiveScale={false}
              className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-4 border-b border-[#EFECE6] dark:border-[#2E221D] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                    {t.section3Title}
                  </h3>
                  <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-0.5">
                    {t.section3Sub}
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                  {t.liveCountPrefix} {readyLiveCount} {t.liveCountMiddle} {state.products.length}{' '}
                  {t.liveCountSuffix}
                </span>
              </div>

              {/* Mobile Card Layout (< md) */}
              <div className="md:hidden divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
                {state.products.map((item) => (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm text-[#1F1613] dark:text-[#FAF9F6]">
                          {getDisplayName(item)}
                        </p>
                        <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] tabular-nums mt-0.5">
                          {t.occasions[item.occasion]} · {t.dietaries[item.dietary]} ·{' '}
                          {formatINR(item.priceHalfKg)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(item.id)}
                        aria-label={`${t.removeBtn} ${getDisplayName(item)}`}
                        className="p-2 rounded-lg text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#574942] dark:text-[#CFC4BC]">
                          {t.colReadyToday}:
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.readyToday}
                          aria-label={`${t.colReadyToday} ${getDisplayName(item)}`}
                          onClick={() => toggleItemReadyToday(item.id)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            item.readyToday
                              ? 'bg-emerald-600'
                              : 'bg-[#CFC4BC] dark:bg-[#3D2E28]'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                              item.readyToday ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustItemStock(item.id, -1)}
                          aria-label={`Decrease stock for ${getDisplayName(item)}`}
                          className="w-9 h-9 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] flex items-center justify-center font-bold cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold tabular-nums">
                          {item.stockLeft}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustItemStock(item.id, 1)}
                          aria-label={`Increase stock for ${getDisplayName(item)}`}
                          className="w-9 h-9 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] flex items-center justify-center font-bold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table (>= md) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EFECE6] dark:border-[#2E221D] text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                      <th className="py-3.5 px-5">{t.colItem}</th>
                      <th className="py-3.5 px-4">{t.colTags}</th>
                      <th className="py-3.5 px-4 text-right">{t.colPrice}</th>
                      <th className="py-3.5 px-4">{t.colReadyToday}</th>
                      <th className="py-3.5 px-4">{t.colStockLeft}</th>
                      <th className="py-3.5 px-5 text-right">{t.colAction}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6] dark:divide-[#2E221D] text-sm">
                    {state.products.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-[#FAF9F6] dark:hover:bg-[#17110F] transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <p className="font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                            {getDisplayName(item)}
                          </p>
                          <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] mt-0.5">
                            {getDisplayNote(item)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-[#574942] dark:text-[#CFC4BC]">
                          {t.occasions[item.occasion]} · {t.dietaries[item.dietary]}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold tabular-nums whitespace-nowrap">
                          {formatINR(item.priceHalfKg)}
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={item.readyToday}
                            aria-label={`${t.colReadyToday} ${getDisplayName(item)}`}
                            onClick={() => toggleItemReadyToday(item.id)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                              item.readyToday
                                ? 'bg-emerald-600'
                                : 'bg-[#CFC4BC] dark:bg-[#3D2E28]'
                            }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                item.readyToday ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => adjustItemStock(item.id, -1)}
                              aria-label={`Decrease stock for ${getDisplayName(item)}`}
                              className="w-8 h-8 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] flex items-center justify-center hover:border-amber-700 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center font-bold tabular-nums">
                              {item.stockLeft}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustItemStock(item.id, 1)}
                              aria-label={`Increase stock for ${getDisplayName(item)}`}
                              className="w-8 h-8 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] flex items-center justify-center hover:border-amber-700 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(item.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.removeBtn}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TiltCard>
          </div>
        )}
      </div>

      {/* Express Same-Day WhatsApp Checkout Modal */}
      {modalProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140E0C]/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="occ-modal-title"
          onClick={() => setModalProduct(null)}
        >
          <div
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl max-w-lg w-full border border-[#E6E0D8] dark:border-[#342722] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#EFECE6] dark:border-[#2E221D] bg-[#FAF9F6] dark:bg-[#16100E] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400">
                  {t.modalKicker}
                </p>
                <h3
                  id="occ-modal-title"
                  className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]"
                >
                  {t.modalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalProduct(null)}
                aria-label={t.cancelBtn}
                className="p-2 rounded-lg text-[#574942] dark:text-[#CFC4BC] hover:bg-[#EFECE6] dark:hover:bg-[#2A1F1B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Item Summary */}
              <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722] flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                    {t.occasions[modalProduct.occasion]} · {t.dietaries[modalProduct.dietary]}
                  </p>
                  <p className="font-serif text-base font-bold text-[#1F1613] dark:text-[#FAF9F6] mt-0.5">
                    {getDisplayName(modalProduct)}
                  </p>
                  <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-0.5 tabular-nums">
                    {modalWeight} kg · {modalReadyToday ? t.readyTodayBadge : t.nextDayBadge}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                    {formatINR(modalPrice)}
                  </p>
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {modalReadyToday
                      ? `${modalProduct.stockLeft} ${t.leftLabel}`
                      : t.advanceOrderLabel}
                  </p>
                </div>
              </div>

              {/* Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="occ-cust-name"
                    className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                  >
                    {t.yourNameLabel}
                  </label>
                  <input
                    id="occ-cust-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.yourNamePlaceholder}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="occ-cust-slot"
                    className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                  >
                    {t.slotLabel}
                  </label>
                  <select
                    id="occ-cust-slot"
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className={inputClass}
                  >
                    {t.slotsList.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="occ-cake-msg"
                  className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                >
                  {t.cakeMsgLabel}{' '}
                  <span className="font-normal text-[#7A6A62] dark:text-[#A99B92]">
                    {t.cakeMsgOptional}
                  </span>
                </label>
                <input
                  id="occ-cake-msg"
                  type="text"
                  maxLength={60}
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  placeholder={t.cakeMsgPlaceholder}
                  className={inputClass}
                />
              </div>

              {/* Live WhatsApp Slip Preview */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6B5B53] dark:text-[#A99B92]">
                    {t.slipPreviewLabel}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySlip}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 dark:text-amber-400 hover:underline cursor-pointer"
                  >
                    {copiedSlip ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{t.copySlipBtn}</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-[#EFEAE2] dark:bg-[#111918] border border-[#DCD4CA] dark:border-[#2E221D] text-xs font-sans text-[#1F1613] dark:text-[#FAF9F6] whitespace-pre-wrap leading-relaxed">
                  {slipText}
                </pre>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <a
                  href={`https://wa.me/${activeWa}?text=${encodeURIComponent(slipText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    onRecordExpressOrder?.({
                      customerName: customerName.trim() || 'Express Cake Guest',
                      productName: getDisplayName(modalProduct),
                      weight: modalWeight,
                      price: modalPrice,
                      slot: deliverySlot,
                      message: cakeMessage.trim(),
                    });
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[44px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{t.sendWhatsappBtn}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setModalProduct(null)}
                  className="py-3 px-4 min-h-[44px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 transition-colors cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Wrapper>
  );
}
