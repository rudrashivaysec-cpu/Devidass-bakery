import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { MENU_ITEMS, POPULAR_COMBOS, STORE_INFO } from '../data/menu';
import { LocalizedContent } from '../data/translations';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Record<string, number>;
  onAddItem: (itemName: string) => void;
  onRemoveItem: (itemName: string) => void;
  onDeleteItem: (itemName: string) => void;
  onClearCart: () => void;
  t: LocalizedContent['cart'];
  menuText: LocalizedContent['menu'];
  waNumber: string;
  onRecordCartOrder?: (payload: {
    customerName: string;
    phone: string;
    items: [string, number][];
    note: string;
  }) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  onAddItem,
  onRemoveItem,
  onDeleteItem,
  onClearCart,
  t,
  menuText,
  waNumber,
  onRecordCartOrder,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const entries = useMemo(
    () => Object.entries(cart).filter(([, qty]) => qty > 0),
    [cart]
  );

  const totalCount = useMemo(
    () => entries.reduce((sum, [, qty]) => sum + qty, 0),
    [entries]
  );

  const whatsappMessage = useMemo(() => {
    if (entries.length === 0) return '';
    const lines = entries.map(([name, qty], idx) => `${idx + 1}. ${name} (x${qty})`);
    let msg = `Hello ${STORE_INFO.brandFull}!\nI would like to place an order:\n\n${lines.join(
      '\n'
    )}`;
    if (customerName.trim()) {
      msg += `\n\nCustomer: ${customerName.trim()}`;
    }
    if (customerPhone.trim()) {
      msg += `\nPhone: ${customerPhone.trim()}`;
    }
    if (customerNote.trim()) {
      msg += `\nNote: ${customerNote.trim()}`;
    }
    msg += '\n\nPlease confirm my order and total amount. Thank you!';
    return msg;
  }, [entries, customerName, customerPhone, customerNote]);

  const whatsappUrl = useMemo(() => {
    if (!whatsappMessage) return '#';
    const cleanNumber = (waNumber || STORE_INFO.whatsappNumber).replace(/\D/g, '');
    return `https://api.whatsapp.com/send?phone=${cleanNumber}&text=${encodeURIComponent(
      whatsappMessage
    )}`;
  }, [whatsappMessage, waNumber]);

  const handleCopyOrder = async () => {
    if (!whatsappMessage) return;
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#140E0C]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-md bg-[#FAF9F6] dark:bg-[#140F0D] h-full shadow-2xl border-l border-[#E6E0D8] dark:border-[#342722] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E6E0D8] dark:border-[#342722] bg-white dark:bg-[#1E1613] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]"
            >
              {t.title}
            </h2>
            {totalCount > 0 && (
              <span className="text-sm font-semibold text-[#7A6A62] dark:text-[#A99B92] tabular-nums">
                ({totalCount})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close order bag"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#574942] dark:text-[#CFC4BC] hover:bg-[#F1ECE4] dark:hover:bg-[#2A1F1B] hover:text-[#1F1613] dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {entries.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-xl font-semibold text-[#1F1613] dark:text-[#FAF9F6] mb-2">
                {t.emptyTitle}
              </p>
              <p className="text-sm text-[#6B5B53] dark:text-[#B5A89F] mb-6 max-w-xs mx-auto">
                {t.emptyBody}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-[#1F1613] dark:bg-amber-600 text-white text-sm font-semibold hover:bg-[#3A2923] dark:hover:bg-amber-500 transition-colors cursor-pointer"
              >
                {t.browseMenu}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-semibold text-[#7A6A62] dark:text-[#A99B92]">
                  {t.selectedItems}
                </span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-semibold text-[#7A6A62] dark:text-[#A99B92] hover:text-red-700 dark:hover:text-red-400 transition-colors cursor-pointer"
                >
                  {t.clearAll}
                </button>
              </div>

              <ul className="space-y-3">
                {entries.map(([name, qty]) => {
                  const meta = MENU_ITEMS.find((item) => item.name === name);
                  const comboMeta = POPULAR_COMBOS.find((c) => c.name === name);
                  const displayTitle = meta
                    ? menuText.items[meta.id]?.name || name
                    : comboMeta
                    ? menuText.combos[comboMeta.id]?.name || name
                    : name;
                  const subLine = meta
                    ? `${menuText.categories[meta.categoryId].title} · ${
                        menuText.items[meta.id]?.note || meta.note
                      }`
                    : comboMeta
                    ? menuText.combos[comboMeta.id]?.audience
                    : null;

                  return (
                    <li
                      key={name}
                      className="bg-white dark:bg-[#1E1613] rounded-xl border border-[#E6E0D8] dark:border-[#342722] p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1F1613] dark:text-[#FAF9F6] text-sm truncate">
                          {displayTitle}
                        </p>
                        {subLine && (
                          <p className="text-xs text-[#7A6A62] dark:text-[#A99B92] mt-0.5 truncate">
                            {subLine}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] p-0.5">
                          <button
                            type="button"
                            onClick={() => onRemoveItem(name)}
                            aria-label={`Decrease ${displayTitle}`}
                            className="w-7 h-7 inline-flex items-center justify-center rounded-md text-[#1F1613] dark:text-[#FAF9F6] hover:bg-[#EAE3DA] dark:hover:bg-[#2A1F1B] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums text-[#1F1613] dark:text-[#FAF9F6]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAddItem(name)}
                            aria-label={`Increase ${displayTitle}`}
                            className="w-7 h-7 inline-flex items-center justify-center rounded-md bg-amber-700 dark:bg-amber-600 text-white hover:bg-amber-800 dark:hover:bg-amber-500 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteItem(name)}
                          aria-label={`Remove ${displayTitle}`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#8C7B73] hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Optional Customer Info + Order Note */}
              <div className="pt-3 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Name (Optional)"
                    aria-label="Your Name"
                    className="w-full rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] px-3 py-2 text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Mobile No. (Optional)"
                    aria-label="Mobile Number"
                    className="w-full rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] px-3 py-2 text-sm tabular-nums text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>

                <label
                  htmlFor="order-note"
                  className="block text-xs uppercase tracking-wider font-semibold text-[#7A6A62] dark:text-[#A99B92]"
                >
                  {t.noteLabel}
                </label>
                <textarea
                  id="order-note"
                  rows={2}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder={t.notePlaceholder}
                  className="w-full rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] p-3 text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] dark:placeholder:text-[#8E8077] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        {entries.length > 0 && (
          <div className="p-6 bg-white dark:bg-[#1E1613] border-t border-[#E6E0D8] dark:border-[#342722] space-y-3">
            <p className="text-xs text-[#6B5B53] dark:text-[#B5A89F] flex items-center justify-between">
              <span>{t.priceRangeLabel}</span>
              <span className="font-semibold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {STORE_INFO.priceRange}
              </span>
            </p>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                onRecordCartOrder?.({
                  customerName: customerName.trim() || 'Counter Guest',
                  phone: customerPhone.replace(/\D/g, '') || 'WhatsApp',
                  items: entries,
                  note: customerNote.trim(),
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-base shadow-[0_5px_0_#14532D] active:translate-y-[3px] active:shadow-[0_2px_0_#14532D] transition-all duration-150"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>{t.confirmWhatsapp}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyOrder}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#342722] text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:bg-[#EFECE6] dark:hover:bg-[#261D19] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>{t.copiedOrder}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-[#6B5B53] dark:text-[#A99B92]" aria-hidden="true" />
                  <span>{t.copyOrder}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
