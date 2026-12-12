import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, MessageCircle, ShoppingBag, Upload, X } from 'lucide-react';
import { STORE_INFO } from '../data/menu';
import {
  BOUQUET_COLORS,
  BOUQUET_TYPES,
  buildOrderWhatsAppUrl,
  CAKE_FLAVORS,
  CAKE_SHAPES,
  CAKE_WEIGHTS,
  formatINR,
  formatOrderSummary,
  FULFILLMENT_METHODS,
  OCCASIONS,
  PARTY_PRODUCTS,
  PartyPilotOrder,
  TIME_SLOTS,
} from '../data/partypilot';
import { LocalizedContent } from '../data/translations';
import { TiltCard } from './TiltCard';

interface PartyPilotSectionProps {
  specialtiesText: LocalizedContent['specialties'];
  t: LocalizedContent['partyPilot'];
  waNumber: string;
  onSaveOrder: (order: PartyPilotOrder) => boolean;
  onAddToBag: (summaryLabel: string) => void;
}

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function getTomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function PartyPilotSection({
  specialtiesText,
  t,
  waNumber,
  onSaveOrder,
  onAddToBag,
}: PartyPilotSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Customer fields
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [occasion, setOccasion] = useState<string>(OCCASIONS[0]);

  // Cake Customizer
  const [wantCake, setWantCake] = useState(true);
  const [cakeFlavor, setCakeFlavor] = useState<string>(CAKE_FLAVORS[1]);
  const [cakeWeight, setCakeWeight] = useState<string>('1');
  const [cakeShape, setCakeShape] = useState<string>(CAKE_SHAPES[0]);
  const [cakeMessage, setCakeMessage] = useState('');
  const [cakeNotes, setCakeNotes] = useState('');
  const [cakePhoto, setCakePhoto] = useState('');

  // Bouquet Builder
  const [wantBouquet, setWantBouquet] = useState(false);
  const [bouquetType, setBouquetType] = useState<string>(BOUQUET_TYPES[0]);
  const [bouquetColor, setBouquetColor] = useState<string>(BOUQUET_COLORS[0]);
  const [bouquetMessage, setBouquetMessage] = useState('');

  // Party Products
  const [partySelected, setPartySelected] = useState<Record<string, boolean>>({});
  const [partyQty, setPartyQty] = useState<Record<string, number>>({});

  // Delivery / Pickup
  const [fulfillment, setFulfillment] = useState<string>(FULFILLMENT_METHODS[0]);
  const [deliveryDate, setDeliveryDate] = useState<string>(getTomorrowISO);
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[4]);
  const [advance, setAdvance] = useState<string>('0');
  const [address, setAddress] = useState('');
  const [extraNotes, setExtraNotes] = useState('');

  // Feedback
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<PartyPilotOrder | null>(null);

  const estimatedBase = useMemo(() => {
    return wantCake ? 350 * (Number(cakeWeight) || 1) : 0;
  }, [wantCake, cakeWeight]);

  const isHomeDelivery = fulfillment === 'Home Delivery';

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setCakePhoto('');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setFormError(t.errPhotoType);
      e.target.value = '';
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setFormError(t.errPhotoSize);
      e.target.value = '';
      return;
    }
    setFormError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxSide = 700;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setCakePhoto(canvas.toDataURL('image/jpeg', 0.72));
        } else {
          setCakePhoto(reader.result as string);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleClearPhoto = () => {
    setCakePhoto('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const togglePartyProduct = (name: string) => {
    setPartySelected((prev) => ({ ...prev, [name]: !prev[name] }));
    setPartyQty((prev) => ({ ...prev, [name]: prev[name] || 1 }));
  };

  const updatePartyProductQty = (name: string, val: number) => {
    const safeQty = Math.max(1, Math.min(99, Number.isFinite(val) ? Math.floor(val) : 1));
    setPartyQty((prev) => ({ ...prev, [name]: safeQty }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = custName.trim();
    const trimmedPhone = custPhone.trim();
    const trimmedAddress = address.trim();

    const selectedPartyItems = PARTY_PRODUCTS.filter((p) => partySelected[p]).map((p) => ({
      name: p,
      qty: partyQty[p] || 1,
    }));

    if (!trimmedName || !trimmedPhone) {
      setFormError(t.errRequired);
      return;
    }

    if (isHomeDelivery && !trimmedAddress) {
      setFormError(t.errDeliveryAddress);
      return;
    }

    if (!wantCake && !wantBouquet && selectedPartyItems.length === 0) {
      setFormError(t.errNoItem);
      return;
    }

    if (!/^[0-9+\-\s]{8,15}$/.test(trimmedPhone)) {
      setFormError(t.errPhone);
      return;
    }

    if (!deliveryDate) {
      setFormError(t.errDate);
      return;
    }

    const resolvedAddress =
      trimmedAddress ||
      (fulfillment === 'Shop Pickup' ? 'Shop Pickup (Kashipur)' : 'Quick Visit');

    const newOrder: PartyPilotOrder = {
      id: 'PP' + Date.now().toString().slice(-8),
      createdAt: new Date().toISOString(),
      name: trimmedName,
      phone: trimmedPhone,
      occasion,
      cake: wantCake
        ? {
            flavor: cakeFlavor,
            weight: cakeWeight,
            shape: cakeShape,
            message: cakeMessage.trim(),
            notes: cakeNotes.trim(),
            photo: cakePhoto,
          }
        : null,
      bouquet: wantBouquet
        ? {
            type: bouquetType,
            color: bouquetColor,
            message: bouquetMessage.trim(),
          }
        : null,
      party: selectedPartyItems,
      fulfillment,
      date: deliveryDate,
      time: timeSlot,
      address: resolvedAddress,
      advance: Math.max(0, Number(advance) || 0),
      notes: extraNotes.trim(),
      estimate: estimatedBase,
      status: 'New',
      finalAmount: estimatedBase,
    };

    const saved = onSaveOrder(newOrder);
    if (!saved) {
      setFormError(t.storageFullNotice);
      return;
    }

    setConfirmedOrder(newOrder);

    // Reset form fields cleanly
    setCustName('');
    setCustPhone('');
    setCakeMessage('');
    setCakeNotes('');
    handleClearPhoto();
    setWantBouquet(false);
    setBouquetMessage('');
    setPartySelected({});
    setPartyQty({});
    setAdvance('0');
    setAddress('');
    setExtraNotes('');
    setDeliveryDate(getTomorrowISO());
  };

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm text-[#1F1613] dark:text-[#FAF9F6] placeholder:text-[#8C7B73] dark:placeholder:text-[#8E8077] focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-500';
  const labelClass =
    'block text-xs uppercase tracking-wider font-semibold text-[#6B5B53] dark:text-[#A99B92] mb-1.5';

  return (
    <section
      id="booking"
      className="py-16 lg:py-24 bg-[#F3EFE9] dark:bg-[#19120F] border-y border-[#E6E0D8] dark:border-[#2E221D] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Fresh Counter Schedule + Custom Booking Info */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400 mb-2">
              {specialtiesText.kicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1F1613] dark:text-[#FAF9F6] text-balance mb-4">
              {specialtiesText.heading}
            </h2>
            <p className="text-base text-[#574942] dark:text-[#CFC4BC] leading-relaxed mb-8">
              {specialtiesText.descriptionPrefix}{' '}
              <span className="font-semibold text-[#1F1613] dark:text-[#FAF9F6] tabular-nums">
                {STORE_INFO.priceRange}
              </span>
              {specialtiesText.descriptionMiddle}
            </p>

            <div className="space-y-3 mb-8 perspective-stage">
              {specialtiesText.schedule.map((slot) => (
                <TiltCard
                  key={slot.time}
                  maxTilt={5}
                  className="surface-3d rounded-xl bg-white dark:bg-[#1E1613] border border-[#E6E0D8] dark:border-[#342722] p-4 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-5"
                >
                  <span className="text-sm font-bold text-amber-800 dark:text-amber-400 tabular-nums w-24 shrink-0">
                    {slot.time}
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                      {slot.title}
                    </h3>
                    <p className="text-sm text-[#574942] dark:text-[#CFC4BC] mt-0.5 leading-relaxed">
                      {slot.detail}
                    </p>
                  </div>
                </TiltCard>
              ))}
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400 mb-3">
                {t.shopNotesTitle}
              </h3>
              <ul className="space-y-2 text-sm text-[#574942] dark:text-[#CFC4BC]">
                {t.shopNotesList.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <span aria-hidden="true" className="text-amber-700 dark:text-amber-400 font-bold">
                      ·
                    </span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: PartyPilot Custom Order Studio */}
          <div id="custom-cake" className="lg:col-span-7 perspective-stage">
            <TiltCard
              maxTilt={3}
              interactiveScale={false}
              className="surface-3d bg-white dark:bg-[#1E1613] rounded-2xl border border-[#E6E0D8] dark:border-[#342722] p-5 sm:p-8"
            >
            <div className="mb-6 pb-6 border-b border-[#EFECE6] dark:border-[#2E221D]">
              <p className="text-xs uppercase tracking-wider font-semibold text-amber-800 dark:text-amber-400 mb-1.5">
                {t.kicker}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F1613] dark:text-[#FAF9F6] mb-2">
                {t.heading}
              </h3>
              <p className="text-sm text-[#574942] dark:text-[#CFC4BC] leading-relaxed">
                {t.subtitle}
              </p>
            </div>

            {confirmedOrder && (
              <div
                role="status"
                className="mb-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-5"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                      {t.confirmedTitle}
                    </h4>
                    <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 tabular-nums mt-1">
                      {t.orderIdLabel}: {confirmedOrder.id}
                    </p>
                    <p className="text-sm text-[#574942] dark:text-[#CFC4BC] mt-1">
                      {formatOrderSummary(confirmedOrder)}
                    </p>
                    <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mt-1">
                      {t.confirmedSubtitle}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <a
                        href={buildOrderWhatsAppUrl(confirmedOrder, waNumber)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>{t.sendWhatsAppBtn}</span>
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          onAddToBag(
                            `${confirmedOrder.id}: ${formatOrderSummary(confirmedOrder)}`
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-white dark:bg-[#261D19] border border-[#DCD4CA] dark:border-[#3D2E28] text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:bg-[#FAF9F6] dark:hover:bg-[#342722] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                        <span>{t.addToBagBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmedOrder(null)}
                        className="px-4 py-2.5 min-h-[40px] rounded-xl text-sm font-semibold text-[#574942] dark:text-[#CFC4BC] hover:text-[#1F1613] dark:hover:text-white cursor-pointer"
                      >
                        {t.dismissBtn}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-8">
              {/* 1. Customer Details */}
              <div>
                <h4 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6] mb-4">
                  01. {t.customerCardTitle}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pp-name" className={labelClass}>
                      {t.fullNameLabel}
                    </label>
                    <input
                      id="pp-name"
                      type="text"
                      maxLength={70}
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      placeholder={t.fullNamePlaceholder}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="pp-phone" className={labelClass}>
                      {t.phoneLabel}
                    </label>
                    <input
                      id="pp-phone"
                      type="tel"
                      inputMode="tel"
                      maxLength={15}
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="pp-occasion" className={labelClass}>
                      {t.occasionLabel}
                    </label>
                    <select
                      id="pp-occasion"
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className={inputClass}
                    >
                      {OCCASIONS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 2. Cake Customizer */}
              <div className="pt-6 border-t border-[#EFECE6] dark:border-[#2E221D]">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h4 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                    02. {t.cakeCardTitle}
                  </h4>
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wantCake}
                      onChange={(e) => setWantCake(e.target.checked)}
                      className="w-4 h-4 accent-amber-700 rounded cursor-pointer"
                    />
                    <span>{t.wantCakeLabel}</span>
                  </label>
                </div>

                {wantCake && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pp-flavor" className={labelClass}>
                        {t.flavorLabel}
                      </label>
                      <select
                        id="pp-flavor"
                        value={cakeFlavor}
                        onChange={(e) => setCakeFlavor(e.target.value)}
                        className={inputClass}
                      >
                        {CAKE_FLAVORS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="pp-weight" className={labelClass}>
                        {t.weightLabel}
                      </label>
                      <select
                        id="pp-weight"
                        value={cakeWeight}
                        onChange={(e) => setCakeWeight(e.target.value)}
                        className={inputClass}
                      >
                        {CAKE_WEIGHTS.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="pp-shape" className={labelClass}>
                        {t.shapeLabel}
                      </label>
                      <select
                        id="pp-shape"
                        value={cakeShape}
                        onChange={(e) => setCakeShape(e.target.value)}
                        className={inputClass}
                      >
                        {CAKE_SHAPES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="pp-cake-msg" className={labelClass}>
                        {t.cakeMsgLabel}
                      </label>
                      <input
                        id="pp-cake-msg"
                        type="text"
                        maxLength={60}
                        value={cakeMessage}
                        onChange={(e) => setCakeMessage(e.target.value)}
                        placeholder={t.cakeMsgPlaceholder}
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="pp-cake-photo" className={labelClass}>
                        {t.photoLabel}
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        <label
                          htmlFor="pp-cake-photo"
                          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs sm:text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] hover:border-amber-700 dark:hover:border-amber-500 cursor-pointer"
                        >
                          <Upload className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                          <span>{t.photoHint}</span>
                        </label>
                        <input
                          ref={fileInputRef}
                          id="pp-cake-photo"
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoChange}
                          className="sr-only"
                        />
                        {cakePhoto && (
                          <button
                            type="button"
                            onClick={handleClearPhoto}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.removePhoto}</span>
                          </button>
                        )}
                      </div>
                      {cakePhoto && (
                        <img
                          src={cakePhoto}
                          alt="Uploaded cake reference"
                          className="mt-3 w-32 h-32 object-cover rounded-xl border border-[#DCD4CA] dark:border-[#3D2E28]"
                        />
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="pp-cake-notes" className={labelClass}>
                        {t.cakeNotesLabel}
                      </label>
                      <textarea
                        id="pp-cake-notes"
                        rows={2}
                        value={cakeNotes}
                        onChange={(e) => setCakeNotes(e.target.value)}
                        placeholder={t.cakeNotesPlaceholder}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Bouquet Builder */}
              <div className="pt-6 border-t border-[#EFECE6] dark:border-[#2E221D]">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h4 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6]">
                    03. {t.bouquetCardTitle}
                  </h4>
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F1613] dark:text-[#FAF9F6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wantBouquet}
                      onChange={(e) => setWantBouquet(e.target.checked)}
                      className="w-4 h-4 accent-amber-700 rounded cursor-pointer"
                    />
                    <span>{t.wantBouquetLabel}</span>
                  </label>
                </div>

                {wantBouquet && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pp-bouquet-type" className={labelClass}>
                        {t.bouquetTypeLabel}
                      </label>
                      <select
                        id="pp-bouquet-type"
                        value={bouquetType}
                        onChange={(e) => setBouquetType(e.target.value)}
                        className={inputClass}
                      >
                        {BOUQUET_TYPES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="pp-bouquet-color" className={labelClass}>
                        {t.bouquetColorLabel}
                      </label>
                      <select
                        id="pp-bouquet-color"
                        value={bouquetColor}
                        onChange={(e) => setBouquetColor(e.target.value)}
                        className={inputClass}
                      >
                        {BOUQUET_COLORS.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="pp-bouquet-msg" className={labelClass}>
                        {t.bouquetMsgLabel}
                      </label>
                      <input
                        id="pp-bouquet-msg"
                        type="text"
                        value={bouquetMessage}
                        onChange={(e) => setBouquetMessage(e.target.value)}
                        placeholder={t.bouquetMsgPlaceholder}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Party Products */}
              <div className="pt-6 border-t border-[#EFECE6] dark:border-[#2E221D]">
                <h4 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6] mb-1">
                  04. {t.partyCardTitle}
                </h4>
                <p className="text-xs text-[#6B5B53] dark:text-[#A99B92] mb-4">{t.partyHint}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PARTY_PRODUCTS.map((product) => {
                    const checked = Boolean(partySelected[product]);
                    const qty = partyQty[product] || 1;
                    return (
                      <div
                        key={product}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border transition-colors ${
                          checked
                            ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-700/50 dark:border-amber-500/50'
                            : 'bg-[#FAF9F6] dark:bg-[#140F0D] border-[#DCD4CA] dark:border-[#3D2E28]'
                        }`}
                      >
                        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1F1613] dark:text-[#FAF9F6] cursor-pointer min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePartyProduct(product)}
                            className="w-4 h-4 accent-amber-700 rounded shrink-0 cursor-pointer"
                          />
                          <span className="truncate">{product}</span>
                        </label>

                        <input
                          type="number"
                          min={1}
                          max={99}
                          aria-label={`${product} quantity`}
                          value={qty}
                          onChange={(e) => updatePartyProductQty(product, Number(e.target.value))}
                          disabled={!checked}
                          className="w-16 px-2 py-1 rounded-lg bg-white dark:bg-[#1E1613] border border-[#DCD4CA] dark:border-[#3D2E28] text-xs font-semibold text-center tabular-nums text-[#1F1613] dark:text-[#FAF9F6] disabled:opacity-40"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5. Delivery / Pickup */}
              <div className="pt-6 border-t border-[#EFECE6] dark:border-[#2E221D]">
                <h4 className="font-serif text-lg font-bold text-[#1F1613] dark:text-[#FAF9F6] mb-4">
                  05. {t.deliveryCardTitle}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pp-fulfillment" className={labelClass}>
                      {t.fulfillmentLabel}
                    </label>
                    <select
                      id="pp-fulfillment"
                      value={fulfillment}
                      onChange={(e) => setFulfillment(e.target.value)}
                      className={inputClass}
                    >
                      {FULFILLMENT_METHODS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="pp-date" className={labelClass}>
                      {t.dateLabel}
                    </label>
                    <input
                      id="pp-date"
                      type="date"
                      min={getTodayISO()}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="pp-timeslot" className={labelClass}>
                      {t.timeSlotLabel}
                    </label>
                    <select
                      id="pp-timeslot"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className={inputClass}
                    >
                      {TIME_SLOTS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="pp-advance" className={labelClass}>
                      {t.advanceLabel}
                    </label>
                    <input
                      id="pp-advance"
                      type="number"
                      min={0}
                      value={advance}
                      onChange={(e) => setAdvance(e.target.value)}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="pp-address" className={labelClass}>
                      {isHomeDelivery ? t.addressLabel : t.addressOptionalLabel}
                    </label>
                    <textarea
                      id="pp-address"
                      rows={2}
                      required={isHomeDelivery}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t.addressPlaceholder}
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="pp-extra" className={labelClass}>
                      {t.extraNotesLabel}
                    </label>
                    <textarea
                      id="pp-extra"
                      rows={2}
                      value={extraNotes}
                      onChange={(e) => setExtraNotes(e.target.value)}
                      placeholder={t.extraNotesPlaceholder}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Estimate & Validation */}
              <div className="pt-4 border-t border-[#EFECE6] dark:border-[#2E221D] space-y-4">
                <div className="flex items-center justify-between gap-4 px-4 py-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#140F0D] border border-[#E6E0D8] dark:border-[#342722]">
                  <span className="text-sm font-medium text-[#574942] dark:text-[#CFC4BC]">
                    {t.estimateLabel}
                  </span>
                  <span className="text-lg font-bold text-amber-800 dark:text-amber-400 tabular-nums">
                    {formatINR(estimatedBase)}
                  </span>
                </div>

                <p className="text-xs text-[#6B5B53] dark:text-[#A99B92]">
                  {t.estimateDisclaimer}
                </p>

                {formError && (
                  <p
                    role="alert"
                    className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm font-medium text-red-800 dark:text-red-300"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-xl bg-amber-700 dark:bg-amber-600 hover:bg-amber-800 dark:hover:bg-amber-500 text-white font-semibold text-base shadow-[0_5px_0_#78350F] active:translate-y-[3px] active:shadow-[0_2px_0_#78350F] transition-all duration-150 cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  <span>{t.submitBtn}</span>
                </button>
              </div>
            </form>
            </TiltCard>
          </div>
        </div>
      </div>
    </section>
  );
}
