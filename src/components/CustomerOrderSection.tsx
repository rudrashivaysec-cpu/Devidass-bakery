import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Minus,
  ParkingCircle,
  Plus,
  Search,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { BakeBotCartItem, BakeBotMenuItem, BakeBotOrder } from '../data/bakebot';
import { formatINR } from '../data/partypilot';
import { Language } from '../data/translations';
import { TiltCard } from './TiltCard';

interface CustomerOrderSectionProps {
  language: Language;
  menu: BakeBotMenuItem[];
  orders: BakeBotOrder[];
  waNumber: string;
  onPlaceOrder: (order: BakeBotOrder) => void;
  onShowToast: (msg: string) => void;
}

type FulfillmentType = 'pickup' | 'delivery';

export function CustomerOrderSection({
  language,
  menu,
  orders,
  waNumber,
  onPlaceOrder,
  onShowToast,
}: CustomerOrderSectionProps) {
  const hi = language === 'hi';
  const activeWa = (waNumber || '919917619695').replace(/\D/g, '') || '919917619695';

  const availableItems = useMemo(() => menu.filter((item) => item.available), [menu]);

  const [itemFilter, setItemFilter] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillment, setFulfillment] = useState<FulfillmentType>('pickup');
  const [address, setAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<BakeBotOrder | null>(null);

  // Clean personal order status lookup
  const [statusQuery, setStatusQuery] = useState('');
  const [activeStatusQuery, setActiveStatusQuery] = useState('');

  const filteredMenu = useMemo(() => {
    const q = itemFilter.trim().toLowerCase();
    if (!q) return availableItems;
    return availableItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) || item.nameHi.toLowerCase().includes(q)
    );
  }, [availableItems, itemFilter]);

  const selectedItems = useMemo<BakeBotCartItem[]>(() => {
    return availableItems
      .filter((item) => (quantities[item.id] || 0) > 0)
      .map((item) => ({
        id: item.id,
        name: hi ? item.nameHi : item.name,
        price: item.price,
        qty: quantities[item.id],
      }));
  }, [availableItems, quantities, hi]);

  const totalAmount = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    [selectedItems]
  );

  const totalQty = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.qty, 0),
    [selectedItems]
  );

  const adjustQty = (id: string, delta: number) => {
    setFormError(null);
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (selectedItems.length === 0) {
      setFormError(
        hi
          ? 'कृपया ऑर्डर करने के लिए कम से कम 1 आइटम चुनें।'
          : 'Please select at least 1 item to place an order.'
      );
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.replace(/\D/g, '');
    const cleanAddress = address.trim();

    if (!cleanName || cleanPhone.length < 8 || cleanPhone.length > 15) {
      setFormError(
        hi
          ? 'कृपया अपना सही नाम और 10 अंकों का मोबाइल नंबर भरें।'
          : 'Please enter your name and valid 10-digit mobile number.'
      );
      return;
    }

    if (fulfillment === 'delivery' && !cleanAddress) {
      setFormError(
        hi
          ? 'होम डिलीवरी के लिए कृपया काशीपुर का पूरा पता भरें।'
          : 'Please enter your Kashipur delivery address.'
      );
      return;
    }

    const resolvedAddress =
      fulfillment === 'pickup'
        ? `Counter Pickup (Free Parking)${orderNote.trim() ? ` · ${orderNote.trim()}` : ''}`
        : `${cleanAddress}${orderNote.trim() ? ` · ${orderNote.trim()}` : ''}`;

    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newOrder: BakeBotOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: cleanName,
      phone: cleanPhone,
      address: resolvedAddress,
      items: selectedItems,
      total: totalAmount,
      status: 'Preparing',
      createdAt: `Today · ${timeLabel}`,
    };

    onPlaceOrder(newOrder);
    setConfirmedOrder(newOrder);
    setQuantities({});
    setCustomerName('');
    setCustomerPhone('');
    setAddress('');
    setOrderNote('');
    onShowToast(
      hi
        ? `${newOrder.id} ऑर्डर कन्फर्म हो गया!`
        : `${newOrder.id} confirmed & sent to counter!`
    );
  };

  const matchedCustomerOrders = useMemo(() => {
    const q = activeStatusQuery.trim().toLowerCase();
    if (!q) return [];
    const digits = q.replace(/\D/g, '');
    return orders.filter((order) => {
      if (order.id.toLowerCase() === q) return true;
      if (digits.length >= 6 && order.phone.replace(/\D/g, '').includes(digits)) return true;
      return false;
    });
  }, [orders, activeStatusQuery]);

  const getWhatsAppUrl = (order: BakeBotOrder) => {
    const lines = [
      '*DEVIDASS CONFECTIONARY & BAKERS — ORDER*',
      `*Order ID:* ${order.id}`,
      `*Customer:* ${order.customerName} (${order.phone})`,
      `*Pickup / Delivery:* ${order.address}`,
      '-----------------------------',
      ...order.items.map((i) => `• ${i.name} × ${i.qty} = ₹${i.price * i.qty}`),
      '-----------------------------',
      `*Total:* ₹${order.total}`,
    ];
    return `https://wa.me/${activeWa}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500';

  return (
    <section
      id="order"
      className="py-16 lg:py-24 bg-[#F5F1EB] dark:bg-[#17110F] border-y border-[#E6E0D8] dark:border-[#2E221D] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Clean Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400 mb-2">
              {hi ? 'सीधा ऑनलाइन ऑर्डर · काशीपुर' : 'Quick Order · Patel Nagar Counter'}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1613] dark:text-[#FAF9F6] text-balance">
              {hi ? 'सीधे ऑर्डर करें (पिकअप या होम डिलीवरी)' : 'Place a Quick Bakery & Cafe Order'}
            </h2>
            <p className="mt-3 text-base text-[#574942] dark:text-[#CFC4BC] leading-relaxed">
              {hi
                ? 'नीचे से आइटम चुनें, पिकअप या काशीपुर डिलीवरी भरें और तुरंत अपना ऑर्डर कन्फर्म करें।'
                : 'Select fresh items below, choose Free-Parking Pickup or Kashipur Home Delivery, and send your order straight to the kitchen.'}
            </p>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-[#7A6A62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={itemFilter}
              onChange={(e) => setItemFilter(e.target.value)}
              placeholder={hi ? 'आइटम खोजें...' : 'Search items...'}
              className="w-full pl-10 pr-4 py-2.5 min-h-[42px] rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] focus:outline-none focus:ring-2 focus:ring-amber-700"
            />
          </div>
        </div>

        {/* Main 2-Column Clean Ordering Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start perspective-stage">
          {/* Left: Clean Item Picker */}
          <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredMenu.map((item) => {
              const qty = quantities[item.id] || 0;
              const name = hi ? item.nameHi : item.name;
              return (
                <div
                  key={item.id}
                  className={`surface-3d rounded-xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                    qty > 0
                      ? 'bg-amber-50/70 dark:bg-[#281C17] border-amber-600/70'
                      : 'bg-white dark:bg-[#1E1613] border-[#E6E0D8] dark:border-[#342722]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm sm:text-base text-[#1F1613] dark:text-[#FAF9F6] truncate">
                      {name}
                    </p>
                    <p className="text-xs font-bold text-amber-800 dark:text-amber-400 tabular-nums mt-0.5">
                      {formatINR(item.price)}
                    </p>
                  </div>

                  {qty > 0 ? (
                    <div className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] p-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustQty(item.id, -1)}
                        aria-label={`Remove ${name}`}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-[#EAE3DA] dark:hover:bg-[#2A1F1B] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums">{qty}</span>
                      <button
                        type="button"
                        onClick={() => adjustQty(item.id, 1)}
                        aria-label={`Add ${name}`}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-amber-700 text-white hover:bg-amber-800 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => adjustQty(item.id, 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold hover:bg-amber-700 hover:text-white hover:border-amber-700 transition-colors cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{hi ? 'चुनें' : 'Add'}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Customer Details & Checkout */}
          <div className="xl:col-span-5 space-y-6">
            {confirmedOrder && (
              <div className="surface-3d rounded-2xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-800 p-5 sm:p-6 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                      {hi ? 'ऑर्डर सफलतापूर्वक दर्ज हो गया!' : 'Order Received!'}
                    </p>
                    <p className="text-xs text-[#574942] dark:text-[#CFC4BC] mt-0.5 tabular-nums">
                      {hi ? 'ऑर्डर आईडी:' : 'Order ID:'}{' '}
                      <strong className="font-mono text-emerald-800 dark:text-emerald-300">
                        {confirmedOrder.id}
                      </strong>{' '}
                      · {formatINR(confirmedOrder.total)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={getWhatsAppUrl(confirmedOrder)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{hi ? 'व्हाट्सएप पर भी भेजें' : 'Send on WhatsApp'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusQuery(confirmedOrder.id);
                      setActiveStatusQuery(confirmedOrder.id);
                      setConfirmedOrder(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#342722] text-xs font-semibold cursor-pointer"
                  >
                    {hi ? 'स्टेटस देखें' : 'Track This Order'}
                  </button>
                </div>
              </div>
            )}

            <TiltCard
              maxTilt={3}
              interactiveScale={false}
              className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFECE6] dark:border-[#2E221D]">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-amber-800 dark:text-amber-400" aria-hidden="true" />
                  <h3 className="font-serif text-xl font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                    {hi ? 'आपका ऑर्डर समरी' : 'Your Order Summary'}
                  </h3>
                </div>
                <span className="text-sm font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                  {totalQty} {hi ? 'आइटम' : 'items'} · {formatINR(totalAmount)}
                </span>
              </div>

              {selectedItems.length > 0 ? (
                <ul className="space-y-1.5 text-sm border-b border-[#EFECE6] dark:border-[#2E221D] pb-3">
                  {selectedItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 tabular-nums text-[#574942] dark:text-[#CFC4BC]"
                    >
                      <span>
                        {item.name} × {item.qty}
                      </span>
                      <span className="font-semibold text-[#1F1613] dark:text-[#FAF9F6]">
                        {formatINR(item.price * item.qty)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#7A6A62] dark:text-[#A99B92]">
                  {hi
                    ? 'बाईं ओर से कोई भी आइटम चुनें — यहाँ तुरंत आपका बिल दिखेगा।'
                    : 'Tap Add on items on the left to build your order.'}
                </p>
              )}

              <form onSubmit={handleSubmitOrder} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={hi ? 'आपका नाम *' : 'Your Name *'}
                    aria-label={hi ? 'आपका नाम' : 'Your Name'}
                    className={inputClass}
                  />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={hi ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                    aria-label={hi ? 'मोबाइल नंबर' : 'Mobile Number'}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>

                {/* Fulfillment Choice */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                      fulfillment === 'pickup'
                        ? 'bg-[#1F1613] dark:bg-amber-600 text-white border-[#1F1613] dark:border-amber-500'
                        : 'bg-[#FAF9F6] dark:bg-[#140F0D] border-[#DCD4CA] dark:border-[#342722] text-[#1F1613] dark:text-[#FAF9F6]'
                    }`}
                  >
                    <ParkingCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{hi ? 'काउंटर पिकअप' : 'Store Pickup'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                      fulfillment === 'delivery'
                        ? 'bg-[#1F1613] dark:bg-amber-600 text-white border-[#1F1613] dark:border-amber-500'
                        : 'bg-[#FAF9F6] dark:bg-[#140F0D] border-[#DCD4CA] dark:border-[#342722] text-[#1F1613] dark:text-[#FAF9F6]'
                    }`}
                  >
                    <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{hi ? 'होम डिलीवरी' : 'Home Delivery'}</span>
                  </button>
                </div>

                {fulfillment === 'delivery' && (
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={
                      hi
                        ? 'काशीपुर में डिलीवरी का पूरा पता *'
                        : 'Full delivery address in Kashipur *'
                    }
                    className={inputClass}
                  />
                )}

                <input
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder={hi ? 'अतिरिक्त नोट (वैकल्पिक)' : 'Special instruction (Optional)'}
                  className={inputClass}
                />

                {formError && (
                  <p
                    role="alert"
                    className="px-3.5 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-800 dark:text-red-300"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 min-h-[48px] rounded-xl bg-amber-700 dark:bg-amber-600 hover:bg-amber-800 dark:hover:bg-amber-500 text-white font-semibold text-sm sm:text-base shadow-[0_5px_0_#78350F] active:translate-y-[3px] transition-all cursor-pointer"
                >
                  {hi
                    ? `ऑर्डर कन्फर्म करें · ${formatINR(totalAmount)}`
                    : `Place Order Now · ${formatINR(totalAmount)}`}
                </button>
              </form>
            </TiltCard>
          </div>
        </div>

        {/* Clean Single-Row Order Status Check */}
        <div className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                {hi ? 'अपने ऑर्डर का लाइव स्टेटस देखें' : 'Check Your Order Status'}
              </h3>
              <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-0.5">
                {hi
                  ? 'ऑर्डर आईडी (जैसे BB-4821) या अपना मोबाइल नंबर डालें।'
                  : 'Enter your Order ID or mobile number to view your current kitchen status.'}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setActiveStatusQuery(statusQuery);
              }}
              className="flex flex-col sm:flex-row gap-2 w-full md:w-auto"
            >
              <input
                type="text"
                value={statusQuery}
                onChange={(e) => setStatusQuery(e.target.value)}
                placeholder={hi ? 'Order ID या मोबाइल नंबर' : 'Order ID or Mobile No.'}
                className="px-3.5 py-2 min-h-[40px] w-full sm:w-56 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6]"
              />
              <button
                type="submit"
                className="px-4 py-2 min-h-[40px] rounded-xl bg-[#1F1613] dark:bg-amber-600 text-white text-sm font-semibold hover:bg-[#3A2923] cursor-pointer whitespace-nowrap"
              >
                {hi ? 'स्टेटस देखें' : 'Check Status'}
              </button>
            </form>
          </div>

          {activeStatusQuery.trim() && (
            matchedCustomerOrders.length === 0 ? (
              <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] pt-2 border-t border-[#EFECE6] dark:border-[#2E221D]">
                {hi
                  ? 'इस आईडी या नंबर से कोई ऑर्डर नहीं मिला।'
                  : 'No order found matching that Order ID or phone number.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#EFECE6] dark:border-[#2E221D]">
                {matchedCustomerOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722] flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-bold text-amber-800 dark:text-amber-400">
                        {order.id} · {order.createdAt}
                      </p>
                      <p className="text-sm font-bold text-[#1F1613] dark:text-[#FAF9F6] truncate mt-0.5">
                        {order.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                      </p>
                      <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] inline-flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{order.address}</span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        {order.status}
                      </p>
                      <p className="text-sm font-bold tabular-nums mt-0.5">
                        {formatINR(order.total)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}
