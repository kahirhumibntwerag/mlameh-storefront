import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProgressiveImage } from '../components/ProgressiveImage';
import { ZaraWordmark } from '../components/ZaraWordmark';
import { BrandText, MlamehLogo } from '../components/MlamehLogo';

const winterCollection = '/collection/winter-27';

const shoppingCategories = [
  { slug: 'new-arrivals', en: 'New Arrivals', ar: 'وصل حديثًا' },
  { slug: 'coats', en: 'Outerwear', ar: 'معاطف وترنش' },
  { slug: 'dresses', en: 'Dresses', ar: 'فساتين' },
  { slug: 'abayas', en: 'Abayas', ar: 'عبايات' },
  { slug: 'formal', en: 'Tailoring', ar: 'أزياء مفصّلة' },
];

export const HomePage: React.FC = () => {
  const { products, lang, toggleLang, t, setHomeHeaderTheme } = useStore();
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const pageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = pageRef.current?.querySelectorAll('[data-home-header-light]');
    if (!sections) return;

    const syncHeaderTheme = () => {
      // Match the section behind the fixed desktop menu and search controls.
      const headerLine = 36;
      const overDarkSection = Array.from(sections).some((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= headerLine && bottom > headerLine;
      });
      setHomeHeaderTheme(overDarkSection ? 'light' : 'dark');
    };

    syncHeaderTheme();
    window.addEventListener('scroll', syncHeaderTheme, { passive: true });
    window.addEventListener('resize', syncHeaderTheme);
    return () => {
      window.removeEventListener('scroll', syncHeaderTheme);
      window.removeEventListener('resize', syncHeaderTheme);
      setHomeHeaderTheme('dark');
    };
  }, [setHomeHeaderTheme]);

  const studioPackshots = [
    ...products.filter((p) => p.studioImage && p.inStock !== false),
    ...products.filter((p) => !p.studioImage && p.inStock !== false),
  ].slice(0, 6);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <main ref={pageRef} className="w-full bg-[#F7F4EE] pt-[58px] lg:pt-0">
      <section
        data-home-header-light
        aria-labelledby="winter-campaign-title"
        className="relative mx-2 h-[clamp(28rem,67svh,41rem)] overflow-clip bg-[#191613] text-[#F7F4EE] lg:mx-0 lg:h-[clamp(34rem,73svh,51rem)]"
      >
        <div className="absolute inset-0">
          <ProgressiveImage
            src="/images/opt/lux-hero-winter.webp"
            alt={lang === 'ar' ? 'معطف شتوي بلون خمري على خلفية من الحجر الجيري' : 'Oxblood winter coat against sunlit Cairo limestone'}
            priority
            placeholderTone="dark"
            className="h-full w-full object-cover object-[37%_20%] lg:object-center"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#191613]/95 via-[#191613]/20 via-45% to-transparent lg:bg-[linear-gradient(90deg,transparent_33%,#19161385_73%,#191613a6)]"
        />
        <div className="pointer-events-none sticky top-[calc(clamp(28rem,67svh,41rem)_-_12.25rem)] z-10 mx-auto w-full max-w-[26rem] px-5 text-center lg:top-[calc((clamp(34rem,73svh,51rem)_-_16rem)/2)] lg:ml-auto lg:mr-[max(10vw,148px)] lg:w-[39%] lg:max-w-[32rem]">
          <ZaraWordmark className="w-[min(56vw,220px)] lg:w-[68%] lg:max-w-[330px]" />
          <h1
            id="winter-campaign-title"
            className="mt-4 font-serif-luxury text-[clamp(2.5rem,5.4vw,5.125rem)] font-light leading-none rtl:font-arabic-serif"
          >
            {lang === 'ar' ? 'شتاء ’٢٧' : 'Winter ’27'}
          </h1>
          <Link
            to={winterCollection}
            className="pointer-events-auto mt-5 inline-flex min-h-12 items-center justify-center gap-3 border border-[#F7F4EE] bg-[#F7F4EE] px-6 text-sm font-medium text-[#191613] transition-colors hover:border-[#D3BA95] hover:bg-[#D3BA95] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F4EE] lg:mt-7"
          >
            {lang === 'ar' ? 'تسوّقي مجموعة شتاء ’٢٧' : 'Shop Winter ’27'}
            <ArrowRight aria-hidden="true" className="size-4 stroke-[1.4] rtl:rotate-180" />
          </Link>
        </div>
      </section>

      <nav
        aria-label={lang === 'ar' ? 'تسوّقي حسب الفئة' : 'Shop by category'}
        className="mx-auto max-w-[96rem] px-4 pb-5 pt-5 sm:px-10 lg:ps-14 lg:pe-[168px] lg:pb-7 lg:pt-8"
      >
        <ul className="flex flex-wrap justify-center gap-2">
          {shoppingCategories.map(({ slug, en, ar }) => (
            <li key={slug}>
              <Link
                to={'/collection/' + slug}
                className="flex min-h-11 min-w-25 items-center justify-center gap-2 border border-[#191613]/20 bg-[#FBF9F5] px-3 text-center text-sm font-medium text-[#191613] transition-colors hover:border-[#4A0E12] hover:text-[#4A0E12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0E12] sm:min-w-32 lg:min-w-36 lg:px-5"
              >
                {lang === 'ar' ? ar : en}
                <ArrowRight aria-hidden="true" className="size-3 shrink-0 stroke-[1.4] text-[#4A0E12] rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section
        aria-labelledby="selected-pieces-title"
        className="mx-auto w-full max-w-[96rem] px-4 pb-12 sm:px-10 sm:pb-16 lg:ps-14 lg:pe-[168px] lg:pb-20"
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b border-[#4A0E12]/25 pb-3 sm:mb-7">
          <h2
            id="selected-pieces-title"
            className="font-serif-luxury text-[2rem] font-light leading-none text-[#191613] sm:text-[2.75rem] rtl:font-arabic-serif"
          >
            {lang === 'ar' ? 'القطع المختارة' : 'Selected Pieces'}
          </h2>
          <Link
            to={winterCollection}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#4A0E12] underline underline-offset-4 hover:text-[#191613] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A0E12]"
          >
            {lang === 'ar' ? 'عرض المجموعة' : 'View collection'}
            <ArrowRight aria-hidden="true" className="size-3.5 stroke-[1.4] rtl:rotate-180" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-6">
          {studioPackshots.map((product) => (
            <ProductCard key={product.id} product={product} zaraMinimal preferStudio />
          ))}
        </div>
      </section>

      <div className="relative isolate">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 pt-24 lg:pt-[15svh]">
          <div className="sticky top-[calc(100svh-8.5rem)] mx-auto w-fit lg:top-[42svh] lg:me-9 lg:ms-auto">
            <ZaraWordmark className="w-[min(68vw,265px)] lg:w-[34vw] lg:max-w-[490px]" />
          </div>
        </div>

        <section
          data-home-header-light
          className="relative h-[clamp(23rem,70svh,43rem)] overflow-hidden bg-[#191613] lg:h-[clamp(28rem,76svh,52rem)]"
        >
          <Link
            to="/collection/coats"
            className="relative block w-full h-full overflow-hidden bg-[#191613]"
            aria-label="Explore Winter ’27 Trench & Coats"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 w-full h-full gap-[1px] bg-[#F7F4EE]/20">
              <ProgressiveImage
                src="/images/opt/mlameh-long-trench.webp"
                alt="Long Trench Coat"
                placeholderTone="dark"
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-top"
              />
              <ProgressiveImage
                src="/images/opt/mlameh-short-trench-1.webp"
                alt="Oxblood Short Trench"
                placeholderTone="dark"
                wrapperClassName="hidden lg:block w-full h-full"
                className="w-full h-full object-cover object-top"
              />
              <ProgressiveImage
                src="/images/opt/mlameh-wool-coat.webp"
                alt="Tailored Wool Overcoat"
                placeholderTone="dark"
                wrapperClassName="hidden lg:block w-full h-full"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191613]/45 via-transparent to-[#191613]/15" />

            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 absolute bottom-5 start-5 end-4 lg:bottom-[30px] lg:start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
              <span>{lang === 'ar' ? 'المعاطف والترنش · شتاء ’٢٧' : 'OUTERWEAR & TRENCH'}</span>
              {lang === 'en' && (
                <span dir="rtl" className="text-[13px] text-[#D3BA95]/90" style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}>
                  المعاطف
                </span>
              )}
              <span className="opacity-50">—</span>
              <span className="underline underline-offset-4">{lang === 'ar' ? 'تصفحي' : 'VIEW'}</span>
            </span>
          </Link>
        </section>

        <section
          data-home-header-light
          className="relative h-[clamp(23rem,70svh,43rem)] overflow-hidden bg-[#191613] lg:h-[clamp(28rem,76svh,52rem)]"
        >
          <Link
            to="/collection/jackets"
            className="relative block w-full h-full overflow-hidden bg-[#191613]"
            aria-label="Explore The Velvet Study"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 w-full h-full gap-[1px] bg-[#F7F4EE]/20">
              <ProgressiveImage
                src="/images/opt/lux-hero-velvet.webp"
                alt="Velvet Evening Study"
                placeholderTone="dark"
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-center"
              />
              <ProgressiveImage
                src="/images/opt/mlameh-orig-velvet-jacket.webp"
                alt="Velvet Tailored Jacket"
                placeholderTone="dark"
                wrapperClassName="hidden lg:block w-full h-full"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191613]/45 via-transparent to-[#191613]/15" />

            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 absolute bottom-5 start-5 end-4 lg:bottom-[30px] lg:start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
              <span>{lang === 'ar' ? 'دراسة في القطيفة' : 'THE VELVET STUDY'}</span>
              {lang === 'en' && (
                <span dir="rtl" className="text-[13px] text-[#D3BA95]/90" style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}>
                  القطيفة
                </span>
              )}
              <span className="opacity-50">—</span>
              <span className="underline underline-offset-4">{lang === 'ar' ? 'تصفحي' : 'VIEW'}</span>
            </span>
          </Link>
        </section>

        <section
          data-home-header-light
          className="relative h-[clamp(23rem,70svh,43rem)] overflow-hidden bg-[#191613] lg:h-[clamp(28rem,76svh,52rem)]"
        >
          <Link
            to="/collection/modest"
            className="relative block w-full h-full overflow-hidden bg-[#191613]"
            aria-label="Explore Modest & Tailoring"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 w-full h-full gap-[1px] bg-[#F7F4EE]/18">
              <ProgressiveImage
                src="/images/opt/mlameh-orig-velvet-set.webp"
                alt="Downtown Cairo Oxblood Modest Set"
                placeholderTone="dark"
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-top"
              />
              <ProgressiveImage
                src="/images/opt/mlameh-col-pants.webp"
                alt="Espresso Wool Tailored Co-ord"
                placeholderTone="dark"
                wrapperClassName="hidden lg:block w-full h-full"
                className="w-full h-full object-cover object-top"
              />
              <ProgressiveImage
                src="/images/opt/mlameh-denim-trench.webp"
                alt="Downtown Cairo Denim Trench"
                placeholderTone="dark"
                wrapperClassName="hidden lg:block w-full h-full"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191613]/45 via-transparent to-[#191613]/15" />
            <div className="pointer-events-none absolute inset-y-0 end-0 w-[42%] bg-gradient-to-l from-[#191613]/38 via-transparent to-transparent" />

            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 absolute bottom-5 start-5 end-4 lg:bottom-[30px] lg:start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
              <span>{lang === 'ar' ? 'المحتشم والتفصيل · وسط البلد' : 'MODEST & TAILORING'}</span>
              {lang === 'en' && (
                <span dir="rtl" className="text-[13px] text-[#D3BA95]/90" style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}>
                  وسط البلد
                </span>
              )}
              <span className="opacity-50">—</span>
              <span className="underline underline-offset-4">{lang === 'ar' ? 'تصفحي' : 'VIEW'}</span>
            </span>
          </Link>
        </section>

        <section
          data-home-header-light
          className="relative h-[clamp(23rem,70svh,43rem)] overflow-hidden bg-[#191613] lg:h-[clamp(28rem,76svh,52rem)]"
        >
          <div className="grid grid-cols-2 w-full h-full gap-px bg-[#F7F4EE]/18 overflow-hidden">
            {/* Left Half: Dresses */}
            <Link
              to="/collection/dresses"
              className="group relative block w-full h-full overflow-hidden bg-[#191613]"
              aria-label="Explore Dresses"
            >
              <ProgressiveImage
                src="/images/opt/mlameh-col-dresses.webp"
                alt="Draped Chocolate Maxi Dress"
                placeholderTone="dark"
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-1000"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191613]/48 via-transparent to-[#191613]/15" />
              <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 absolute bottom-5 start-5 end-4 lg:bottom-[30px] lg:start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
                <span>{lang === 'ar' ? 'الفساتين' : 'DRESSES'}</span>
                {lang === 'en' && (
                  <span dir="rtl" className="text-[13px] text-[#D3BA95]/90" style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}>
                    الفساتين
                  </span>
                )}
                <span className="opacity-50">—</span>
                <span className="underline underline-offset-4">{lang === 'ar' ? 'تصفحي' : 'VIEW'}</span>
              </span>
            </Link>

            {/* Right Half: Abayas & Kimonos */}
            <Link
              to="/collection/abayas"
              className="group relative block w-full h-full overflow-hidden bg-[#191613]"
              aria-label="Explore Abayas & Kimonos"
            >
              <ProgressiveImage
                src="/images/opt/mlameh-kimono-plum.webp"
                alt="Embroidered Velvet Kimono"
                placeholderTone="dark"
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-1000"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191613]/48 via-transparent to-[#191613]/15" />
              <div className="pointer-events-none absolute inset-y-0 end-0 w-[68%] bg-gradient-to-l from-[#191613]/38 via-transparent to-transparent" />
              <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 absolute bottom-5 start-5 end-4 lg:bottom-[30px] lg:start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
                <span>{lang === 'ar' ? 'العبايات والكيمونو' : 'ABAYAS & KIMONOS'}</span>
                {lang === 'en' && (
                  <span dir="rtl" className="text-[13px] text-[#D3BA95]/90" style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}>
                    العبايات
                  </span>
                )}
                <span className="opacity-50">—</span>
                <span className="underline underline-offset-4">{lang === 'ar' ? 'تصفحي' : 'VIEW'}</span>
              </span>
            </Link>
          </div>
        </section>
      </div>

      <section
        data-home-header-light
        className="relative w-full overflow-hidden bg-[#191613] text-[#F7F4EE] px-6 py-16 sm:px-12 lg:ps-20 lg:pe-[176px] lg:py-24"
      >
        <div className="max-w-[1220px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Sculptural Cairo Architectural Arch Framing our Travertine Flagship */}
          <div className="lg:col-span-6 flex justify-center">
            <Link
              to="/branches"
              className="group relative block w-full max-w-[440px] aspect-[3/4] max-h-[68vh] overflow-hidden rounded-t-[240px] border border-[#D3BA95]/30 bg-[#24201C]"
            >
              <ProgressiveImage
                src="/images/opt/lux-atelier-cairo.webp"
                alt="Cairo Flagship Boutique Interior"
                placeholderTone="dark"
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-1000"
              />
            </Link>
          </div>

          {/* Right: Bilingual Cairo Heritage Statement & 11 Private Boutiques */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-3 text-[10px] font-mlameh tracking-[0.26em] uppercase text-[#D3BA95]">
              <span>THE CAIRO ATELIER</span>
              <span className="opacity-40">·</span>
              <span dir="rtl" className="text-[12px] tracking-normal" style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}>
                دار القاهرة
              </span>
            </div>

            <h2 className="font-serif-luxury text-[34px] sm:text-[46px] font-light leading-[1.12] text-[#F7F4EE]">
              {lang === 'ar' ? 'حياكة قاهرية لحضورٍ هادئ' : 'Tailored in Cairo for Quiet Presence.'}
            </h2>

            <p className="text-[13px] text-[#C2BAB0] leading-[1.85] max-w-[480px]">
              {lang === 'ar'
                ? 'نستقبلكِ في أحد عشر بوتيكاً خاصاً في مدينتي والدقي والإسكندرية والشرقية والغردقة وبورسعيد، لتجربة قياس وتنسيق شخصي بمقاسات شاملة (S–XXXL).'
                : 'Architectural modesty, brushed velvet, structured gabardine, and inclusive silhouettes (S–XXXL) — available for private fittings across eleven boutiques in Madinaty, Dokki, Alexandria, Sharqia, Hurghada, Port Said & Fayoum.'}
            </p>

            <div className="pt-5 border-t border-[#D3BA95]/20 grid grid-cols-3 gap-5 max-w-[440px]">
              <div>
                <p className="font-serif-luxury text-[28px] font-light text-[#D3BA95] leading-none">11</p>
                <p className="mt-1.5 text-[9px] font-display tracking-[0.18em] uppercase text-[#9A938A]">
                  {lang === 'ar' ? 'بوتيكاً' : 'BOUTIQUES'}
                </p>
              </div>
              <div>
                <p className="font-serif-luxury text-[28px] font-light text-[#D3BA95] leading-none">S–3XL</p>
                <p className="mt-1.5 text-[9px] font-display tracking-[0.18em] uppercase text-[#9A938A]">
                  {lang === 'ar' ? 'مقاسات شاملة' : 'INCLUSIVE'}
                </p>
              </div>
              <div>
                <p className="font-serif-luxury text-[28px] font-light text-[#D3BA95] leading-none">1,560+</p>
                <p className="mt-1.5 text-[9px] font-display tracking-[0.18em] uppercase text-[#9A938A]">
                  {lang === 'ar' ? 'قطعة' : 'ARCHIVE'}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/branches"
                className="inline-flex items-center gap-3 px-8 py-3.5 border border-[#D3BA95]/65 text-[#F7F4EE] hover:bg-[#4A0E12] hover:border-[#4A0E12] text-[9.5px] font-display font-normal tracking-[0.24em] uppercase transition-colors"
              >
                <span>{lang === 'ar' ? 'اكتشفي بوتيكاتنا الـ ١١' : 'EXPLORE OUR 11 BOUTIQUES'}</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.3] rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        className="relative w-full bg-[#F7F4EE] text-[#191613] flex flex-col gap-10 items-center px-6 pt-16 sm:pt-24 pb-8 text-center"
      >
        <div className="flex flex-col items-center">
          <MlamehLogo tone="dark" className="h-[18px] sm:h-[20px] w-auto mb-7 opacity-85" />
          <Link
            to="/collection/new-arrivals"
            className="font-serif-luxury text-[48px] sm:text-[66px] leading-[1.02] tracking-[0.12em] font-light uppercase text-[#191613] hover:text-[#4A0E12] transition-colors"
          >
            {lang === 'ar' ? 'الجديد' : (
              <>
                THE
                <br />
                NEW
              </>
            )}
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-[10px] font-mlameh font-normal tracking-[0.24em] uppercase text-[#6C655C]">
              WINTER ’27 · CAIRO
            </span>
            <span className="w-1 h-1 rounded-full bg-[#B89B72]" />
            <span
              dir="rtl"
              className="text-[12px] text-[#4A0E12]"
              style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}
            >
              شتاء ’٢٧ · القاهرة
            </span>
          </div>
          {/* Signature 1px House Oxblood Vertical Hairline */}
          <span className="block w-[1px] h-16 sm:h-20 bg-[#4A0E12]/55 mt-6" aria-hidden="true" />
        </div>

        <div className="w-full max-w-[960px] flex flex-col items-center space-y-5">
          {subscribed ? (
            <p className="text-[10px] font-display font-medium tracking-[0.18em] uppercase text-[#4A0E12]">
              <BrandText text={t.home.newsletterSuccess} tone="oxblood" />
            </p>
          ) : !newsletterOpen ? (
            <button
              type="button"
              onClick={() => setNewsletterOpen(true)}
              className="text-[10px] font-display font-normal tracking-[0.24em] uppercase text-[#191613] border-b border-[#4A0E12] pb-1 hover:text-[#4A0E12] transition-colors cursor-pointer"
            >
              {lang === 'ar' ? 'انضمي لدائرة الدار الخاصة' : 'JOIN THE PRIVATE CIRCLE'}
            </button>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="w-full max-w-[420px] flex items-center gap-3 border-b border-[#4A0E12]"
            >
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.home.newsletterPlaceholder}
                className="flex-1 bg-transparent py-2 text-[10px] font-display tracking-[0.16em] uppercase outline-none placeholder:text-[#9A938A]"
              />
              <button
                type="submit"
                className="py-2 text-[9.5px] font-display font-medium tracking-[0.2em] uppercase text-[#4A0E12] hover:opacity-70 cursor-pointer"
              >
                {lang === 'ar' ? 'إرسال' : 'JOIN'}
              </button>
            </form>
          )}

          <div className="flex items-center justify-center flex-wrap gap-x-6 gap-y-2 text-[9.5px] font-display tracking-[0.18em] uppercase text-[#6C655C]">
            <a href="https://www.tiktok.com/@mlameh_fashion" target="_blank" rel="noreferrer" className="hover:text-[#191613]">
              TIKTOK
            </a>
            <a href="https://www.instagram.com/mlamehfashioneg/" target="_blank" rel="noreferrer" className="hover:text-[#191613]">
              INSTAGRAM
            </a>
            <a href="https://www.facebook.com/mlamehfashion" target="_blank" rel="noreferrer" className="hover:text-[#191613]">
              FACEBOOK
            </a>
            <a href="https://www.pinterest.com/mlamehfashioneg/" target="_blank" rel="noreferrer" className="hover:text-[#191613]">
              PINTEREST
            </a>
            <a href="https://www.youtube.com/@Mlameh" target="_blank" rel="noreferrer" className="hover:text-[#191613]">
              YOUTUBE
            </a>
          </div>

          <div className="pt-2 flex items-center justify-center flex-wrap gap-x-6 gap-y-2 text-xs font-display tracking-[0.12em] uppercase text-[#6C655C]">
            <Link to="/branches" className="hover:text-[#191613]">
              {lang === 'ar' ? '١١ بوتيكاً في مصر' : '11 EGYPT BOUTIQUES'}
            </Link>
            <Link to="/branches#shipping" className="hover:text-[#191613]">
              {lang === 'ar' ? 'الشحن والتوصيل' : 'EGYPT DELIVERY'}
            </Link>
            <Link to="/branches#returns" className="hover:text-[#191613]">
              {lang === 'ar' ? 'الاستبدال والاسترجاع' : '14-DAY RETURNS'}
            </Link>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 text-[#191613] hover:text-[#4A0E12] cursor-pointer"
            >
              <Globe className="w-3 h-3 stroke-[1.35]" />
              <span>{lang === 'en' ? 'EGYPT · العربية' : 'EGYPT · ENGLISH'}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
