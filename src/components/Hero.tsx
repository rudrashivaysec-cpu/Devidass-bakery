import { ArrowRight, Globe, Lock, Moon, Phone, Star, Sun, UserCheck } from 'lucide-react';
import { STORE_INFO } from '../data/menu';
import { Language, LocalizedContent, ThemeMode } from '../data/translations';
import { HeroShowcaseArtwork } from './BakeryArtwork';
import { TiltCard } from './TiltCard';

interface HeroProps {
  t: LocalizedContent['hero'];
  controlsText: LocalizedContent['controls'];
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
}

export function Hero({
  t,
  controlsText,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  onOpenAdmin,
}: HeroProps) {
  return (
    <section
      id="home"
      className="relative border-b border-[#E6E0D8] dark:border-[#2E221D] bg-[#FAF9F6] dark:bg-[#120D0B] pt-8 pb-14 lg:pt-12 lg:pb-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Utility Controls Row (Language, Theme, BakeBot & Admin) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-[#E6E0D8] dark:border-[#2E221D]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-[#6B5B53] dark:text-[#B5A89F]">
            <span className="inline-flex items-center gap-1 text-[#1F1613] dark:text-[#FAF9F6] font-semibold tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
              {t.ratingText}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-semibold text-amber-800 dark:text-amber-400">
              {STORE_INFO.priceRange}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.locationTag}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Language Switcher */}
            <div
              role="group"
              aria-label={controlsText.languageLabel}
              className="inline-flex items-center p-1 rounded-lg bg-[#EFECE6] dark:bg-[#1E1613] border border-[#E6E0D8] dark:border-[#342722]"
            >
              <Globe
                className="w-3.5 h-3.5 text-[#7A6A62] dark:text-[#A99B92] ml-2 mr-1.5"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'en'
                    ? 'bg-white dark:bg-[#2F231E] text-[#1F1613] dark:text-[#FAF9F6] shadow-xs'
                    : 'text-[#574942] dark:text-[#B5A89F] hover:text-[#1F1613] dark:hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('hi')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  language === 'hi'
                    ? 'bg-white dark:bg-[#2F231E] text-[#1F1613] dark:text-[#FAF9F6] shadow-xs'
                    : 'text-[#574942] dark:text-[#B5A89F] hover:text-[#1F1613] dark:hover:text-white'
                }`}
              >
                हिंदी
              </button>
            </div>

            {/* Light / Dark Theme Switch */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`${controlsText.themeLabel}: ${
                theme === 'dark' ? controlsText.darkMode : controlsText.lightMode
              }`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg bg-[#EFECE6] dark:bg-[#1E1613] border border-[#E6E0D8] dark:border-[#342722] text-xs font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:bg-[#E6E0D8] dark:hover:bg-[#2A1F1B] transition-colors whitespace-nowrap cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>{controlsText.lightMode}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
                  <span>{controlsText.darkMode}</span>
                </>
              )}
            </button>

            {/* Customer Panel vs Admin Panel Switcher */}
            <div
              role="group"
              aria-label="Panel Switcher"
              className="inline-flex items-center p-1 rounded-lg bg-[#EFECE6] dark:bg-[#1E1613] border border-[#E6E0D8] dark:border-[#342722]"
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-white dark:bg-[#2F231E] text-[#1F1613] dark:text-[#FAF9F6] shadow-xs whitespace-nowrap">
                <UserCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>{controlsText.customerPanel}</span>
              </span>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-[#574942] dark:text-[#B5A89F] hover:text-[#1F1613] dark:hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" aria-hidden="true" />
                <span>{controlsText.adminPanel}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Storefront Copy */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h1 className="font-serif text-[clamp(2.4rem,4.4vw,4rem)] font-bold leading-[1.1] tracking-tight text-[#1F1613] dark:text-[#FAF9F6] text-balance mb-6">
              {t.headlinePrefix}{' '}
              <span className="text-amber-700 dark:text-amber-400 italic">
                {t.headlineAccent}
              </span>{' '}
              {t.headlineSuffix}
            </h1>

            <p className="text-base sm:text-lg text-[#574942] dark:text-[#CFC4BC] leading-relaxed max-w-xl mb-8">
              {t.description}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <a
                href="#menu"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] rounded-xl bg-amber-700 dark:bg-amber-600 text-white font-semibold text-base shadow-[0_6px_0_#78350F] dark:shadow-[0_6px_0_#92400E] hover:bg-amber-800 dark:hover:bg-amber-500 active:translate-y-[4px] active:shadow-[0_2px_0_#78350F] transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#120D0B]"
              >
                <span>{t.exploreMenu}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={STORE_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] text-[#1F1613] dark:text-[#FAF9F6] font-semibold text-base shadow-[0_4px_0_#E6E0D8] dark:shadow-[0_4px_0_#2A1F1B] hover:border-amber-700/50 hover:bg-[#F5F1EB] dark:hover:bg-[#2A1F1B] active:translate-y-[2px] transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#120D0B]"
              >
                <Phone className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                <span className="tabular-nums">
                  {t.callPrefix} {STORE_INFO.phoneDisplay}
                </span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive 3D Patisserie Showcase */}
          <div className="lg:col-span-6 perspective-stage flex items-stretch">
            <TiltCard
              maxTilt={8}
              className="w-full rounded-2xl bg-[#1C1411] dark:bg-[#19120F] p-4 sm:p-5 shadow-[0_24px_48px_-14px_rgba(31,22,19,0.42),0_5px_0_0_#3B2A23] border border-[#3B2A23] dark:border-[#342722] flex flex-col justify-between"
            >
              <div className="w-full aspect-[460/340] rounded-xl overflow-hidden bg-[#160F0C]">
                <HeroShowcaseArtwork />
              </div>

              <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#E5DDD5]">
                <span className="font-medium">{t.showcaseTags}</span>
                <span className="tabular-nums text-amber-400 font-semibold">
                  {t.openHoursPrefix} {STORE_INFO.hoursTime}
                </span>
              </div>
            </TiltCard>
          </div>
        </div>

        {/* Full-Width 3D Storefront Essentials Row */}
        <div className="mt-12 pt-8 border-t border-[#E6E0D8] dark:border-[#2E221D] grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6 perspective-stage">
          <TiltCard
            maxTilt={6}
            className="surface-3d rounded-xl bg-white dark:bg-[#1E1613] border border-[#E6E0D8] dark:border-[#342722] p-4 sm:p-5"
          >
            <p className="text-xs uppercase tracking-wider font-semibold text-[#7A6A62] dark:text-[#A99B92] mb-1">
              {t.factHoursLabel}
            </p>
            <p className="text-base font-semibold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
              {t.factHoursValue}
            </p>
          </TiltCard>
          <TiltCard
            maxTilt={6}
            className="surface-3d rounded-xl bg-white dark:bg-[#1E1613] border border-[#E6E0D8] dark:border-[#342722] p-4 sm:p-5"
          >
            <p className="text-xs uppercase tracking-wider font-semibold text-[#7A6A62] dark:text-[#A99B92] mb-1">
              {t.factKitchenLabel}
            </p>
            <p className="text-base font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
              {t.factKitchenValue}
            </p>
          </TiltCard>
          <TiltCard
            maxTilt={6}
            className="surface-3d rounded-xl bg-white dark:bg-[#1E1613] border border-[#E6E0D8] dark:border-[#342722] p-4 sm:p-5"
          >
            <p className="text-xs uppercase tracking-wider font-semibold text-[#7A6A62] dark:text-[#A99B92] mb-1">
              {t.factOrderLabel}
            </p>
            <p className="text-base font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
              {t.factOrderValue}
            </p>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}
