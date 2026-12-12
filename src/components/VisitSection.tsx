import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { STORE_INFO } from '../data/menu';
import { LocalizedContent } from '../data/translations';
import { TiltCard } from './TiltCard';

interface VisitSectionProps {
  t: LocalizedContent['visit'];
  waNumber?: string;
}

export function VisitSection({ t, waNumber = STORE_INFO.whatsappNumber }: VisitSectionProps) {
  const activeWa = (waNumber || STORE_INFO.whatsappNumber).replace(/\D/g, '') || '919917619695';
  const quickWhatsappUrl = `https://wa.me/${activeWa}?text=${encodeURIComponent(
    'Hi Devidass Confectionary & Bakers, I would like to place an order.'
  )}`;

  return (
    <section
      id="visit"
      className="py-16 lg:py-24 bg-[#1C1411] dark:bg-[#0D0908] text-[#FAF9F6] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch perspective-stage">
          {/* 3D Store Details Card */}
          <div className="lg:col-span-5 flex items-stretch">
            <TiltCard
              maxTilt={4}
              className="w-full rounded-2xl bg-[#271C18] dark:bg-[#16100E] border border-white/15 p-6 sm:p-8 shadow-[0_22px_44px_-16px_rgba(0,0,0,0.6),0_4px_0_0_rgba(255,255,255,0.06)] flex flex-col justify-between"
            >
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-amber-400 mb-2">
                  {t.kicker}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#FAF9F6] text-balance mb-8">
                  {t.heading}
                </h2>

                <div className="space-y-6">
                  <div className="flex items-start gap-4 pb-6 border-b border-white/10">
                    <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold text-base text-[#FAF9F6] mb-1">
                        {t.addressLabel}
                      </h3>
                      <p className="text-sm sm:text-base font-semibold text-amber-300 mb-0.5">
                        {STORE_INFO.brandFull}
                      </p>
                      <p className="text-sm sm:text-base text-[#D7CEC7] leading-relaxed">
                        {t.addressLine1}
                        <br />
                        {t.addressLine2}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 pb-6 border-b border-white/10">
                    <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold text-base text-[#FAF9F6] mb-1">
                        {t.hoursLabel}
                      </h3>
                      <p className="text-sm sm:text-base text-[#D7CEC7] tabular-nums">
                        {t.hoursDays}
                        <br />
                        {STORE_INFO.hoursTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Phone className="w-5 h-5 text-amber-400 shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold text-base text-[#FAF9F6] mb-1">
                        {t.phoneLabel} &amp; WhatsApp
                      </h3>
                      <p className="text-sm sm:text-base text-[#D7CEC7] tabular-nums space-y-1">
                        <a
                          href={STORE_INFO.phoneHref}
                          className="block text-amber-300 hover:text-amber-200 underline underline-offset-4"
                        >
                          {STORE_INFO.phoneDisplay}
                        </a>
                        <span className="block text-xs text-[#CFC4BC]">
                          WhatsApp: +{activeWa}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <a
                  href={STORE_INFO.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-white/10 border border-white/15 text-[#FAF9F6] text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span>{t.callBtn}</span>
                </a>
                <a
                  href={quickWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-500 shadow-[0_4px_0_#78350F] active:translate-y-[2px] active:shadow-[0_2px_0_#78350F] transition-all whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{t.whatsappBtn}</span>
                </a>
              </div>
            </TiltCard>
          </div>

          {/* 3D Framed Google Map */}
          <div className="lg:col-span-7 flex items-stretch">
            <TiltCard
              maxTilt={5}
              className="w-full min-h-[340px] sm:min-h-[380px] lg:min-h-[440px] rounded-2xl bg-[#271C18] dark:bg-[#1A1310] border border-white/15 p-2.5 shadow-[0_24px_50px_-15px_rgba(0,0,0,0.65),0_4px_0_0_rgba(255,255,255,0.06)] flex flex-col"
            >
              <div className="relative flex-grow rounded-xl overflow-hidden bg-[#2F231E] min-h-[300px]">
                <iframe
                  title="Devidass Confectionary & Bakers Patel Nagar Kashipur Google Map"
                  src={STORE_INFO.mapsEmbedUrl}
                  className="absolute inset-0 w-full h-full border-0"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <a
                  href={STORE_INFO.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-[#FAF9F6] text-[#1F1613] text-xs font-semibold shadow-md hover:bg-amber-600 hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>{t.directionsBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </TiltCard>
          </div>
        </div>
      </div>
    </section>
  );
}
