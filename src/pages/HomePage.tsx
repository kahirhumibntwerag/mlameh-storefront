import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Globe } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProgressiveImage } from '../components/ProgressiveImage';
import { ZaraWordmark } from '../components/ZaraWordmark';
import { BrandText, MlamehLogo } from '../components/MlamehLogo';

const TOTAL_SLIDES = 8;

// Slides 0–4 and 6 are full-bleed dark/moody Cairo editorial campaigns (light limestone ink).
// Slide 5 (Selected Pieces) and Slide 7 (`THE NEW` end-cap) sit on Sunlit Limestone (#F7F4EE, espresso ink).
const SLIDE_HEADER_THEME: Record<number, 'light' | 'dark'> = {
  0: 'light',
  1: 'light',
  2: 'light',
  3: 'light',
  4: 'light',
  5: 'dark',
  6: 'light',
  7: 'dark',
};

/**
 * Direction A — "Cairo Modernist Maison" Full-Viewport Editorial Magazine:
 * - Authentic Downtown Cairo & Desert Couture on-model campaigns (Slides 1–5)
 * - Sunlit Limestone (#F7F4EE) 6-column Selected Pieces garment packshot spread (Slide 6)
 * - Sculptural Cairo Arch Portal on Slide 7 ("The Cairo Atelier · 11 Private Boutiques")
 * - Sunlit Limestone (#F7F4EE) `THE NEW` end-cap on Slide 8
 */
export const HomePage: React.FC = () => {
  const { products, lang, toggleLang, t, setHomeHeaderTheme } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);
  const [worldIdx, setWorldIdx] = useState(0);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const scrollerRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const touchStartX = useRef<number | null>(null);

  const worlds = [
    {
      id: 'winter-27',
      label: lang === 'ar' ? 'شتاء ’٢٧ · القاهرة' : 'WINTER ’27',
      whisperAr: 'شتاء ’٢٧',
      nextLabel: lang === 'ar' ? 'القطيفة' : 'VELVET STUDY',
      image: '/images/opt/lux-hero-winter.webp',
      to: '/collection/winter-27',
      objectPos: 'object-[36%_18%] sm:object-center',
    },
    {
      id: 'velvet-study',
      label: lang === 'ar' ? 'دراسة في القطيفة' : 'THE VELVET STUDY',
      whisperAr: 'القطيفة',
      nextLabel: lang === 'ar' ? 'الأتيليه' : 'ATELIER',
      image: '/images/opt/lux-hero-velvet.webp',
      to: '/collection/jackets',
      objectPos: 'object-[52%_16%] sm:object-center',
    },
    {
      id: 'cairo-atelier',
      label: lang === 'ar' ? 'أتيليه القاهرة' : 'THE CAIRO ATELIER',
      whisperAr: 'القاهرة',
      nextLabel: lang === 'ar' ? 'شتاء ’٢٧' : 'WINTER ’27',
      image: '/images/opt/lux-atelier-cairo.webp',
      to: '/branches',
      objectPos: 'object-center',
    },
  ];

  useEffect(() => {
    const root = scrollerRef.current;
    if (!root) return;

    const syncActiveSlide = () => {
      const viewportCenter = root.scrollTop + root.clientHeight / 2;
      let closestIdx = 0;
      let minDist = Number.POSITIVE_INFINITY;
      slideRefs.current.forEach((el, idx) => {
        if (!el) return;
        const slideCenter = el.offsetTop + el.offsetHeight / 2;
        const dist = Math.abs(slideCenter - viewportCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setActiveSlide(closestIdx);
    };

    syncActiveSlide();
    root.addEventListener('scroll', syncActiveSlide, { passive: true });
    window.addEventListener('resize', syncActiveSlide);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const idx = Number((entry.target as HTMLElement).dataset.slideIdx ?? 0);
            setActiveSlide(idx);
          }
        }
      },
      { root, threshold: [0.5, 0.75] }
    );

    slideRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      root.removeEventListener('scroll', syncActiveSlide);
      window.removeEventListener('resize', syncActiveSlide);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    setHomeHeaderTheme(SLIDE_HEADER_THEME[activeSlide] || 'light');
  }, [activeSlide, setHomeHeaderTheme]);

  useEffect(() => {
    return () => setHomeHeaderTheme('dark');
  }, [setHomeHeaderTheme]);

  const scrollToSlide = (idx: number) => {
    const el = slideRefs.current[idx];
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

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

  const currentWorld = worlds[worldIdx];
  const currentTone = SLIDE_HEADER_THEME[activeSlide] || 'light';
  // Monumental original MLAMEH wordmark commands all 5 full-bleed campaign slides (0–4)
  // and cleanly clears Slide 5 (Selected Pieces), Slide 6 (Cairo Atelier), and Slide 7 (`THE NEW`)
  const showGiantLogo = activeSlide <= 4;

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#F7F4EE]">
      {/* =====================================================================
          MONUMENTAL ORIGINAL MLAMEH WORDMARK + BILINGUAL `CAIRO · القاهرة`
         ===================================================================== */}
      <div
        className={`pointer-events-none fixed z-30 transition-opacity duration-500 ${
          showGiantLogo ? 'opacity-100' : 'opacity-0'
        } hidden lg:block top-[42%] end-[36px]`}
        aria-hidden={!showGiantLogo}
      >
        <ZaraWordmark tone={currentTone} className="w-[34vw] max-w-[490px]" />
      </div>

      {/* Mobile Monumental Original MLAMEH Wordmark */}
      <div
        className={`pointer-events-none fixed z-30 transition-opacity duration-500 ${
          showGiantLogo ? 'opacity-100' : 'opacity-0'
        } lg:hidden bottom-[48px] inset-x-0 flex justify-center px-8`}
        aria-hidden={!showGiantLogo}
      >
        <ZaraWordmark tone={currentTone} className="w-[68vw] max-w-[265px]" />
      </div>

      {/* Brushed-Brass / Espresso Right-Edge Vertical Slide Ticks (Desktop lg+) */}
      <div
        className={`hidden lg:flex fixed end-[32px] top-[282px] z-30 flex-col items-end gap-2.5 transition-colors duration-500 ${
          currentTone === 'light' ? 'text-[#D3BA95]' : 'text-[#4A0E12]'
        }`}
        aria-label="Campaign slide navigation"
      >
        {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => scrollToSlide(idx)}
            aria-label={`Jump to editorial slide ${idx + 1}`}
            className="py-0.5 ps-3 cursor-pointer group"
          >
            <span
              className={`block h-[1px] bg-current transition-all duration-300 ${
                activeSlide === idx ? 'w-[22px] opacity-100' : 'w-[8px] opacity-35 group-hover:opacity-80'
              }`}
            />
          </button>
        ))}
      </div>

      {/* =====================================================================
          VERTICAL 100dvh SNAP-SCROLL CAIRO MODERNIST MAGAZINE (7 SLIDES)
         ===================================================================== */}
      <div
        ref={scrollerRef}
        className="h-[100dvh] w-full overflow-y-auto snap-y snap-mandatory scroll-smooth no-scrollbar"
      >
        {/* -------------------------------------------------------------------
            SLIDE 1: FULL-BLEED CAIRO TRAVERTINE CAMPAIGN + HORIZONTAL WORLDS
           ------------------------------------------------------------------- */}
        <section
          ref={(el) => {
            slideRefs.current[0] = el;
          }}
          data-slide-idx={0}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const dx = touchStartX.current - endX;
            touchStartX.current = null;
            if (Math.abs(dx) > 45) {
              setWorldIdx((prev) =>
                dx > 0 ? (prev + 1) % worlds.length : (prev - 1 + worlds.length) % worlds.length
              );
            }
          }}
          className="relative w-full h-[100dvh] snap-start snap-always overflow-hidden bg-[#F7F4EE] lg:bg-[#191613] px-2 pt-[58px] pb-3 lg:p-0"
        >
          <div className="relative w-full h-full overflow-hidden bg-[#191613]">
            {worlds.map((world, idx) => (
              <Link
                key={world.id}
                to={world.to}
                className={`absolute inset-0 block transition-opacity duration-700 ${
                  idx === worldIdx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
                aria-label={`Explore ${world.label}`}
              >
                <ProgressiveImage
                  src={world.image}
                  alt={world.label}
                  priority={idx === 0}
                  placeholderTone="dark"
                  wrapperClassName="w-full h-full"
                  className={`w-full h-full object-cover ${world.objectPos}`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191613]/42 via-transparent to-[#191613]/22" />
                <div className="pointer-events-none absolute inset-y-0 end-0 w-[44%] bg-gradient-to-l from-[#191613]/42 via-[#191613]/14 to-transparent" />
              </Link>
            ))}

            {/* Bilingual Whisper Caption at Bottom-Left */}
            <Link
              to={currentWorld.to}
              className="hidden lg:inline-flex items-center gap-3 absolute bottom-[30px] start-[32px] z-20 text-[10.5px] font-mlameh font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 hover:text-[#FFFFFF] transition-colors drop-shadow-[0_1px_5px_rgba(25,22,19,0.5)]"
            >
              <span>{currentWorld.label}</span>
              {lang === 'en' && (
                <span
                  dir="rtl"
                  className="text-[13px] tracking-normal text-[#D3BA95]/90"
                  style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}
                >
                  {currentWorld.whisperAr}
                </span>
              )}
              <span className="opacity-50">—</span>
              <span className="underline underline-offset-4">{lang === 'ar' ? 'تصفحي' : 'VIEW'}</span>
            </Link>

            {worldIdx > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setWorldIdx((prev) => (prev - 1 + worlds.length) % worlds.length);
                }}
                className="hidden lg:flex absolute bottom-[22px] start-[300px] z-20 w-[44px] h-[44px] items-center justify-center text-[#F7F4EE]/85 hover:text-[#FFFFFF] transition-transform hover:-translate-x-1 cursor-pointer drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]"
                aria-label="Previous campaign world"
              >
                <ArrowLeft className="w-5 h-5 stroke-[1.1]" />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setWorldIdx((prev) => (prev + 1) % worlds.length);
              }}
              className="hidden lg:flex absolute bottom-[22px] end-[26px] z-20 h-[44px] px-2 items-center gap-2.5 text-[#F7F4EE]/90 hover:text-[#FFFFFF] transition-transform hover:translate-x-1 cursor-pointer drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]"
              aria-label={`Move to ${currentWorld.nextLabel}`}
            >
              <span className="text-[9px] font-display tracking-[0.22em] uppercase text-[#D3BA95]">
                {currentWorld.nextLabel}
              </span>
              <ArrowRight className="w-5 h-5 stroke-[1.1]" />
            </button>
          </div>
        </section>

        {/* -------------------------------------------------------------------
            SLIDE 2: 3-COLUMN ARCHITECTURAL OUTERWEAR TRIPTYCH
           ------------------------------------------------------------------- */}
        <section
          ref={(el) => {
            slideRefs.current[1] = el;
          }}
          data-slide-idx={1}
          className="relative w-full h-[100dvh] snap-start snap-always overflow-hidden bg-[#F7F4EE] lg:bg-[#191613] px-2 pt-[58px] pb-3 lg:p-0"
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

            <span className="hidden lg:inline-flex items-center gap-3 absolute bottom-[30px] start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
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

        {/* -------------------------------------------------------------------
            SLIDE 3: 50/50 EVENING VELVET STUDY DIPTYCH
           ------------------------------------------------------------------- */}
        <section
          ref={(el) => {
            slideRefs.current[2] = el;
          }}
          data-slide-idx={2}
          className="relative w-full h-[100dvh] snap-start snap-always overflow-hidden bg-[#F7F4EE] lg:bg-[#191613] px-2 pt-[58px] pb-3 lg:p-0"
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

            <span className="hidden lg:inline-flex items-center gap-3 absolute bottom-[30px] start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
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

        {/* -------------------------------------------------------------------
            SLIDE 4: FULL-BLEED 3-COLUMN DOWNTOWN CAIRO STREET EDITORIAL
            Authentic Mlameh Cairo modest-wear & tailoring campaign (zero grids/boxes)
           ------------------------------------------------------------------- */}
        <section
          ref={(el) => {
            slideRefs.current[3] = el;
          }}
          data-slide-idx={3}
          className="relative w-full h-[100dvh] snap-start snap-always overflow-hidden bg-[#F7F4EE] lg:bg-[#191613] px-2 pt-[58px] pb-3 lg:p-0"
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
                priority
                placeholderTone="dark"
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-top"
              />
              <ProgressiveImage
                src="/images/opt/mlameh-col-pants.webp"
                alt="Espresso Wool Tailored Co-ord"
                priority
                placeholderTone="dark"
                wrapperClassName="hidden lg:block w-full h-full"
                className="w-full h-full object-cover object-top"
              />
              <ProgressiveImage
                src="/images/opt/mlameh-denim-trench.webp"
                alt="Downtown Cairo Denim Trench"
                priority
                placeholderTone="dark"
                wrapperClassName="hidden lg:block w-full h-full"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191613]/45 via-transparent to-[#191613]/15" />
            <div className="pointer-events-none absolute inset-y-0 end-0 w-[42%] bg-gradient-to-l from-[#191613]/38 via-transparent to-transparent" />

            <span className="hidden lg:inline-flex items-center gap-3 absolute bottom-[30px] start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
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

        {/* -------------------------------------------------------------------
            SLIDE 5: FULL-BLEED 50/50 DESERT COUTURE SPLIT — DRESSES & ABAYAS
            Two independently clickable full-height editorial panels (edge-to-edge)
           ------------------------------------------------------------------- */}
        <section
          ref={(el) => {
            slideRefs.current[4] = el;
          }}
          data-slide-idx={4}
          className="relative w-full h-[100dvh] snap-start snap-always overflow-hidden bg-[#F7F4EE] lg:bg-[#191613] px-2 pt-[58px] pb-3 lg:p-0"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 w-full h-full gap-[1px] bg-[#F7F4EE]/18 overflow-hidden">
            {/* Left Half: Dresses */}
            <Link
              to="/collection/dresses"
              className="group relative block w-full h-full overflow-hidden bg-[#191613]"
              aria-label="Explore Dresses"
            >
              <ProgressiveImage
                src="/images/opt/mlameh-col-dresses.webp"
                alt="Draped Chocolate Maxi Dress"
                priority
                placeholderTone="dark"
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-1000"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191613]/48 via-transparent to-[#191613]/15" />
              <span className="hidden lg:inline-flex items-center gap-3 absolute bottom-[30px] start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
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
              className="group relative hidden lg:block w-full h-full overflow-hidden bg-[#191613]"
              aria-label="Explore Abayas & Kimonos"
            >
              <ProgressiveImage
                src="/images/opt/mlameh-kimono-plum.webp"
                alt="Embroidered Velvet Kimono"
                priority
                placeholderTone="dark"
                wrapperClassName="w-full h-full"
                className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-1000"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191613]/48 via-transparent to-[#191613]/15" />
              <div className="pointer-events-none absolute inset-y-0 end-0 w-[68%] bg-gradient-to-l from-[#191613]/38 via-transparent to-transparent" />
              <span className="inline-flex items-center gap-3 absolute bottom-[30px] start-[32px] z-20 text-[10px] font-display font-normal tracking-[0.22em] uppercase text-[#F7F4EE]/92 drop-shadow-[0_1px_4px_rgba(25,22,19,0.5)]">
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

        {/* -------------------------------------------------------------------
            SLIDE 6: SUNLIT LIMESTONE (#F7F4EE) — `SELECTED PIECES`
            6 Ghost-Mannequin Packshots in Crisp Gallery Mats (`price` + `+`)
           ------------------------------------------------------------------- */}
        <section
          ref={(el) => {
            slideRefs.current[5] = el;
          }}
          data-slide-idx={5}
          className="relative w-full min-h-[100dvh] lg:h-[100dvh] snap-start snap-always overflow-hidden bg-[#F7F4EE] text-[#191613] flex flex-col justify-center px-5 sm:px-10 lg:ps-14 lg:pe-[168px] pt-[68px] lg:pt-14 pb-12"
        >
          <div className="max-w-[1260px] w-full mx-auto">
            <div className="mb-7 sm:mb-10 flex items-end justify-between border-b border-[#4A0E12]/25 pb-4">
              <div>
                <p className="text-[9.5px] font-mlameh font-normal tracking-[0.26em] uppercase text-[#B89B72] mb-1.5">
                  {lang === 'ar' ? 'مجموعة شتاء ’٢٧' : 'WINTER ’27 COLLECTION'}
                </p>
                <h2 className="font-serif-luxury text-[26px] sm:text-[34px] font-light leading-none tracking-[0.08em] uppercase text-[#191613]">
                  {lang === 'ar' ? 'القطع المختارة' : 'Selected Pieces'}
                </h2>
              </div>
              <Link
                to="/collection/winter-27"
                className="text-[9.5px] font-display tracking-[0.2em] uppercase text-[#4A0E12] hover:opacity-65 underline underline-offset-4"
              >
                {lang === 'ar' ? 'عرض المجموعة الكاملة' : 'VIEW COLLECTION'}
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 sm:gap-x-5 gap-y-6">
              {studioPackshots.map((product) => (
                <ProductCard key={product.id} product={product} zaraMinimal preferStudio priorityImage />
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------------
            SLIDE 7: SIGNATURE CAIRO MODERNIST ARCH PORTAL — `THE CAIRO ATELIER`
            Unmistakably Mlameh: Obsidian & Brushed Brass split with sculpted Cairo Arch!
           ------------------------------------------------------------------- */}
        <section
          ref={(el) => {
            slideRefs.current[6] = el;
          }}
          data-slide-idx={6}
          className="relative w-full min-h-[100dvh] lg:h-[100dvh] snap-start snap-always overflow-hidden bg-[#191613] text-[#F7F4EE] flex items-center px-6 sm:px-12 lg:ps-20 lg:pe-[176px] pt-[74px] lg:pt-12 pb-12"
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
                  priority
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

        {/* -------------------------------------------------------------------
            SLIDE 8: SUNLIT LIMESTONE (#F7F4EE) — CAIRO EDITORIAL END-CAP
            Centered `THE NEW` + Bilingual Whisper + 1px House Oxblood Hairline
           ------------------------------------------------------------------- */}
        <section
          ref={(el) => {
            slideRefs.current[7] = el;
          }}
          data-slide-idx={7}
          className="relative w-full h-[100dvh] snap-start snap-always bg-[#F7F4EE] text-[#191613] flex flex-col justify-between items-center px-6 pt-[110px] sm:pt-[140px] pb-8 text-center"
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

            <div className="pt-2 flex items-center justify-center flex-wrap gap-x-6 gap-y-2 text-[9px] font-display tracking-[0.16em] uppercase text-[#9A938A]">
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
      </div>
    </div>
  );
};
