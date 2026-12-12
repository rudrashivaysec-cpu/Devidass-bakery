import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  PackageCheck,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import {
  computeFreshTrackForecast,
  FreshTrackCategory,
  FreshTrackItem,
} from '../data/freshtrack';
import { formatINR } from '../data/partypilot';
import { Language, LocalizedContent } from '../data/translations';
import { TiltCard } from './TiltCard';

interface FreshTrackSectionProps {
  t: LocalizedContent['freshtrack'];
  language: Language;
  items: FreshTrackItem[];
  onRecordSale: (id: string) => void;
  onAddPrepBatch: (id: string) => void;
  onResetBatches: () => void;
  onOpenBakeBot: () => void;
  embedded?: boolean;
}

type CategoryFilter = 'all' | FreshTrackCategory;

export function FreshTrackSection({
  t,
  language,
  items,
  onRecordSale,
  onAddPrepBatch,
  onResetBatches,
  onOpenBakeBot,
  embedded = false,
}: FreshTrackSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const summary = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        const forecast = computeFreshTrackForecast(item);
        acc.prepared += item.preparedToday;
        acc.sold += item.soldToday;
        acc.wasteRiskValue += forecast.wasteValueAtClose;
        if (forecast.status !== 'optimal') {
          acc.adjustments += 1;
        }
        return acc;
      },
      { prepared: 0, sold: 0, wasteRiskValue: 0, adjustments: 0 }
    );
  }, [items]);

  const filteredItems = useMemo(() => {
    if (categoryFilter === 'all') return items;
    return items.filter((item) => item.category === categoryFilter);
  }, [items, categoryFilter]);

  const categories: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: t.allCategories },
    { id: 'bakery', label: t.catBakery },
    { id: 'breads', label: t.catBreads },
    { id: 'savory', label: t.catSavory },
    { id: 'beverages', label: t.catBeverages },
  ];

  const Wrapper = embedded ? 'div' : 'section';

  return (
    <Wrapper
      id={embedded ? undefined : 'freshtrack'}
      className={
        embedded
          ? 'py-4 sm:py-6 transition-colors duration-200'
          : 'py-16 lg:py-24 bg-[#F5F1EB] dark:bg-[#17110F] border-b border-[#E6E0D8] dark:border-[#2E221D] transition-colors duration-200'
      }
    >
      <div className={embedded ? 'space-y-8' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8'}>
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-amber-800 dark:text-amber-400 mb-2">
              {t.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1613] dark:text-[#FAF9F6] text-balance">
              {t.heading}
            </h2>
            <p className="mt-3 text-base text-[#574942] dark:text-[#CFC4BC] leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenBakeBot}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white text-sm font-semibold shadow-[0_4px_0_#78350F] hover:bg-amber-800 dark:hover:bg-amber-500 active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap"
            >
              <Bot className="w-4 h-4" aria-hidden="true" />
              <span>{t.openBakeBotBtn}</span>
            </button>
            <button
              type="button"
              onClick={onResetBatches}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.resetBatchBtn}</span>
            </button>
          </div>
        </div>

        {/* 4-Column 3D Inventory KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 perspective-stage">
          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5"
          >
            <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
              {t.kpiPrepared}
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
              {summary.prepared} {t.pcsUnit}
            </p>
          </TiltCard>

          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5"
          >
            <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
              {t.kpiSold}
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {summary.sold} {t.pcsUnit}
            </p>
          </TiltCard>

          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5"
          >
            <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
              {t.kpiAtRiskValue}
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-amber-800 dark:text-amber-400 tabular-nums">
              {formatINR(summary.wasteRiskValue)}
            </p>
          </TiltCard>

          <TiltCard
            maxTilt={6}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-5"
          >
            <p className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
              {t.kpiAdjustments}
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
              {summary.adjustments}
            </p>
          </TiltCard>
        </div>

        {/* Filter Controls + Live Sync Info */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="group"
            aria-label={t.allCategories}
            className="flex items-center gap-1 p-1 rounded-xl bg-[#EAE4DC] dark:bg-[#120D0B] border border-[#DCD4CA] dark:border-[#342722] w-full md:w-fit overflow-x-auto"
          >
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'bg-white dark:bg-[#2A1F1B] text-[#1F1613] dark:text-[#FAF9F6] shadow-xs'
                    : 'text-[#574942] dark:text-[#B5A89F] hover:text-[#1F1613] dark:hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <p className="text-xs font-medium text-[#574942] dark:text-[#CFC4BC] flex items-center gap-2">
            <PackageCheck
              className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span>{t.syncBanner}</span>
          </p>
        </div>

        {/* 3D Inventory & Smart Batch Panel */}
        <div className="perspective-stage">
          <TiltCard
            maxTilt={2}
            interactiveScale={false}
            className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden"
          >
            {/* Mobile Card View (< md) */}
            <div className="md:hidden divide-y divide-[#EFECE6] dark:divide-[#2E221D]">
              {filteredItems.map((item) => {
                const forecast = computeFreshTrackForecast(item);
                const displayName = language === 'hi' ? item.nameHi : item.name;
                const canRecordSale = forecast.remaining > 0;
                const deltaLabel =
                  forecast.deltaFromToday > 0
                    ? `+${forecast.deltaFromToday}`
                    : `${forecast.deltaFromToday}`;

                return (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-base text-[#1F1613] dark:text-[#FAF9F6]">
                          {displayName}
                        </p>
                        <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] tabular-nums mt-0.5">
                          ₹{item.unitPrice} · {t.shelfLifeLabel}:{' '}
                          {item.shelfLifeHours >= 48
                            ? `${Math.round(item.shelfLifeHours / 24)}d`
                            : `${item.shelfLifeHours} ${t.hoursSuffix}`}
                        </p>
                      </div>

                      {forecast.status === 'low' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 dark:text-amber-400 shrink-0">
                          <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.statusLow}</span>
                        </span>
                      )}
                      {forecast.status === 'optimal' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.statusOptimal}</span>
                        </span>
                      )}
                      {forecast.status === 'surplus' && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 shrink-0">
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{formatINR(forecast.wasteValueAtClose)}</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-2 border-y border-[#EFECE6] dark:border-[#2E221D] text-center text-xs tabular-nums">
                      <div>
                        <p className="text-[#7A6A62] dark:text-[#A99B92]">{t.colPrepared}</p>
                        <p className="font-bold text-[#1F1613] dark:text-[#FAF9F6] mt-0.5">
                          {item.preparedToday}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#7A6A62] dark:text-[#A99B92]">{t.colSold}</p>
                        <p className="font-bold text-[#1F1613] dark:text-[#FAF9F6] mt-0.5">
                          {item.soldToday} ({forecast.sellThroughPct}%)
                        </p>
                      </div>
                      <div>
                        <p className="text-[#7A6A62] dark:text-[#A99B92]">{t.colRemaining}</p>
                        <p className="font-bold text-amber-800 dark:text-amber-400 mt-0.5">
                          {forecast.remaining}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs">
                        <p className="font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                          {t.bakeLabel} {forecast.recommendedTomorrow} {t.pcsUnit} ({deltaLabel})
                        </p>
                        <p className="text-[#6B5B53] dark:text-[#A99B92]">
                          {forecast.status === 'low'
                            ? t.reasonLow
                            : forecast.status === 'surplus'
                            ? t.reasonSurplus
                            : t.reasonOptimal}
                        </p>
                      </div>

                      <div className="inline-flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={!canRecordSale}
                          onClick={() => onRecordSale(item.id)}
                          className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                            canRecordSale
                              ? 'bg-[#FAF9F6] dark:bg-[#140F0D] border-[#DCD4CA] dark:border-[#3D2E28] text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 cursor-pointer'
                              : 'bg-[#F5F1EB] dark:bg-[#17110F] border-transparent text-[#A89B93] dark:text-[#574942] cursor-not-allowed'
                          }`}
                        >
                          {t.recordSaleBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => onAddPrepBatch(item.id)}
                          className="px-3 py-2 min-h-[38px] rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {t.addPrepBtn}
                        </button>
                      </div>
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
                    <th className="py-3.5 px-4">{t.colItem}</th>
                    <th className="py-3.5 px-4 text-right">{t.colPrepared}</th>
                    <th className="py-3.5 px-4 text-right">{t.colSold}</th>
                    <th className="py-3.5 px-4 text-right">{t.colRemaining}</th>
                    <th className="py-3.5 px-4">{t.colStatus}</th>
                    <th className="py-3.5 px-4">{t.colTomorrowPlan}</th>
                    <th className="py-3.5 px-4 text-right">{t.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6] dark:divide-[#2E221D] text-sm">
                  {filteredItems.map((item) => {
                    const forecast = computeFreshTrackForecast(item);
                    const displayName = language === 'hi' ? item.nameHi : item.name;
                    const canRecordSale = forecast.remaining > 0;
                    const deltaLabel =
                      forecast.deltaFromToday > 0
                        ? `+${forecast.deltaFromToday}`
                        : `${forecast.deltaFromToday}`;

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#FAF9F6] dark:hover:bg-[#17110F] transition-colors"
                      >
                        <td className="py-4 px-4 align-middle">
                          <p className="font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                            {displayName}
                          </p>
                          <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] tabular-nums mt-0.5">
                            ₹{item.unitPrice} · {t.shelfLifeLabel}:{' '}
                            {item.shelfLifeHours >= 48
                              ? `${Math.round(item.shelfLifeHours / 24)}d`
                              : `${item.shelfLifeHours} ${t.hoursSuffix}`}{' '}
                            · {t.avg7dLabel}: {item.avgLast7Days} {t.pcsUnit}
                          </p>
                        </td>

                        <td className="py-4 px-4 text-right font-medium text-[#574942] dark:text-[#CFC4BC] tabular-nums whitespace-nowrap">
                          {item.preparedToday}
                        </td>

                        <td className="py-4 px-4 text-right font-semibold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums whitespace-nowrap">
                          {item.soldToday}{' '}
                          <span className="text-xs font-normal text-[#7A6A62] dark:text-[#A99B92]">
                            ({forecast.sellThroughPct}%)
                          </span>
                        </td>

                        <td className="py-4 px-4 text-right font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums whitespace-nowrap">
                          {forecast.remaining}
                        </td>

                        <td className="py-4 px-4 align-middle whitespace-nowrap">
                          {forecast.status === 'low' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-400">
                              <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{t.statusLow}</span>
                            </span>
                          )}
                          {forecast.status === 'optimal' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{t.statusOptimal}</span>
                            </span>
                          )}
                          {forecast.status === 'surplus' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                {t.statusSurplus} ({formatINR(forecast.wasteValueAtClose)})
                              </span>
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-4 align-middle">
                          <p className="font-bold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums whitespace-nowrap">
                            {t.bakeLabel} {forecast.recommendedTomorrow} {t.pcsUnit}{' '}
                            <span
                              className={`text-xs font-semibold ${
                                forecast.deltaFromToday > 0
                                  ? 'text-amber-800 dark:text-amber-400'
                                  : forecast.deltaFromToday < 0
                                  ? 'text-red-700 dark:text-red-400'
                                  : 'text-emerald-700 dark:text-emerald-400'
                              }`}
                            >
                              ({deltaLabel} {t.pcsUnit})
                            </span>
                          </p>
                          <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-0.5">
                            {forecast.status === 'low'
                              ? t.reasonLow
                              : forecast.status === 'surplus'
                              ? t.reasonSurplus
                              : t.reasonOptimal}
                          </p>
                        </td>

                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={!canRecordSale}
                              onClick={() => onRecordSale(item.id)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                                canRecordSale
                                  ? 'bg-[#FAF9F6] dark:bg-[#140F0D] border-[#DCD4CA] dark:border-[#3D2E28] text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 cursor-pointer'
                                  : 'bg-[#F5F1EB] dark:bg-[#17110F] border-transparent text-[#A89B93] dark:text-[#574942] cursor-not-allowed'
                              }`}
                            >
                              {t.recordSaleBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => onAddPrepBatch(item.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {t.addPrepBtn}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </TiltCard>
        </div>
      </div>
    </Wrapper>
  );
}
