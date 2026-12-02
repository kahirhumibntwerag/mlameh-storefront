import React, { useState } from 'react';
import { MapPin, Phone, Clock, Truck, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { MLAMEH_BRANCHES } from '../data/branches';
import { useStore } from '../context/StoreContext';
import { ProgressiveImage } from '../components/ProgressiveImage';
import { BrandText } from '../components/MlamehLogo';

const REGIONS = [
  { id: 'ALL', label: 'ALL LOCATIONS', labelAr: 'الكل' },
  { id: 'Greater Cairo', label: 'GREATER CAIRO', labelAr: 'القاهرة الكبرى' },
  { id: 'Alexandria', label: 'ALEXANDRIA', labelAr: 'الإسكندرية' },
  { id: 'Delta & Canal', label: 'DELTA & CANAL', labelAr: 'الدلتا والقناة' },
  { id: 'Upper & Red Sea', label: 'UPPER & RED SEA', labelAr: 'الصعيد والبحر الأحمر' },
] as const;

const FAQS = [
  {
    q: 'How does the Seasonal Privilege on Winter ’27 editions work?',
    qAr: 'كيف يعمل امتياز الموسم على إصدارات شتاء ’٢٧؟',
    a: 'Select any two or more full-price Winter ’27 pieces in your bag and a 50% seasonal privilege on the second piece is automatically applied at checkout. Circle members may also apply invitation code MLAMEH10.',
    aAr: 'عند اختيار قطعتين أو أكثر من إصدارات شتاء ’٢٧ بالسعر الكامل، يُطبّق امتياز خصم ٥٠٪ على القطعة الثانية تلقائياً في الحقيبة.',
  },
  {
    q: 'How long does Egypt-wide delivery take?',
    qAr: 'كم تستغرق مدة التوصيل داخل مصر؟',
    a: 'White-glove delivery across all Egyptian governorates takes 4–7 business days (Saturday to Thursday, excluding Fridays and public holidays). Delivery is EGP 75 or complimentary on orders from EGP 2,500.',
    aAr: 'يستغرق التوصيل لجميع محافظات مصر من ٤ إلى ٧ أيام عمل (السبت – الخميس). التوصيل ٧٥ ج.م أو مجاني للطلبات فوق ٢,٥٠٠ ج.م.',
  },
  {
    q: 'What is Maison Mlameh’s Return & Exchange policy?',
    qAr: 'ما هي سياسة الاستبدال والاسترجاع في دار ملامح؟',
    a: 'Unused pieces in original condition with tags and invoice may be returned or exchanged within 14 days of delivery (excluding final-sale archive pieces). Refunds are completed within 7–14 days via Vodafone Cash, bank transfer, or postal service.',
    aAr: 'يمكنكِ الاستبدال أو الاسترجاع خلال ١٤ يوماً من الاستلام للقطع غير المستخدمة بحالتها الأصلية مع الفاتورة.',
  },
  {
    q: 'What size range does Maison Mlameh tailor?',
    qAr: 'ما هي المقاسات المتوفرة في دار ملامح؟',
    a: 'Every collection is engineered for contemporary modest elegance in inclusive sizes from S up to XXL and XXXL across our Winter ’27 outerwear, velvet sets, dresses, and wide-leg tailoring.',
    aAr: 'تصمّم دار ملامح أزياءً محتشمة عصرية بمقاسات شاملة تبدأ من S وحتى XXL و XXXL.',
  },
];

export const BranchesPage: React.FC = () => {
  const { lang } = useStore();
  const [region, setRegion] = useState<(typeof REGIONS)[number]['id']>('ALL');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const visibleBranches =
    region === 'ALL' ? MLAMEH_BRANCHES : MLAMEH_BRANCHES.filter((b) => b.region === region);

  return (
    <div className="bg-[#F7F4EE] min-h-screen pb-24 text-[#191613]">
      {/* Architectural Cairo Atelier Header Split with Sculptural Arch */}
      <section className="bg-[#191613] text-[#F7F4EE] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        <div className="lg:col-span-6 px-6 sm:px-12 lg:ps-16 lg:pe-10 py-16 sm:py-20 flex flex-col justify-center">
          <div className="flex items-center gap-2.5 text-[9.5px] font-display font-medium tracking-[0.26em] uppercase text-[#D3BA95]">
            <BrandText text={lang === 'ar' ? 'دار ملامح · مصر' : 'MAISON MLAMEH · EGYPT'} tone="gold" />
            {lang === 'en' && (
              <>
                <span className="text-[#D3BA95]/40">·</span>
                <span className="font-arabic-serif text-[13px] tracking-normal normal-case text-[#D3BA95]/85" dir="rtl">
                  القاهرة
                </span>
              </>
            )}
          </div>
          <h1 className="font-serif-luxury text-[40px] sm:text-[54px] font-light leading-[1.04] mt-3.5">
            {lang === 'ar' ? 'بوتيكاتنا الخاصة (١١ موقعاً)' : 'Our 11 Private Boutiques'}
          </h1>
          <div className="w-12 h-[1px] bg-[#B89B72]/70 mt-5" />
          <p className="text-[13px] text-[#C8C0B4] max-w-[500px] mt-5 leading-[1.85]">
            {lang === 'ar'
              ? 'نستقبلكِ في بوتيكاتنا بمدينتي والدقي والسلام والإسكندرية والشرقية وبورسعيد والغردقة والفيوم للاستلام المجاني وتجربة التنسيق الشخصي.'
              : 'Visit our architectural spaces across Madinaty, Dokki, Al Salam, Alexandria, Sharqia, Port Said, Hurghada, and Fayoum for private fittings, complimentary boutique pickup, and personal styling.'}
          </p>
        </div>
        <div className="lg:col-span-6 px-6 sm:px-12 lg:pe-[168px] lg:ps-8 pt-4 pb-12 lg:py-12 flex items-center justify-center">
          <div className="relative w-full max-w-[440px] aspect-[4/5] rounded-t-[220px] overflow-hidden border border-[#D3BA95]/25 shadow-2xl">
            <ProgressiveImage
              src="/images/opt/lux-atelier-cairo.webp"
              alt="Maison Mlameh Cairo Boutique"
              priority
              placeholderTone="dark"
              wrapperClassName="w-full h-full"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Hairline Region Filter Strip */}
      <div className="border-b border-[#191613]/10 px-5 sm:px-10 lg:pe-[168px] py-3.5 bg-[#F7F4EE]">
        <div className="max-w-[1320px] mx-auto flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRegion(r.id)}
              className={`shrink-0 px-4 py-2 text-[9.5px] font-display font-medium tracking-[0.16em] uppercase border transition-colors cursor-pointer ${
                region === r.id
                  ? 'border-[#191613] bg-[#191613] text-[#F7F4EE]'
                  : 'border-[#191613]/15 bg-[#FBF9F5] hover:border-[#4A0E12] text-[#191613]'
              }`}
            >
              {lang === 'ar' ? r.labelAr : r.label} (
              {r.id === 'ALL' ? MLAMEH_BRANCHES.length : MLAMEH_BRANCHES.filter((b) => b.region === r.id).length})
            </button>
          ))}
        </div>
      </div>

      {/* 11 Private Boutiques Gallery Grid */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-10 lg:pe-[168px] pt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleBranches.map((branch) => (
            <article
              key={branch.id}
              className="border border-[#191613]/12 hover:border-[#4A0E12]/45 p-7 flex flex-col justify-between transition-colors bg-[#FBF9F5]"
            >
              <div>
                <div className="flex items-center justify-between text-[9.5px] font-display font-medium tracking-[0.18em] uppercase text-[#4A0E12]">
                  <span>{lang === 'ar' ? branch.cityAr : branch.city}</span>
                </div>
                <h2 className="font-serif-luxury text-[24px] font-normal leading-snug mt-2 text-[#191613]">
                  {lang === 'ar' ? branch.nameAr : branch.name}
                </h2>
                <p className="text-[12px] text-[#6A6258] mt-3 flex items-start gap-2.5 leading-relaxed">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 stroke-[1.4] text-[#4A0E12]" />
                  <span>{lang === 'ar' ? branch.addressAr : branch.address}</span>
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#191613]/10 space-y-2.5 text-[11px] font-display">
                <p className="flex items-center gap-2 text-[#6A6258]">
                  <Clock className="w-3.5 h-3.5 stroke-[1.4] shrink-0 text-[#9E825B]" />
                  <span>{lang === 'ar' ? branch.hoursAr : branch.hours}</span>
                </p>
                <div className="flex items-center justify-between pt-1">
                  <a
                    href={`tel:${branch.phone}`}
                    className="inline-flex items-center gap-1.5 font-medium text-[#191613] hover:text-[#4A0E12] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 stroke-[1.4]" />
                    <span>{branch.phone}</span>
                  </a>
                  <span className="text-[8.5px] font-medium tracking-[0.16em] uppercase bg-[#EFECE4] text-[#6A6258] px-2.5 py-1">
                    {lang === 'ar' ? 'استلام خاص' : 'COMPLIMENTARY PICKUP'}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Client Services: Delivery & 14-Day Returns */}
      <section id="shipping" className="max-w-[1320px] mx-auto px-5 sm:px-10 lg:pe-[168px] pt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-[#191613]/12 bg-[#FBF9F5] p-8 space-y-3">
            <Truck className="w-5 h-5 stroke-[1.35] text-[#191613]" />
            <h2 className="font-serif-luxury text-[24px] font-normal text-[#191613]">
              {lang === 'ar' ? 'التوصيل لجميع محافظات مصر' : 'Egypt-Wide Delivery'}
            </h2>
            <p className="text-[12.5px] text-[#6A6258] leading-[1.8]">
              {lang === 'ar'
                ? 'نصل إليكِ في كل محافظات مصر خلال ٤–٧ أيام عمل (من السبت إلى الخميس، باستثناء الجمعة والعطلات الرسمية). التوصيل مجاني للطلبات فوق ٢,٥٠٠ ج.م.'
                : 'Local courier delivery across all Egyptian governorates within 4–7 business days (Saturday–Thursday, excluding Fridays and public holidays). Complimentary on orders from EGP 2,500.'}
            </p>
          </div>

          <div id="returns" className="border border-[#191613]/12 p-8 space-y-3 bg-[#EFECE4]">
            <RotateCcw className="w-5 h-5 stroke-[1.35] text-[#4A0E12]" />
            <h2 className="font-serif-luxury text-[24px] font-normal text-[#191613]">
              {lang === 'ar' ? 'الاستبدال والاسترجاع خلال ١٤ يوماً' : '14-Day Private Returns'}
            </h2>
            <p className="text-[12.5px] text-[#6A6258] leading-[1.8]">
              {lang === 'ar'
                ? 'استبدال واسترجاع خلال ١٤ يوماً للقطع غير المستخدمة بحالتها الأصلية مع الفاتورة. يتم رد المبلغ خلال ٧–١٤ يوماً عبر فودافون كاش أو تحويل بنكي. الكونسيرج: 01129946855.'
                : '14-day return and exchange window from delivery for unused pieces in original condition with invoice (final-sale archive pieces excluded). Refunds are processed within 7–14 days. Concierge: 01129946855.'}
            </p>
          </div>
        </div>
      </section>

      {/* FAQs Accordion */}
      <section id="faqs" className="max-w-[860px] mx-auto px-5 sm:px-10 pt-20">
        <p className="text-[9.5px] font-display font-medium tracking-[0.24em] uppercase text-[#9E825B] text-center mb-2">
          {lang === 'ar' ? 'خدمة العملاء' : 'CLIENT CARE'}
        </p>
        <h2 className="font-serif-luxury text-[32px] sm:text-[38px] font-light text-center mb-8 text-[#191613]">
          {lang === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
        </h2>
        <div className="divide-y divide-[#191613]/12 border-y border-[#191613]/12">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-start cursor-pointer"
                >
                  <span className="text-[12px] font-display font-medium tracking-[0.06em] uppercase text-[#191613]">
                    <BrandText text={lang === 'ar' ? item.qAr : item.q} tone="dark" />
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 stroke-[1.4] shrink-0 text-[#4A0E12]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 stroke-[1.4] shrink-0 text-[#6A6258]" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-3 text-[12.5px] text-[#6A6258] leading-[1.8]">
                    <BrandText text={lang === 'ar' ? item.aAr : item.a} tone="muted" />
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
