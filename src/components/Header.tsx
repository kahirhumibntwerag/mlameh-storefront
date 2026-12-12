import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, Search, ShoppingBag, X, MapPin, Globe, ArrowRight } from 'lucide-react';
import { MlamehLogo } from './MlamehLogo';
import { ModalPortal } from './ModalPortal';
import { useStore } from '../context/StoreContext';
import { ProgressiveImage } from './ProgressiveImage';

/**
 * Cairo Modernist Maison Floating Chrome:
 * - Signature Mlameh 3-bar `≡` menu trigger derived directly from the floating `E` in MLAMEH
 *   (middle bar 74% width — unmistakably Mlameh, not Zara's 2-line hamburger!)
 * - Minimalist `SEARCH` hairline + `BAG · 0` (with subtle oxblood indicator dot when populated), `ACCOUNT`, `CONCIERGE`
 * - Full-canvas Sunlit Limestone (#F7F4EE) editorial menu featuring architectural arched campaign preview!
 */
export const Header: React.FC = () => {
  const {
    lang,
    toggleLang,
    t,
    cartCount,
    savedIds,
    user,
    homeHeaderTheme,
    setIsSearchOpen,
    setIsBasketOpen,
    setIsSavedOpen,
    setIsAccountOpen,
    setIsConciergeOpen,
  } = useStore();

  const location = useLocation();
  const isHome = location.pathname === '/';
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [hoveredEditionIdx, setHoveredEditionIdx] = useState(0);

  useEffect(() => {
    setNavDrawerOpen(false);
  }, [location.pathname]);

  const editorialEditions = [
    {
      label: lang === 'ar' ? 'إصدارات جديدة' : 'New Editions',
      subAr: 'جديد الدار',
      to: '/collection/new-arrivals',
      preview: '/images/opt/lux-hero-winter.webp',
      caption: lang === 'ar' ? 'إصدار شتاء ’٢٧ — أتيليه القاهرة' : 'Winter ’27 — Cairo Atelier',
      accent: false,
    },
    {
      label: lang === 'ar' ? 'مجموعة شتاء ’٢٧' : 'Winter ’27 Collection',
      subAr: 'شتاء ’٢٧',
      to: '/collection/winter-27',
      preview: '/images/opt/lux-hero-velvet.webp',
      caption: lang === 'ar' ? 'دراسة في القطيفة والمعاطف المفصلة' : 'The Velvet & Tailoring Study',
      accent: false,
    },
    {
      label: lang === 'ar' ? 'المحتشم والتفصيل' : 'Modest & Tailoring',
      subAr: 'وسط البلد',
      to: '/collection/modest',
      preview: '/images/opt/mlameh-orig-velvet-set.webp',
      caption: lang === 'ar' ? 'المجموعة المحتشمة — وسط البلد' : 'Modest Tailoring — Downtown Cairo',
      accent: false,
    },
    {
      label: lang === 'ar' ? 'الفساتين والعبايات' : 'Dresses & Abayas',
      subAr: 'الفساتين',
      to: '/collection/dresses',
      preview: '/images/opt/mlameh-col-dresses.webp',
      caption: lang === 'ar' ? 'فساتين وعبايات شتاء ’٢٧' : 'Winter ’27 Dresses & Kimonos',
      accent: false,
    },
    {
      label: lang === 'ar' ? 'الأرشيف الخاص' : 'Private Archive',
      subAr: 'الأرشيف',
      to: '/collection/sale',
      preview: '/images/opt/mlameh-denim-trench.webp',
      caption: lang === 'ar' ? 'قطع موسمية مختارة بأسعار الأرشيف' : 'Selected Seasonal Archive Pieces',
      accent: true,
    },
    {
      label: lang === 'ar' ? 'أتيليه وبوتيكات مصر' : 'Atelier & 11 Boutiques',
      subAr: 'القاهرة',
      to: '/branches',
      preview: '/images/opt/lux-atelier-cairo.webp',
      caption: lang === 'ar' ? 'مدينتي · الدقي · الإسكندرية · الشرقية' : 'Madinaty · Dokki · Alexandria · Sharqia',
      accent: false,
    },
  ];

  const categoryLinks = [
    { label: lang === 'ar' ? 'جواكيت' : 'JACKETS', to: '/collection/jackets' },
    { label: lang === 'ar' ? 'معاطف وترنش' : 'TRENCH & COATS', to: '/collection/coats' },
    { label: lang === 'ar' ? 'بليزرات مفصلة' : 'TAILORED BLAZERS', to: '/collection/blazers' },
    { label: lang === 'ar' ? 'فساتين' : 'DRESSES', to: '/collection/dresses' },
    { label: lang === 'ar' ? 'بناطيل واسعة' : 'TAILORED TROUSERS', to: '/collection/pants' },
    { label: lang === 'ar' ? 'دينم وجينز' : 'DENIM ATELIER', to: '/collection/denims' },
    { label: lang === 'ar' ? 'قمصان' : 'SHIRTING', to: '/collection/shirts' },
    { label: lang === 'ar' ? 'بلوزات' : 'BLOUSES', to: '/collection/blouses' },
    { label: lang === 'ar' ? 'كارديجان وتريكو' : 'KNITWEAR', to: '/collection/cardigans' },
    { label: lang === 'ar' ? 'عبايات وكيمونو' : 'ABAYAS & KIMONOS', to: '/collection/abayas' },
    { label: lang === 'ar' ? 'تنانير' : 'SKIRTS', to: '/collection/skirts' },
    { label: lang === 'ar' ? 'فيستات' : 'WAISTCOATS', to: '/collection/vests' },
    { label: lang === 'ar' ? 'إصدار رمضان' : 'RAMADAN EDITION', to: '/collection/ramadan' },
    { label: lang === 'ar' ? 'أرشيف الصيف' : 'SUMMER ARCHIVE', to: '/collection/summer' },
  ];

  const activePreview = editorialEditions[hoveredEditionIdx] || editorialEditions[0];
  const isLightInk = isHome && homeHeaderTheme === 'light';

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 pointer-events-none select-none">
        {/* DESKTOP (lg+): Ownable Mlameh Floating Chrome (3-bar `≡` motif + BAG · N + Cairo restraint) */}
        <div
          className={`hidden lg:block transition-colors duration-500 ${
            isLightInk
              ? 'text-[#F7F4EE] drop-shadow-[0_1px_6px_rgba(25,22,19,0.38)]'
              : 'text-[#191613]'
          }`}
        >
          {/* Top-Left: Mlameh's Signature 3-Bar `≡` Menu Trigger (echoing the floating E of MLAMEH!) */}
          <div className="pointer-events-auto fixed top-[26px] start-[32px] flex flex-col items-start gap-4">
            <button
              type="button"
              onClick={() => setNavDrawerOpen(true)}
              className="group flex flex-col justify-center gap-[6px] w-[42px] h-[34px] cursor-pointer"
              aria-label="Open Maison menu"
              title="Menu"
            >
              <span className="block w-full h-[1.5px] bg-current transition-transform duration-300 group-hover:translate-x-0.5" />
              <span className="block w-[74%] h-[1.5px] bg-current transition-all duration-300 group-hover:w-full" />
              <span className="block w-full h-[1.5px] bg-current transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>

            {!isHome && (
              <Link
                to="/"
                onClick={() => setNavDrawerOpen(false)}
                className="flex flex-col items-start gap-1 hover:opacity-65 transition-opacity"
                aria-label="MLAMEH Home"
              >
                <MlamehLogo tone="dark" className="h-[13px] w-auto" />
                <span className="text-[7.5px] font-display font-light tracking-[0.4em] uppercase text-[#6C655C]">
                  CAIRO
                </span>
              </Link>
            )}
          </div>

          {/* Top-Right: Understated `SEARCH` Bottom-Hairline Trigger */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="pointer-events-auto fixed top-[26px] end-[32px] w-[132px] pb-1.5 border-b border-current/70 flex items-center justify-end text-[9.5px] font-display font-normal tracking-[0.22em] uppercase hover:opacity-65 transition-opacity cursor-pointer"
            aria-label={t.nav.searchPlaceholder}
          >
            <span>{t.nav.searchPlaceholder}</span>
          </button>

          {/* Right-Edge Stacked Pure-Text Atelier Utility: BAG · 0 / ACCOUNT / CONCIERGE */}
          <div className="pointer-events-auto fixed top-[146px] end-[32px] flex flex-col items-end text-[9.5px] font-display font-normal tracking-[0.2em] uppercase">
            <button
              type="button"
              onClick={() => setIsBasketOpen(true)}
              className="h-[32px] inline-flex items-center gap-2 hover:opacity-65 transition-opacity cursor-pointer"
              aria-label={`${t.nav.basket} (${cartCount})`}
            >
              <span>{t.nav.basket}</span>
              <span
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  cartCount > 0 ? 'bg-[#4A0E12]' : 'bg-current opacity-35'
                }`}
              />
              <span className="tabular-nums">{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAccountOpen(true)}
              className="h-[32px] inline-flex items-center hover:opacity-65 transition-opacity cursor-pointer"
            >
              {user.loggedIn ? user.name.split(' ')[0] : lang === 'ar' ? 'حسابي' : 'ACCOUNT'}
            </button>

            <button
              type="button"
              onClick={() => setIsConciergeOpen(true)}
              className="h-[32px] inline-flex items-center hover:opacity-65 transition-opacity cursor-pointer"
            >
              {lang === 'ar' ? 'كونسيرج' : 'CONCIERGE'}
            </button>
          </div>
        </div>

        {/* MOBILE (<lg): Sunlit Limestone 54px Top Strip + Signature 3-Bar `≡` Icon */}
        <div
          className={`lg:hidden pointer-events-auto h-[54px] px-4 bg-[#F7F4EE] text-[#191613] flex items-center justify-between ${
            isHome ? '' : 'border-b border-[#191613]/10'
          }`}
        >
          <button
            type="button"
            onClick={() => setNavDrawerOpen(true)}
            className="flex flex-col justify-center gap-[5px] w-11 px-2.5 -ms-2.5 h-11 cursor-pointer"
            aria-label="Open menu"
          >
            <span className="block w-full h-[1.3px] bg-[#191613]" />
            <span className="block w-[72%] h-[1.3px] bg-[#191613]" />
            <span className="block w-full h-[1.3px] bg-[#191613]" />
          </button>

          {!isHome && (
            <Link
              to="/"
              onClick={() => setNavDrawerOpen(false)}
              className="absolute left-1/2 -translate-x-1/2 flex items-center max-[360px]:left-[42%] min-h-11"
              aria-label="MLAMEH Home"
            >
              <MlamehLogo tone="dark" className="h-[14px] w-auto" />
            </Link>
          )}

          <div className="flex items-center -me-2">
            <button type="button" onClick={() => setIsSavedOpen(true)} className="grid size-10 place-items-center cursor-pointer" aria-label={t.nav.saved}>
              <Bookmark size={18} strokeWidth={1.35} fill={savedIds.length ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="grid size-10 place-items-center cursor-pointer"
              aria-label={t.nav.searchPlaceholder}
            >
              <Search className="w-[17px] h-[17px] stroke-[1.3]" />
            </button>
            <button
              type="button"
              onClick={() => setIsBasketOpen(true)}
              className="relative grid size-10 place-items-center cursor-pointer"
              aria-label={`${t.nav.basket} (${cartCount})`}
            >
              <ShoppingBag size={19} strokeWidth={1.35} />
              {cartCount > 0 && <span className="absolute top-0 end-0 min-w-4 rounded-full bg-[#4A0E12] text-white text-[10px] leading-4">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          CAIRO MODERNIST SUNLIT LIMESTONE FULL-CANVAS MENU OVERLAY (Portaled)
          Features brushed-brass index numerals, bilingual whispers, and arched preview!
         ===================================================================== */}
      <ModalPortal isOpen={navDrawerOpen} onClose={() => setNavDrawerOpen(false)}>
        <div
          className="fixed inset-0 z-50 flex touch-none"
          role="dialog"
          aria-modal="true"
          aria-label="Maison navigation"
        >
          <div
            className="fixed inset-0 bg-[#191613]/48 backdrop-blur-[3px] touch-none"
            onClick={() => setNavDrawerOpen(false)}
          />

          <aside className="relative z-10 w-[94%] sm:w-[680px] lg:w-[960px] bg-[#F7F4EE] text-[#191613] h-[100dvh] flex flex-col justify-between animate-slide-left border-e border-[#191613]/12 touch-auto overscroll-contain">
            {/* Top Bar with Original English MLAMEH + Cairo Bilingual Whisper */}
            <div className="min-h-[76px] px-6 sm:px-10 py-4 border-b border-[#191613]/10 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => setNavDrawerOpen(false)}
                  className="p-2 -ms-2 hover:bg-[#191613]/5 transition-colors cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-[20px] h-[20px] stroke-[1.2]" />
                </button>
                <Link to="/" onClick={() => setNavDrawerOpen(false)} className="flex items-baseline gap-3">
                  <MlamehLogo tone="dark" className="h-[20px] sm:h-[24px] w-auto" />
                  <span
                    dir="rtl"
                    className="hidden sm:inline text-[14px] text-[#B89B72]"
                    style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}
                  >
                    القاهرة
                  </span>
                </Link>
              </div>

              <button
                type="button"
                onClick={() => {
                  setNavDrawerOpen(false);
                  setIsSearchOpen(true);
                }}
                className="flex items-center gap-2 pb-1 border-b border-[#191613]/40 text-[9.5px] font-display font-medium tracking-[0.2em] uppercase text-[#6C655C] hover:text-[#191613] cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 stroke-[1.35]" />
                <span>{t.nav.searchPlaceholder}</span>
              </button>
            </div>

            {/* 3-Column Cairo Modernist Editorial Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 sm:px-10 py-8 grid grid-cols-1 sm:grid-cols-12 gap-8 items-start">
              {/* Col 1: Cairo Editions with Calligraphic Whispers */}
              <div className="sm:col-span-5 space-y-1">
                <p className="text-[9px] font-display font-medium tracking-[0.24em] uppercase text-[#B89B72] mb-5">
                  {lang === 'ar' ? 'إصدار شتاء ’٢٧ · القاهرة' : 'WINTER ’27 · CAIRO EDITION'}
                </p>
                <ul className="space-y-3.5">
                  {editorialEditions.map((item, idx) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onMouseEnter={() => setHoveredEditionIdx(idx)}
                        onClick={() => setNavDrawerOpen(false)}
                        className={`group flex items-baseline justify-between gap-3 py-0.5 transition-opacity ${
                          item.accent ? 'text-[#4A0E12]' : 'text-[#191613]'
                        }`}
                      >
                        <span className="font-serif-luxury text-[24px] sm:text-[26px] font-light leading-tight group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                          {item.label}
                        </span>
                        {lang === 'en' && (
                          <span
                            dir="rtl"
                            className="text-[12px] text-[#9A938A] opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}
                          >
                            {item.subAr}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="pt-7 mt-7 border-t border-[#191613]/10 space-y-3">
                  <Link
                    to="/branches"
                    onClick={() => setNavDrawerOpen(false)}
                    className="flex items-center gap-2 text-[10px] font-display font-medium tracking-[0.18em] uppercase text-[#191613] hover:text-[#4A0E12]"
                  >
                    <MapPin className="w-3.5 h-3.5 stroke-[1.35] text-[#4A0E12]" />
                    <span>{lang === 'ar' ? '١١ بوتيكاً في مصر' : '11 PRIVATE BOUTIQUES'}</span>
                  </Link>
                  <Link to="/try-ons" onClick={() => setNavDrawerOpen(false)} className="text-[11px] uppercase tracking-widest hover:underline">
                    {lang === 'ar' ? 'غرفة القياس' : 'My Fitting Room'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setNavDrawerOpen(false);
                      setIsSavedOpen(true);
                    }}
                    className="flex items-center gap-2 text-[10px] font-display font-medium tracking-[0.18em] uppercase text-[#191613] hover:text-[#4A0E12] cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5 stroke-[1.35]" />
                    <span>
                      {t.nav.saved} ({savedIds.length})
                    </span>
                  </button>
                  <button className="lg:hidden text-start text-[11px] uppercase tracking-widest" onClick={() => {setNavDrawerOpen(false); setIsConciergeOpen(true);}}>
                    {lang === 'ar' ? 'خدمة العملاء' : 'Concierge'}
                  </button>
                </div>
              </div>

              {/* Col 2: Ready-to-Wear Taxonomy */}
              <div className="sm:col-span-3 sm:border-s sm:border-[#191613]/10 sm:ps-6">
                <p className="text-[9px] font-display font-medium tracking-[0.24em] uppercase text-[#9A938A] mb-5">
                  {lang === 'ar' ? 'الأزياء الجاهزة' : 'READY TO WEAR'}
                </p>
                <ul className="space-y-2.5">
                  {categoryLinks.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={() => setNavDrawerOpen(false)}
                        className="block text-[10.5px] font-display font-normal tracking-[0.14em] uppercase text-[#6C655C] hover:text-[#4A0E12] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 3: Cairo Architectural Arch Framed Editorial Preview (Desktop) */}
              <div className="hidden lg:block lg:col-span-4">
                <Link
                  to={activePreview.to}
                  onClick={() => setNavDrawerOpen(false)}
                  className="group block"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-t-[170px] bg-[#EFECE4] border border-[#191613]/10">
                    <ProgressiveImage
                      src={activePreview.preview}
                      alt={activePreview.label}
                      priority
                      placeholderTone="light"
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div>
                      <p
                        dir="rtl"
                        className="text-[13px] text-[#9E825B]"
                        style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}
                      >
                        {activePreview.subAr}
                      </p>
                      <p className="font-serif-luxury text-[19px] font-light text-[#191613]">
                        {activePreview.caption}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 stroke-[1.3] text-[#4A0E12] rtl:rotate-180" />
                  </div>
                </Link>
              </div>
            </div>

            {/* Bottom Warm Travertine Utility Bar */}
            <div className="px-6 sm:px-10 py-4 border-t border-[#191613]/10 bg-[#EFECE4] flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-2 text-[9.5px] font-display font-medium tracking-[0.18em] uppercase text-[#191613] hover:opacity-65 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 stroke-[1.35]" />
                <span>{lang === 'en' ? 'EGYPT (EGP) · العربية' : 'EGYPT (EGP) · ENGLISH'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setNavDrawerOpen(false);
                  setIsAccountOpen(true);
                }}
                className="px-6 py-2.5 bg-[#191613] hover:bg-[#4A0E12] text-[#F7F4EE] text-[9.5px] font-display font-medium tracking-[0.2em] uppercase transition-colors cursor-pointer"
              >
                {user.loggedIn ? t.nav.account : t.nav.login}
              </button>
            </div>
          </aside>
        </div>
      </ModalPortal>
    </>
  );
};
