import React, { useMemo, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  MessageSquare,
  Navigation,
  ParkingCircle,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { formatINR } from '../data/partypilot';
import {
  buildQuickRouteAlertHref,
  findRiderById,
  findZoneById,
  QUICKROUTE_FULFILLMENTS,
  QUICKROUTE_RIDERS,
  QUICKROUTE_STATUSES,
  QUICKROUTE_ZONES,
  QuickRouteFulfillment,
  QuickRouteOrder,
  QuickRouteStatus,
} from '../data/quickroute';
import { Language, LocalizedContent } from '../data/translations';
import { TiltCard } from './TiltCard';

interface QuickRouteSectionProps {
  t: LocalizedContent['quickroute'];
  language: Language;
  orders: QuickRouteOrder[];
  onCreateTicket: (payload: {
    customerName: string;
    phone: string;
    itemsSummary: string;
    amount: number;
    fulfillment: QuickRouteFulfillment;
    zoneId: string;
  }) => void;
  onAutoAssignRider: (orderId: string) => void;
  onAssignRider: (orderId: string, riderId: string) => void;
  onUpdateStatus: (orderId: string, status: QuickRouteStatus) => void;
  onMarkAlertSent: (orderId: string) => void;
  onResetQueue: () => void;
  embedded?: boolean;
}

type QueueFilter = 'all' | 'delivery' | 'pickup';

export function QuickRouteSection({
  t,
  language,
  orders,
  onCreateTicket,
  onAutoAssignRider,
  onAssignRider,
  onUpdateStatus,
  onMarkAlertSent,
  onResetQueue,
  embedded = false,
}: QuickRouteSectionProps) {
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [itemsInput, setItemsInput] = useState('');
  const [amountInput, setAmountInput] = useState('320');
  const [fulfillment, setFulfillment] = useState<QuickRouteFulfillment>('Delivery Available');
  const [zoneId, setZoneId] = useState('patel-nagar');
  const [formError, setFormError] = useState<string | null>(null);
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('all');

  const kpis = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Completed');
    const deliveryEtas = activeOrders
      .filter((o) => o.fulfillment === 'Delivery Available')
      .map((o) => findZoneById(o.zoneId).etaMinutes);
    const avgEta =
      deliveryEtas.length > 0
        ? Math.round(deliveryEtas.reduce((sum, n) => sum + n, 0) / deliveryEtas.length)
        : 10;
    const pickupsReady = orders.filter(
      (o) =>
        o.fulfillment !== 'Delivery Available' &&
        (o.status === 'Pickup Ready (Free Parking)' || o.status === 'Queued')
    ).length;

    return {
      activeCount: activeOrders.length,
      ridersReady: QUICKROUTE_RIDERS.length,
      avgEta,
      pickupsReady,
    };
  }, [orders]);

  const riderLoadCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of QUICKROUTE_RIDERS) counts[r.id] = 0;
    for (const o of orders) {
      if (o.assignedRiderId && o.status !== 'Completed') {
        counts[o.assignedRiderId] = (counts[o.assignedRiderId] || 0) + 1;
      }
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (queueFilter === 'delivery') {
      return orders.filter((o) => o.fulfillment === 'Delivery Available');
    }
    if (queueFilter === 'pickup') {
      return orders.filter((o) => o.fulfillment !== 'Delivery Available');
    }
    return orders;
  }, [orders, queueFilter]);

  const handleFulfillmentChange = (nextFulfillment: QuickRouteFulfillment) => {
    setFulfillment(nextFulfillment);
    if (nextFulfillment === 'Delivery Available') {
      if (zoneId === 'store-counter') setZoneId('patel-nagar');
    } else {
      setZoneId('store-counter');
    }
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = nameInput.trim();
    const cleanedPhone = phoneInput.replace(/\D/g, '');
    const cleanedItems = itemsInput.trim();

    if (!cleanedName || cleanedPhone.length < 8 || cleanedPhone.length > 15) {
      setFormError(t.errNamePhone);
      return;
    }

    if (!cleanedItems) {
      setFormError(t.errItems);
      return;
    }

    setFormError(null);
    onCreateTicket({
      customerName: cleanedName,
      phone: cleanedPhone,
      itemsSummary: cleanedItems,
      amount: Math.max(0, Math.floor(Number(amountInput) || 0)),
      fulfillment,
      zoneId: fulfillment === 'Delivery Available' ? zoneId : 'store-counter',
    });

    setNameInput('');
    setPhoneInput('');
    setItemsInput('');
  };

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500';

  const Wrapper = embedded ? 'div' : 'section';

  return (
    <Wrapper
      id={embedded ? undefined : 'quickroute'}
      className={
        embedded
          ? 'py-4 sm:py-6 transition-colors duration-200'
          : 'py-16 lg:py-24 bg-[#F5F1EB] dark:bg-[#17110F] border-b border-[#E6E0D8] dark:border-[#2E221D] transition-colors duration-200'
      }
    >
      <div className={embedded ? 'space-y-8' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8'}>
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-amber-800 dark:text-amber-400 mb-2">
              {t.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1613] dark:text-[#FAF9F6] text-balance">
              {t.heading}
            </h2>
            <p className="mt-3 text-base text-[#574942] dark:text-[#CFC4BC] leading-relaxed">
              {t.subtitle}
            </p>
            <p className="mt-2 text-xs font-medium text-[#7A6A62] dark:text-[#A99B92]">
              {t.highlightsLine}
            </p>
          </div>

          <button
            type="button"
            onClick={onResetQueue}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-end"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t.resetQueueBtn}</span>
          </button>
        </div>

        {/* 4-Column 3D Dispatch KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 perspective-stage">
          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                {t.kpiQueue}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {kpis.activeCount}
              </p>
            </div>
            <Navigation
              className="w-6 h-6 text-amber-800 dark:text-amber-400 shrink-0"
              aria-hidden="true"
            />
          </TiltCard>

          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                {t.kpiRiders}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {kpis.ridersReady}
              </p>
            </div>
            <Bike
              className="w-6 h-6 text-emerald-700 dark:text-emerald-400 shrink-0"
              aria-hidden="true"
            />
          </TiltCard>

          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                {t.kpiAvgEta}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {kpis.avgEta} {t.minsUnit}
              </p>
            </div>
            <Clock
              className="w-6 h-6 text-amber-800 dark:text-amber-400 shrink-0"
              aria-hidden="true"
            />
          </TiltCard>

          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                {t.kpiPickupsReady}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                {kpis.pickupsReady}
              </p>
            </div>
            <ParkingCircle
              className="w-6 h-6 text-amber-800 dark:text-amber-400 shrink-0"
              aria-hidden="true"
            />
          </TiltCard>
        </div>

        {/* Active Kashipur Riders 3D Roster */}
        <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92] shrink-0">
            {t.riderRosterTitle}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
            {QUICKROUTE_RIDERS.map((rider) => (
              <div
                key={rider.id}
                className="flex items-center justify-between gap-3 border-t sm:border-t-0 sm:border-l border-[#EFECE6] dark:border-[#2E221D] pt-2 sm:pt-0 sm:pl-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] truncate">
                    {rider.name}
                  </p>
                  <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] truncate">
                    {rider.homeZone} · {rider.vehicle}
                  </p>
                </div>
                <span className="text-xs font-bold tabular-nums text-amber-800 dark:text-amber-400 shrink-0">
                  {riderLoadCounts[rider.id] || 0} {t.stopsUnit}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Mini-POS Ticket Creator + 3D Live Dispatch Board */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start perspective-stage">
          {/* Left: Mini-POS Ticket Form */}
          <div className="xl:col-span-4">
            <TiltCard
              maxTilt={3}
              interactiveScale={false}
              className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6"
            >
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                    {t.posTitle}
                  </h3>
                  <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-1">
                    {t.posSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="qr-name"
                      className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                    >
                      {t.nameLabel}
                    </label>
                    <input
                      id="qr-name"
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="qr-phone"
                      className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                    >
                      {t.phoneLabel}
                    </label>
                    <input
                      id="qr-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="qr-items"
                      className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                    >
                      {t.itemsLabel}
                    </label>
                    <input
                      id="qr-items"
                      type="text"
                      value={itemsInput}
                      onChange={(e) => setItemsInput(e.target.value)}
                      placeholder={t.itemsPlaceholder}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="qr-amount"
                      className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                    >
                      {t.amountLabel}
                    </label>
                    <input
                      id="qr-amount"
                      type="number"
                      min={0}
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="qr-fulfillment"
                    className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                  >
                    {t.fulfillmentLabel}
                  </label>
                  <select
                    id="qr-fulfillment"
                    value={fulfillment}
                    onChange={(e) =>
                      handleFulfillmentChange(e.target.value as QuickRouteFulfillment)
                    }
                    className={inputClass}
                  >
                    {QUICKROUTE_FULFILLMENTS.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="qr-zone"
                    className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                  >
                    {t.zoneLabel}
                  </label>
                  <select
                    id="qr-zone"
                    value={fulfillment === 'Delivery Available' ? zoneId : 'store-counter'}
                    disabled={fulfillment !== 'Delivery Available'}
                    onChange={(e) => setZoneId(e.target.value)}
                    className={`${inputClass} disabled:opacity-65`}
                  >
                    {QUICKROUTE_ZONES.filter((z) =>
                      fulfillment === 'Delivery Available'
                        ? z.id !== 'store-counter'
                        : z.id === 'store-counter'
                    ).map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {language === 'hi' ? zone.labelHi : zone.label}
                      </option>
                    ))}
                  </select>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-800 dark:text-red-300"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[46px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-sm font-semibold shadow-[0_4px_0_#78350F] hover:bg-amber-800 dark:hover:bg-amber-500 active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{t.createTicketBtn}</span>
                </button>
              </form>
            </TiltCard>
          </div>

          {/* Right: 3D Live Route & Pickup Dispatch Board */}
          <div className="xl:col-span-8">
            <TiltCard
              maxTilt={2}
              interactiveScale={false}
              className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-4 border-b border-[#EFECE6] dark:border-[#2E221D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                  {t.boardTitle}
                </h3>

                <div
                  role="group"
                  aria-label={t.boardTitle}
                  className="flex items-center gap-1 p-1 rounded-xl bg-[#EAE4DC] dark:bg-[#120D0B] border border-[#DCD4CA] dark:border-[#342722] w-full sm:w-fit overflow-x-auto"
                >
                  {(
                    [
                      { id: 'all', label: t.filterAll },
                      { id: 'delivery', label: t.filterDelivery },
                      { id: 'pickup', label: t.filterPickup },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setQueueFilter(tab.id)}
                      className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        queueFilter === tab.id
                          ? 'bg-white dark:bg-[#2A1F1B] text-[#1F1613] dark:text-[#FAF9F6] shadow-xs'
                          : 'text-[#574942] dark:text-[#B5A89F] hover:text-[#1F1613] dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="px-6 py-14 text-center text-sm text-[#6B5B53] dark:text-[#A99B92]">
                  {t.emptyQueue}
                </div>
              ) : (
                <>
                  {/* Mobile Card Layout (< md) */}
                  <div className="md:hidden divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
                    {filteredOrders.map((order) => {
                      const zone = findZoneById(order.zoneId);
                      const rider = findRiderById(order.assignedRiderId);
                      const isDelivery = order.fulfillment === 'Delivery Available';
                      const alertInfo = buildQuickRouteAlertHref(order, language);

                      return (
                        <div key={order.id} className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-baseline gap-2">
                                <span className="font-mono text-xs font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                                  {order.id}
                                </span>
                                <span className="font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                                  {order.customerName}
                                </span>
                              </div>
                              <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] tabular-nums mt-0.5">
                                {order.phone} · {order.fulfillment} · {order.createdAt}
                              </p>
                            </div>
                            <span className="font-bold text-sm tabular-nums text-[#1F1613] dark:text-[#FAF9F6]">
                              {formatINR(order.amount)}
                            </span>
                          </div>

                          <p className="text-xs text-[#574942] dark:text-[#CFC4BC]">
                            {order.itemsSummary}
                          </p>

                          <p className="text-xs font-medium text-[#1F1613] dark:text-[#FAF9F6] inline-flex items-center gap-1.5">
                            <MapPin
                              className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="tabular-nums">
                              {language === 'hi' ? zone.labelHi : zone.label}
                            </span>
                          </p>

                          {isDelivery && (
                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                aria-label={`${t.colRouteRider} ${order.id}`}
                                value={order.assignedRiderId || ''}
                                onChange={(e) => onAssignRider(order.id, e.target.value)}
                                className="flex-1 min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6]"
                              >
                                <option value="">{t.unassignedLabel}</option>
                                {QUICKROUTE_RIDERS.map((r) => (
                                  <option key={r.id} value={r.id}>
                                    {r.name}
                                  </option>
                                ))}
                              </select>
                              {!rider && (
                                <button
                                  type="button"
                                  onClick={() => onAutoAssignRider(order.id)}
                                  className="px-3 py-2 min-h-[38px] rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-300 cursor-pointer whitespace-nowrap"
                                >
                                  {t.autoAssignBtn}
                                </button>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <select
                              aria-label={`${t.colStatus} ${order.id}`}
                              value={order.status}
                              onChange={(e) =>
                                onUpdateStatus(order.id, e.target.value as QuickRouteStatus)
                              }
                              className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6]"
                            >
                              {QUICKROUTE_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            {order.alertSent ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t.alertSentLabel}</span>
                              </span>
                            ) : (
                              <a
                                href={alertInfo.href}
                                target={alertInfo.isSms ? undefined : '_blank'}
                                rel={alertInfo.isSms ? undefined : 'noopener noreferrer'}
                                onClick={() => onMarkAlertSent(order.id)}
                                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg text-white text-xs font-semibold transition-colors whitespace-nowrap ${
                                  alertInfo.isSms
                                    ? 'bg-[#1F1613] dark:bg-amber-600 hover:bg-[#3A2923] dark:hover:bg-amber-500'
                                    : 'bg-[#15803D] hover:bg-[#166534]'
                                }`}
                              >
                                {alertInfo.isSms ? (
                                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                                <span>
                                  {isDelivery ? t.sendTrackingBtn : t.sendPickupSmsBtn}
                                </span>
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table View (>= md) */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#EFECE6] dark:border-[#2E221D] text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                          <th className="py-3.5 px-4">{t.colOrder}</th>
                          <th className="py-3.5 px-4">{t.colRouteRider}</th>
                          <th className="py-3.5 px-4">{t.colStatus}</th>
                          <th className="py-3.5 px-4 text-right">{t.colAlerts}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE6] dark:divide-[#2E221D] text-sm">
                        {filteredOrders.map((order) => {
                          const zone = findZoneById(order.zoneId);
                          const rider = findRiderById(order.assignedRiderId);
                          const isDelivery = order.fulfillment === 'Delivery Available';
                          const alertInfo = buildQuickRouteAlertHref(order, language);

                          return (
                            <tr
                              key={order.id}
                              className="hover:bg-[#FAF9F6] dark:hover:bg-[#17110F] transition-colors"
                            >
                              <td className="py-4 px-4 align-top">
                                <div className="flex items-baseline gap-2">
                                  <span className="font-mono text-xs font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                                    {order.id}
                                  </span>
                                  <span className="font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                                    {order.customerName}
                                  </span>
                                  <span className="text-xs font-bold tabular-nums text-[#1F1613] dark:text-[#FAF9F6]">
                                    · {formatINR(order.amount)}
                                  </span>
                                </div>
                                <p className="text-xs text-[#574942] dark:text-[#CFC4BC] mt-1">
                                  {order.itemsSummary}
                                </p>
                                <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] tabular-nums mt-0.5">
                                  {order.phone} · {order.fulfillment} · {order.createdAt}
                                </p>
                              </td>

                              <td className="py-4 px-4 align-top space-y-2">
                                <p className="text-xs font-medium text-[#1F1613] dark:text-[#FAF9F6] inline-flex items-center gap-1.5">
                                  <MapPin
                                    className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span className="tabular-nums">
                                    {language === 'hi' ? zone.labelHi : zone.label}
                                  </span>
                                </p>

                                {isDelivery && (
                                  <div className="flex flex-wrap items-center gap-2">
                                    <select
                                      aria-label={`${t.colRouteRider} ${order.id}`}
                                      value={order.assignedRiderId || ''}
                                      onChange={(e) => onAssignRider(order.id, e.target.value)}
                                      className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6]"
                                    >
                                      <option value="">{t.unassignedLabel}</option>
                                      {QUICKROUTE_RIDERS.map((r) => (
                                        <option key={r.id} value={r.id}>
                                          {r.name}
                                        </option>
                                      ))}
                                    </select>

                                    {!rider && (
                                      <button
                                        type="button"
                                        onClick={() => onAutoAssignRider(order.id)}
                                        className="px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100 cursor-pointer whitespace-nowrap"
                                      >
                                        {t.autoAssignBtn}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>

                              <td className="py-4 px-4 align-top">
                                <select
                                  aria-label={`${t.colStatus} ${order.id}`}
                                  value={order.status}
                                  onChange={(e) =>
                                    onUpdateStatus(order.id, e.target.value as QuickRouteStatus)
                                  }
                                  className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6]"
                                >
                                  {QUICKROUTE_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </td>

                              <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                                {order.alertSent ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{t.alertSentLabel}</span>
                                  </span>
                                ) : (
                                  <a
                                    href={alertInfo.href}
                                    target={alertInfo.isSms ? undefined : '_blank'}
                                    rel={alertInfo.isSms ? undefined : 'noopener noreferrer'}
                                    onClick={() => onMarkAlertSent(order.id)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-semibold transition-colors whitespace-nowrap ${
                                      alertInfo.isSms
                                        ? 'bg-[#1F1613] dark:bg-amber-600 hover:bg-[#3A2923] dark:hover:bg-amber-500'
                                        : 'bg-[#15803D] hover:bg-[#166534]'
                                    }`}
                                  >
                                    {alertInfo.isSms ? (
                                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                                    ) : (
                                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                    )}
                                    <span>
                                      {isDelivery ? t.sendTrackingBtn : t.sendPickupSmsBtn}
                                    </span>
                                  </a>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </TiltCard>
          </div>
        </div>
      </div>
    </Wrapper>
  );
}
