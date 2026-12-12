import { useMemo, useState } from 'react';
import { Minus, Plus, Search, X } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  MenuCategoryId,
  MenuItem,
  POPULAR_COMBOS,
} from '../data/menu';
import { LocalizedContent } from '../data/translations';
import { CategoryArtwork } from './BakeryArtwork';
import { TiltCard } from './TiltCard';

interface MenuSectionProps {
  cart: Record<string, number>;
  onAddItem: (itemName: string) => void;
  onRemoveItem: (itemName: string) => void;
  t: LocalizedContent['menu'];
}

type FilterValue = 'all' | MenuCategoryId;

export function MenuSection({ cart, onAddItem, onRemoveItem, t }: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FilterValue>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const isFilteredView = activeCategory !== 'all' || trimmedQuery.length > 0;

  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const localizedItem = t.items[item.id];
      const localizedCategory = t.categories[item.categoryId];
      const matchesCat = activeCategory === 'all' || item.categoryId === activeCategory;
      const matchesSearch =
        trimmedQuery.length === 0 ||
        item.name.toLowerCase().includes(trimmedQuery) ||
        localizedItem.name.toLowerCase().includes(trimmedQuery) ||
        localizedItem.description.toLowerCase().includes(trimmedQuery) ||
        localizedCategory.title.toLowerCase().includes(trimmedQuery);
      return matchesCat && matchesSearch;
    });
  }, [activeCategory, trimmedQuery, t]);

  const renderItemControl = (item: MenuItem) => {
    const qty = cart[item.name] || 0;
    const displayName = t.items[item.id]?.name || item.name;
    if (qty > 0) {
      return (
        <div className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onRemoveItem(item.name)}
            aria-label={`Decrease ${displayName} quantity`}
            className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#1F1613] dark:text-[#FAF9F6] hover:bg-[#EAE3DA] dark:hover:bg-[#2A1F1B] transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-6 text-center text-sm font-bold tabular-nums text-[#1F1613] dark:text-[#FAF9F6]">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => onAddItem(item.name)}
            aria-label={`Increase ${displayName} quantity`}
            className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-amber-700 dark:bg-amber-600 text-white hover:bg-amber-800 dark:hover:bg-amber-500 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onAddItem(item.name)}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-white dark:bg-[#261D19] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:bg-amber-700 hover:text-white hover:border-amber-700 dark:hover:bg-amber-600 dark:hover:border-amber-600 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
      >
        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.add}</span>
      </button>
    );
  };

  return (
    <section
      id="menu"
      className="py-16 lg:py-24 bg-[#FAF9F6] dark:bg-[#120D0B] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400 mb-2">
              {t.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1613] dark:text-[#FAF9F6] text-balance">
              {t.heading}
            </h2>
            <p className="mt-2 text-base text-[#574942] dark:text-[#CFC4BC] max-w-xl">
              {t.subheading}
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-[#7A6A62] dark:text-[#A99B92] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full pl-10 pr-9 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] dark:placeholder:text-[#8E8077] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#7A6A62] dark:text-[#A99B92] hover:text-[#1F1613] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Segmented Controls */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex items-center gap-2 p-1.5 bg-[#EFECE6] dark:bg-[#1E1613] border border-transparent dark:border-[#342722] rounded-xl w-full sm:w-fit overflow-x-auto mb-10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-white dark:bg-[#2F231E] text-[#1F1613] dark:text-[#FAF9F6] shadow-sm'
                : 'text-[#574942] dark:text-[#B5A89F] hover:text-[#1F1613] dark:hover:text-white'
            }`}
          >
            {t.allCategories}
          </button>
          {MENU_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === category.id
                  ? 'bg-white dark:bg-[#2F231E] text-[#1F1613] dark:text-[#FAF9F6] shadow-sm'
                  : 'text-[#574942] dark:text-[#B5A89F] hover:text-[#1F1613] dark:hover:text-white'
              }`}
            >
              {t.categories[category.id].title}
            </button>
          ))}
        </div>

        {/* Default 3-Column 3D Tilt Category Showcase */}
        {!isFilteredView ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 perspective-stage">
            {MENU_CATEGORIES.map((category) => {
              const items = MENU_ITEMS.filter((item) => item.categoryId === category.id);
              const catText = t.categories[category.id];
              return (
                <TiltCard
                  key={category.id}
                  maxTilt={10}
                  className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#E6E0D8] dark:border-[#342722]">
                    <CategoryArtwork categoryId={category.id} />
                  </div>

                  <div className="p-6 flex flex-col flex-grow">
                    <div className="mb-5">
                      <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400 mb-1">
                        {catText.hoursNote}
                      </p>
                      <h3 className="font-serif text-2xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                        {catText.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#574942] dark:text-[#CFC4BC] leading-relaxed">
                        {catText.subtitle}
                      </p>
                    </div>

                    <div className="space-y-3 mt-auto">
                      {items.map((item) => {
                        const itemText = t.items[item.id];
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 py-3 border-t border-[#EFECE6] dark:border-[#2E221D]"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#1F1613] dark:text-[#FAF9F6] text-sm sm:text-base truncate">
                                {itemText.name}
                              </p>
                              <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] mt-0.5 line-clamp-1">
                                {itemText.note} · {itemText.description}
                              </p>
                            </div>
                            {renderItemControl(item)}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        ) : filteredItems.length > 0 ? (
          /* Filtered / Search Item Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-stage">
            {filteredItems.map((item) => {
              const itemText = t.items[item.id];
              const catText = t.categories[item.categoryId];
              return (
                <TiltCard
                  key={item.id}
                  maxTilt={8}
                  className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[#7A6A62] dark:text-[#A99B92] mb-2">
                      <span className="uppercase tracking-wider text-amber-800 dark:text-amber-400 font-semibold">
                        {catText.title}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{itemText.note}</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6] mb-2">
                      {itemText.name}
                    </h3>
                    <p className="text-sm text-[#574942] dark:text-[#CFC4BC] leading-relaxed mb-6">
                      {itemText.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EFECE6] dark:border-[#2E221D] flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92] tabular-nums">
                      {t.counterRange}
                    </span>
                    {renderItemControl(item)}
                  </div>
                </TiltCard>
              );
            })}
          </div>
        ) : (
          /* Empty Search State */
          <div className="rounded-2xl border border-[#E6E0D8] dark:border-[#342722] bg-white dark:bg-[#1E1613] p-10 text-center">
            <p className="font-serif text-xl font-semibold text-[#1F1613] dark:text-[#FAF9F6] mb-2">
              {t.noMatchTitle} &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-sm text-[#574942] dark:text-[#CFC4BC] mb-6">
              {t.noMatchBody}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#1F1613] dark:bg-amber-600 text-white text-sm font-semibold hover:bg-[#3A2923] dark:hover:bg-amber-500 transition-colors cursor-pointer"
            >
              {t.resetFilters}
            </button>
          </div>
        )}

        {/* Popular Combos & Party Boxes */}
        <div className="mt-16 pt-12 border-t border-[#E6E0D8] dark:border-[#2E221D]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400 mb-1.5">
                {t.combosKicker}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                {t.combosHeading}
              </h3>
            </div>
            <p className="text-sm text-[#574942] dark:text-[#CFC4BC]">{t.combosSubheading}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 perspective-stage">
            {POPULAR_COMBOS.map((combo) => {
              const comboQty = cart[combo.name] || 0;
              const comboText = t.combos[combo.id];
              return (
                <TiltCard
                  key={combo.id}
                  maxTilt={8}
                  className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#7A6A62] dark:text-[#A99B92] font-medium mb-2">
                      <span className="uppercase tracking-wider text-amber-800 dark:text-amber-400 font-semibold">
                        {comboText.audience}
                      </span>
                      <span>{comboText.highlight}</span>
                    </div>
                    <h4 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6] mb-3">
                      {comboText.name}
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#574942] dark:text-[#CFC4BC] mb-6">
                      {comboText.includes.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#EFECE6] dark:border-[#2E221D] flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                      {t.sameDayPickup}
                    </span>

                    {comboQty > 0 ? (
                      <div className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] p-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onRemoveItem(combo.name)}
                          aria-label={`Decrease ${comboText.name} quantity`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#1F1613] dark:text-[#FAF9F6] hover:bg-[#EAE3DA] dark:hover:bg-[#2A1F1B] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold tabular-nums text-[#1F1613] dark:text-[#FAF9F6]">
                          {comboQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddItem(combo.name)}
                          aria-label={`Increase ${comboText.name} quantity`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-amber-700 dark:bg-amber-600 text-white hover:bg-amber-800 dark:hover:bg-amber-500 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddItem(combo.name)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-lg bg-[#1F1613] dark:bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 dark:hover:bg-amber-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.addCombo}</span>
                      </button>
                    )}
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
