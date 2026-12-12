import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  RotateCcw,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  buildLoyaltyWhatsAppUrl,
  getUnlockedReward,
  LOYAL_PAYMENT_METHODS,
  LOYAL_VISIT_MODES,
  LocalLoyalCustomer,
  LoyalPaymentMethod,
  LoyalVisitMode,
} from '../data/localloyal';
import { formatINR } from '../data/partypilot';
import { Language, LocalizedContent } from '../data/translations';
import { TiltCard } from './TiltCard';

interface LocalLoyalSectionProps {
  t: LocalizedContent['localloyal'];
  language: Language;
  customers: LocalLoyalCustomer[];
  onRecordCheckIn: (payload: {
    name: string;
    phone: string;
    billAmount: number;
    visitMode: LoyalVisitMode;
    paymentMethod: LoyalPaymentMethod;
  }) => void;
  onMarkOfferSent: (id: string) => void;
  onResetDemo: () => void;
  embedded?: boolean;
}

export function LocalLoyalSection({
  t,
  language,
  customers,
  onRecordCheckIn,
  onMarkOfferSent,
  onResetDemo,
  embedded = false,
}: LocalLoyalSectionProps) {
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [billInput, setBillInput] = useState('250');
  const [visitMode, setVisitMode] = useState<LoyalVisitMode>('In-store Shopping');
  const [paymentMethod, setPaymentMethod] = useState<LoyalPaymentMethod>('NFC Mobile Payment');
  const [formFeedback, setFormFeedback] = useState<{ text: string; isError?: boolean } | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState('');

  const kpis = useMemo(() => {
    const totalMembers = customers.length;
    const repeatCount = customers.filter((c) => c.visits >= 2).length;
    const repeatPct = totalMembers > 0 ? Math.round((repeatCount / totalMembers) * 100) : 0;
    const nfcDebitCount = customers.filter(
      (c) =>
        c.lastPaymentMethod === 'NFC Mobile Payment' || c.lastPaymentMethod === 'Debit Card'
    ).length;
    const nfcDebitPct =
      totalMembers > 0 ? Math.round((nfcDebitCount / totalMembers) * 100) : 0;
    const readyRewards = customers.filter(
      (c) => getUnlockedReward(c.points) !== null && !c.whatsappSent
    ).length;

    return { totalMembers, repeatCount, repeatPct, nfcDebitPct, readyRewards };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      [c.name, c.phone, c.id, c.lastPaymentMethod, c.lastVisitMode]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [customers, searchQuery]);

  const handleSubmitCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nameInput.trim();
    const cleanedPhone = phoneInput.replace(/\D/g, '');
    const billAmount = Math.floor(Number(billInput) || 0);

    if (!trimmedName || cleanedPhone.length < 8 || cleanedPhone.length > 15) {
      setFormFeedback({ text: t.errNamePhone, isError: true });
      return;
    }

    if (billAmount < 10) {
      setFormFeedback({ text: t.errBill, isError: true });
      return;
    }

    onRecordCheckIn({
      name: trimmedName,
      phone: cleanedPhone,
      billAmount,
      visitMode,
      paymentMethod,
    });

    const earnedPts = Math.max(1, Math.floor(billAmount / 10));
    setFormFeedback({ text: `${t.checkinSuccess} (+${earnedPts} ${t.ptsLabel})` });
    setNameInput('');
    setPhoneInput('');
  };

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500';

  const Wrapper = embedded ? 'div' : 'section';

  return (
    <Wrapper
      id={embedded ? undefined : 'localloyal'}
      className={
        embedded
          ? 'py-4 sm:py-6 transition-colors duration-200'
          : 'py-16 lg:py-24 bg-[#FAF9F6] dark:bg-[#120D0B] border-b border-[#E6E0D8] dark:border-[#2E221D] transition-colors duration-200'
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
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-end"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t.resetDemoBtn}</span>
          </button>
        </div>

        {/* 4-Column 3D Retention & Payment Telemetry Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 perspective-stage">
          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                {t.kpiMembers}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {kpis.totalMembers}
              </p>
            </div>
            <Users className="w-6 h-6 text-amber-800 dark:text-amber-400 shrink-0" aria-hidden="true" />
          </TiltCard>

          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                {t.kpiRepeatRate}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {kpis.repeatPct}%{' '}
                <span className="text-sm font-medium text-[#7A6A62] dark:text-[#A99B92]">
                  ({kpis.repeatCount}/{kpis.totalMembers})
                </span>
              </p>
            </div>
            <CheckCircle2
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
                {t.kpiNfcShare}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {kpis.nfcDebitPct}%
              </p>
            </div>
            <CreditCard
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
                {t.kpiReadyRewards}
              </p>
              <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                {kpis.readyRewards}
              </p>
            </div>
            <Award className="w-6 h-6 text-amber-800 dark:text-amber-400 shrink-0" aria-hidden="true" />
          </TiltCard>
        </div>

        {/* Main 3D Workspace Split */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start perspective-stage">
          {/* Left: In-Store Visit Check-In Form */}
          <div className="xl:col-span-4">
            <TiltCard
              maxTilt={3}
              interactiveScale={false}
              className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6"
            >
              <form onSubmit={handleSubmitCheckIn} className="space-y-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                    {t.checkinTitle}
                  </h3>
                  <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-1">
                    {t.checkinSubtitle}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="ll-name"
                    className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                  >
                    {t.nameLabel}
                  </label>
                  <input
                    id="ll-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="ll-phone"
                      className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                    >
                      {t.phoneLabel}
                    </label>
                    <input
                      id="ll-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ll-bill"
                      className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                    >
                      {t.billLabel}
                    </label>
                    <input
                      id="ll-bill"
                      type="number"
                      min={10}
                      value={billInput}
                      onChange={(e) => setBillInput(e.target.value)}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ll-visit-mode"
                    className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                  >
                    {t.visitModeLabel}
                  </label>
                  <select
                    id="ll-visit-mode"
                    value={visitMode}
                    onChange={(e) => setVisitMode(e.target.value as LoyalVisitMode)}
                    className={inputClass}
                  >
                    {LOYAL_VISIT_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ll-payment-method"
                    className="block text-xs font-semibold text-[#574942] dark:text-[#CFC4BC] mb-1.5"
                  >
                    {t.paymentMethodLabel}
                  </label>
                  <select
                    id="ll-payment-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as LoyalPaymentMethod)}
                    className={inputClass}
                  >
                    {LOYAL_PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] tabular-nums">{t.ptsHint}</p>

                {formFeedback && (
                  <p
                    role="status"
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
                      formFeedback.isError
                        ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
                        : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                    }`}
                  >
                    {formFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[46px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-sm font-semibold shadow-[0_4px_0_#78350F] hover:bg-amber-800 dark:hover:bg-amber-500 active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{t.submitCheckinBtn}</span>
                </button>
              </form>
            </TiltCard>
          </div>

          {/* Right: Customer Retention & Reward Ledger */}
          <div className="xl:col-span-8">
            <TiltCard
              maxTilt={2}
              interactiveScale={false}
              className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-4 border-b border-[#EFECE6] dark:border-[#2E221D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                  {t.ledgerTitle}
                </h3>

                <div className="relative w-full sm:w-auto">
                  <Search
                    className="w-4 h-4 text-[#7A6A62] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="pl-9 pr-3 py-2 min-h-[40px] w-full sm:w-64 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6]"
                  />
                </div>
              </div>

              {filteredCustomers.length === 0 ? (
                <div className="px-6 py-14 text-center text-sm text-[#6B5B53] dark:text-[#A99B92]">
                  {t.emptyList}
                </div>
              ) : (
                <>
                  {/* Mobile Card Layout (< md) */}
                  <div className="md:hidden divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
                    {filteredCustomers.map((customer) => {
                      const reward = getUnlockedReward(customer.points);
                      const ptsNeeded = Math.max(0, 100 - customer.points);

                      return (
                        <div key={customer.id} className="p-4 space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                                {customer.name}
                              </p>
                              <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                                {customer.id} · {customer.phone}
                              </p>
                            </div>
                            <div className="text-right tabular-nums">
                              <p className="font-bold text-sm text-[#1F1613] dark:text-[#FAF9F6]">
                                {customer.points} {t.ptsLabel}
                              </p>
                              <p className="text-xs text-[#7A6A62] dark:text-[#A99B92]">
                                {customer.visits} {t.visitsLabel} · {formatINR(customer.lifetimeSpend)}
                              </p>
                            </div>
                          </div>

                          <p className="text-xs text-[#574942] dark:text-[#CFC4BC]">
                            {customer.lastVisitMode} · {customer.lastPaymentMethod} ·{' '}
                            {customer.lastVisitDate}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            {reward ? (
                              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                {language === 'hi' ? reward.titleHi : reward.titleEn}
                              </span>
                            ) : (
                              <span className="text-xs text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                                {ptsNeeded} {t.nextGoalPrefix}
                              </span>
                            )}

                            {reward ? (
                              customer.whatsappSent ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92]">
                                  <CheckCircle2
                                    className="w-3.5 h-3.5 text-emerald-600"
                                    aria-hidden="true"
                                  />
                                  <span>{t.offerSentLabel}</span>
                                </span>
                              ) : (
                                <a
                                  href={buildLoyaltyWhatsAppUrl(customer, reward, language)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => onMarkOfferSent(customer.id)}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{t.sendOfferBtn}</span>
                                </a>
                              )
                            ) : (
                              <span className="text-xs text-[#8C7B73] dark:text-[#6B5B53]">
                                {t.noRewardYet}
                              </span>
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
                          <th className="py-3.5 px-4">{t.colCustomer}</th>
                          <th className="py-3.5 px-4">{t.colVisitPayment}</th>
                          <th className="py-3.5 px-4 text-right">{t.colPointsVisits}</th>
                          <th className="py-3.5 px-4">{t.colReward}</th>
                          <th className="py-3.5 px-4 text-right">{t.colWhatsapp}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE6] dark:divide-[#2E221D] text-sm">
                        {filteredCustomers.map((customer) => {
                          const reward = getUnlockedReward(customer.points);
                          const ptsNeeded = Math.max(0, 100 - customer.points);

                          return (
                            <tr
                              key={customer.id}
                              className="hover:bg-[#FAF9F6] dark:hover:bg-[#17110F] transition-colors"
                            >
                              <td className="py-3.5 px-4 align-top">
                                <p className="font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                                  {customer.name}
                                </p>
                                <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                                  {customer.id} · {customer.phone}
                                </p>
                              </td>

                              <td className="py-3.5 px-4 align-top text-xs text-[#574942] dark:text-[#CFC4BC]">
                                <p className="font-medium text-[#1F1613] dark:text-[#FAF9F6]">
                                  {customer.lastVisitMode}
                                </p>
                                <p className="text-[#7A6A62] dark:text-[#A99B92]">
                                  {customer.lastPaymentMethod} · {customer.lastVisitDate}
                                </p>
                              </td>

                              <td className="py-3.5 px-4 align-top text-right tabular-nums whitespace-nowrap">
                                <p className="font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                                  {customer.points} {t.ptsLabel}
                                </p>
                                <p className="text-xs text-[#7A6A62] dark:text-[#A99B92]">
                                  {customer.visits} {t.visitsLabel} · {formatINR(customer.lifetimeSpend)}{' '}
                                  {t.lifetimeLabel}
                                </p>
                              </td>

                              <td className="py-3.5 px-4 align-top text-xs">
                                {reward ? (
                                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    {language === 'hi' ? reward.titleHi : reward.titleEn}
                                  </span>
                                ) : (
                                  <span className="text-[#6B5B53] dark:text-[#A99B92] tabular-nums">
                                    {ptsNeeded} {t.nextGoalPrefix}
                                  </span>
                                )}
                              </td>

                              <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                                {reward ? (
                                  customer.whatsappSent ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B5B53] dark:text-[#A99B92]">
                                      <CheckCircle2
                                        className="w-3.5 h-3.5 text-emerald-600"
                                        aria-hidden="true"
                                      />
                                      <span>{t.offerSentLabel}</span>
                                    </span>
                                  ) : (
                                    <a
                                      href={buildLoyaltyWhatsAppUrl(customer, reward, language)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => onMarkOfferSent(customer.id)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>{t.sendOfferBtn}</span>
                                    </a>
                                  )
                                ) : (
                                  <span className="text-xs text-[#8C7B73] dark:text-[#6B5B53]">
                                    {t.noRewardYet}
                                  </span>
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
