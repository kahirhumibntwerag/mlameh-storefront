import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProgressiveImage } from '../components/ProgressiveImage';
import { ZaraWordmark } from '../components/ZaraWordmark';
import { BrandText } from '../components/MlamehLogo';

const winterCollection = '/collection/winter-27';

const shoppingCategories = [
  { slug: 'new-arrivals', en: 'New Arrivals', ar: 'وصل حديثًا' },
  { slug: 'coats', en: 'Coats & Trenches', ar: 'معاطف وترنش' },
  { slug: 'dresses', en: 'Dresses', ar: 'فساتين' },
  { slug: 'abayas', en: 'Abayas', ar: 'عبايات' },
  { slug: 'formal', en: 'Tailoring', ar: 'أزياء مفصّلة' },
];

export const HomePage: React.FC = () => {
  const { products, lang, toggleLang, t, setHomeHeaderTheme } = useStore();
  const [categoryNavAtTop, setCategoryNavAtTop] = useState(() => window.scrollY <= 1);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const pageRef = useRef<HTMLElement>(null);
  const campaignsRef = useRef<HTMLDivElement>(null);
  const campaignWordmarkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = pageRef.current?.querySelectorAll('[data-home-header-light]');
    const campaigns = campaignsRef.current;
    const wordmark = campaignWordmarkRef.current;
    if (!sections || !campaigns || !wordmark) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncHeader = () => {
      // Match the section behind the fixed desktop menu and search controls.
      const headerLine = 36;
      const overDarkSection = Array.from(sections).some((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= headerLine && bottom > headerLine;
      });
      setHomeHeaderTheme(overDarkSection ? 'light' : 'dark');

      setCategoryNavAtTop(window.scrollY <= 1);

      // Clear the wordmark before the end of the campaign reaches the viewport.
      const distanceFromEnd = campaigns.getBoundingClientRect().bottom - window.innerHeight;
      const fadeDistance = 112;
      const opacity = reducedMotion.matches
        ? Number(distanceFromEnd > 0)
        : Math.min(1, Math.max(0, distanceFromEnd / fadeDistance));
      wordmark.style.opacity = String(opacity);
    };

    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
    window.addEventListener('resize', syncHeader);
    return () => {
      window.removeEventListener('scroll', syncHeader);
      window.removeEventListener('resize', syncHeader);
      setHomeHeaderTheme('dark');
    };
  }, [setHomeHeaderTheme]);

  const selectedProducts = [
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
    <main ref={pageRef} className="w-full bg-[#F7F4EE] pt-[54px] lg:pt-0">
      <nav
        aria-label={lang === 'ar' ? 'تسوّقي حسب الفئة' : 'Shop by category'}
        inert={!categoryNavAtTop}
        className="pointer-events-none fixed inset-x-0 top-[54px] z-[35] lg:top-0"
      >
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-full border-b border-[#191613]/10 bg-[#F7F4EE] transition-opacity duration-200 motion-reduce:transition-none lg:h-22 lg:border-none lg:bg-transparent lg:bg-linear-to-b lg:from-[#191613]/85 lg:to-transparent ${categoryNavAtTop ? 'opacity-100' : 'opacity-0'}`}
        />
        <ul className={`no-scrollbar relative mx-auto flex items-center gap-x-4 overflow-x-auto overscroll-x-contain px-4 transition-[opacity,color] [transition-duration:220ms,0ms] motion-reduce:transition-none sm:gap-x-6 lg:justify-center lg:gap-x-7 lg:overflow-visible lg:ps-[96px] lg:pe-[184px] lg:pt-3 lg:text-[#F7F4EE] ${
          categoryNavAtTop
            ? 'pointer-events-auto text-[#191613] opacity-100'
            : 'text-[#F7F4EE] opacity-0 [text-shadow:0_1px_4px_rgb(25_22_19_/_0.9)] [transition-delay:245ms,150ms]'
        }`}>
          {shoppingCategories.map(({ slug, en, ar }) => (
            <li key={slug} className="shrink-0">
              <Link
                to={`/collection/${slug}`}
                className={`inline-flex min-h-11 items-center whitespace-nowrap px-1 text-[12px] uppercase leading-tight tracking-[0.09em] underline-offset-[5px] hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current sm:text-[13px] rtl:tracking-normal ${slug === 'new-arrivals' ? 'font-medium' : ''}`}
              >
                {lang === 'ar' ? ar : en}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section
        data-home-header-light
        aria-labelledby="winter-campaign-title"
        className="relative mx-2 flex h-[calc(100dvh-54px)] items-end overflow-hidden bg-[#191613] text-[#F7F4EE] lg:mx-0 lg:h-dvh lg:items-center"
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
        <div className="relative z-10 mx-auto w-full max-w-[26rem] px-5 pb-8 text-center lg:ml-auto lg:mr-[max(10vw,148px)] lg:w-[39%] lg:max-w-[32rem] lg:pb-0">
          <ZaraWordmark className="w-[min(56vw,220px)] lg:w-[68%] lg:max-w-[330px]" />
          <h1
            id="winter-campaign-title"
            className="mt-4 font-serif-luxury text-[clamp(2.5rem,5.4vw,5.125rem)] font-light leading-none rtl:font-arabic-serif"
          >
            {lang === 'ar' ? 'شتاء ’٢٧' : 'Winter ’27'}
          </h1>
          <Link
            to={winterCollection}
            className="mt-5 inline-flex min-h-12 items-center justify-center gap-3 border border-[#F7F4EE] bg-[#F7F4EE] px-6 text-sm font-medium text-[#191613] transition-colors hover:border-[#D3BA95] hover:bg-[#D3BA95] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7F4EE] lg:mt-7"
          >
            {lang === 'ar' ? 'تسوّقي مجموعة شتاء ’٢٧' : 'Shop Winter ’27'}
            <ArrowRight aria-hidden="true" className="size-4 stroke-[1.4] rtl:rotate-180" />
          </Link>
        </div>
      </section>

      <section
        aria-label={lang === 'ar' ? 'منتجات مختارة' : 'Featured products'}
        className="mx-auto w-full max-w-[96rem] px-3 pb-5 pt-2 sm:px-7 sm:pb-6 sm:pt-3 lg:ps-9 lg:pe-[168px]"
      >
        <ul className="grid grid-cols-2 gap-x-2 gap-y-4 md:grid-cols-12 md:gap-x-3 md:gap-y-5 lg:gap-x-4 lg:gap-y-6">
          {selectedProducts.map((product, index) => {
            const featured = index === 0 || index === 5;
            const tall = index % 3 === 1;
            const placement = featured ? 'col-span-2 md:col-span-5' : tall ? 'md:col-span-3' : 'md:col-span-4';
            return (
              <li key={product.id} className={`min-w-0 ${placement}`}>
                <ProductCard
                  product={product}
                  minimal
                  compact={!featured}
                  imageAspect={featured ? 'square' : tall ? 'tall' : 'portrait'}
                />
              </li>
            );
          })}
        </ul>
      </section>

      <div ref={campaignsRef} className="relative isolate overflow-clip">
        <div ref={campaignWordmarkRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 pt-24 lg:pt-[15svh]">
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

      <figure data-home-header-light className="m-0 w-full bg-[#191613]">
        <ProgressiveImage
          src="/images/opt/cairo-atelier-panorama.webp"
          alt={lang === 'ar'
            ? 'لوحة لمعطف عنّابي تحت أقواس من الحجر الجيري وظلال المشربية'
            : 'Painting of an oxblood coat beneath sunlit limestone arches and lattice shadows'}
          placeholderTone="dark"
          showBrandMark={false}
          wrapperClassName="aspect-[4/5] w-full sm:aspect-video lg:aspect-[2/1]"
          className="h-full w-full object-cover object-center"
        />
      </figure>

      <section
        className="relative flex w-full flex-col items-center gap-6 bg-[#F7F4EE] px-6 pb-6 pt-8 text-center text-[#191613] sm:pt-12"
      >
        <div className="flex flex-col items-center">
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
          <span className="mt-4 block h-8 w-px bg-[#4A0E12]/55 sm:h-10" aria-hidden="true" />
        </div>

        <div className="flex w-full max-w-[960px] flex-col items-center space-y-4">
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
