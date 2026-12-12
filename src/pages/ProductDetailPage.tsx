import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ScanLine, Bookmark,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Truck,
  ShieldCheck,
  Maximize2,
  Mail,
  MapPin,
  Calendar,
} from 'lucide-react';
import { MLAMEH_BRANCHES } from '../data/branches';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProgressiveImage } from '../components/ProgressiveImage';
import { ModalPortal } from '../components/ModalPortal';
import { BrandText } from '../components/MlamehLogo';
import { TryOnDrawer } from '../components/TryOnDrawer';
import { getTryOnGarment } from '../data/tryOnCatalog';
import type { Product, SizeOption } from '../types/store';

type DrawerTab = 'materials' | 'stores' | 'delivery' | 'measurements' | 'fitting' | null;

export const ProductDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { fullCatalogLoaded, catalogError, ensureFullCatalog, getProductBySlug, lang } = useStore();
  useEffect(() => { ensureFullCatalog(); }, [ensureFullCatalog]);
  if (catalogError) return <div className="py-40 text-center"><button onClick={ensureFullCatalog} className="underline">{lang === 'ar' ? 'إعادة المحاولة' : 'Could not load product. Retry'}</button></div>;
  if (!fullCatalogLoaded) return <div role="status" className="min-h-screen animate-pulse bg-[#efece4]"><span className="sr-only">{lang === 'ar' ? 'جار التحميل' : 'Loading product'}</span></div>;
  const product = getProductBySlug(slug);
  if (!product) return <div className="py-40 text-center"><Link className="underline" to="/collection/all">{lang === 'ar' ? 'القطعة غير متوفرة · تصفحي المجموعة' : 'Piece unavailable · Browse collection'}</Link></div>;
  return <ProductDetails key={product.id} product={product} />;
};

function ProductDetails({product}: {product: Product}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    getCompleteLookProducts,
    getRelatedProducts,
    lang,
    t,
    addToCart,
    toggleSaved,
    isSaved,
    setIsBasketOpen,
    formatPrice,
  } = useStore();

  const colorParam = searchParams.get('color');
  const colorIdx = Math.max(
    0,
    product.colors.findIndex(c => colorParam ? c.id === colorParam : product.sizes.some(s => !c.outOfStockSizes?.includes(s)))
  );

  const [selectedSize, setSelectedSize] = useState<SizeOption | null>(null);
  const [heroViewMode, setHeroViewMode] = useState<'editorial' | 'garment'>('editorial');
  const [sizeError, setSizeError] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<DrawerTab>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [mobileSlideIdx, setMobileSlideIdx] = useState(0);
  const [tryOnOpen, setTryOnOpen] = useState(false);

  const [fitBranchId, setFitBranchId] = useState(MLAMEH_BRANCHES[0].id);
  const boutique = MLAMEH_BRANCHES.find(b => b.id === fitBranchId) || MLAMEH_BRANCHES[0];
  const [detailPoint, setDetailPoint] = useState<string | null>(null);
  useEffect(() => setDetailPoint(null), [lightboxIdx]);

  const mobileSliderRef = useRef<HTMLDivElement>(null);
  const lightboxTouchX = useRef<number | null>(null);
  const interestedSectionRef = useRef<HTMLElement>(null);
  const tryOnTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileSizesRef = useRef<HTMLDivElement>(null);
  const desktopSizesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedSize(null);
    setHeroViewMode('editorial');
    setSizeError(false);
    setActiveDrawer(null);
    setTryOnOpen(false);
    setLightboxIdx(null);
    setMobileSlideIdx(0);
    mobileSliderRef.current?.scrollTo({ left: 0, behavior: 'auto' });
  }, [product]);

  const activeColor = product.colors[colorIdx] || product.colors[0];
  const saved = isSaved(product.id);
  const title = (lang === 'ar' && product.titleAr) ? product.titleAr : product.title;
  const desc = (lang === 'ar' && product.descriptionAr) ? product.descriptionAr : product.description;
  const isSoldOut = product.inStock === false || product.sizes.every(size => activeColor.outOfStockSizes?.includes(size));
  const hasStudioPackshot = Boolean(colorIdx === 0 && product.studioImage);
  const tryOnGarment = getTryOnGarment(product, activeColor.id);
  const mobileAdd = useRef<HTMLButtonElement>(null);
  const desktopAdd = useRef<HTMLButtonElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const update = () => {
      const button = mobileAdd.current?.offsetWidth ? mobileAdd.current : desktopAdd.current;
      setShowBar(!!button && button.getBoundingClientRect().bottom < (button === mobileAdd.current ? 54 : 0));
    };
    update();
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);

  const closeTryOn = useCallback(() => {
    setTryOnOpen(false);
    requestAnimationFrame(() => tryOnTriggerRef.current?.focus());
  }, []);

  const chooseTryOnSize = () => {
    setTryOnOpen(false);
    requestAnimationFrame(() => {
      const sizes = mobileSizesRef.current?.getClientRects().length ? mobileSizesRef.current : desktopSizesRef.current;
      const firstSize = sizes?.querySelector<HTMLButtonElement>('button:not(:disabled)');
      sizes?.scrollIntoView({block: 'center'});
      (firstSize || tryOnTriggerRef.current)?.focus({preventScroll:true});
    });
  };

  const tryOnTrigger = tryOnGarment && (
    <button
      type="button"
      aria-haspopup="dialog"
      className="inline-flex gap-2 min-h-11 cursor-pointer items-center text-xs font-medium text-[#4A0E12] underline underline-offset-4 hover:text-[#191613]"
      onClick={(event) => {
        tryOnTriggerRef.current = event.currentTarget;
        setTryOnOpen(true);
      }}
    >
      <ScanLine size={17} strokeWidth={1.4} /> {lang === 'ar' ? 'جرّبيها عليكِ' : 'Try it on'}
    </button>
  );

  const uniqueGallery = useMemo(() => {
    const imgs = [...(activeColor.images || [])];
    if (imgs.length === 0) imgs.push('/images/opt/mlameh-orig-velvet-jacket.webp');
    if (colorIdx === 0 && product.studioImage && !imgs.includes(product.studioImage)) {
      imgs.push(product.studioImage);
    }
    return imgs;
  }, [activeColor.images, colorIdx, product.studioImage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIdx === null) return;
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((prev) => ((prev ?? 0) + 1) % uniqueGallery.length);
      if (e.key === 'ArrowLeft')
        setLightboxIdx((prev) => ((prev ?? 0) - 1 + uniqueGallery.length) % uniqueGallery.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, uniqueGallery.length]);

  const handleSelectColor = (idx: number) => {
    setSelectedSize(null);
    setSizeError(false);
    setHeroViewMode('editorial');
    setMobileSlideIdx(0);
    mobileSliderRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
    setSearchParams({ color: product.colors[idx].id }, { replace: true });
  };

  const goToMobileSlide = (idx: number) => {
    const wrapped = (idx + uniqueGallery.length) % uniqueGallery.length;
    setMobileSlideIdx(wrapped);
    if (mobileSliderRef.current) {
      mobileSliderRef.current.scrollTo({
        left: wrapped * mobileSliderRef.current.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleMobileScroll = () => {
    const el = mobileSliderRef.current;
    if (!el || el.clientWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setMobileSlideIdx(Math.min(Math.max(0, idx), uniqueGallery.length - 1));
  };

  const commitAddToBag = (size: SizeOption) => {
    if (addedFeedback) return;
    addToCart(product.id, activeColor.id, size, 1);
    setSelectedSize(size);
    setSizeError(false);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      setIsBasketOpen(true);
    }, 450);
  };

  const handleAdd = () => {
    if (isSoldOut) return;
    if (!selectedSize || activeColor.outOfStockSizes?.includes(selectedSize)) {
      setSizeError(true);
      chooseTryOnSize();
      return;
    }
    commitAddToBag(selectedSize);
  };


  const completeLookProducts = getCompleteLookProducts(product);
  const relatedProducts = useMemo(() => {
    const base = getRelatedProducts(product, 18);
    return [
      ...base.filter((p) => p.studioImage),
      ...base.filter((p) => !p.studioImage),
    ].slice(0, 12);
  }, [getRelatedProducts, product]);

  const lookThumbnails = useMemo(() => {
    const pool = [...completeLookProducts, ...relatedProducts];
    const seen = new Set<string>([product.id]);
    const picks: typeof pool = [];
    for (const item of pool) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        picks.push(item);
      }
      if (picks.length >= 4) break;
    }
    return picks;
  }, [completeLookProducts, relatedProducts, product.id]);

  const isModestFull =
    product.styles.includes('modest') ||
    ['coats', 'dresses', 'abayas', 'kimonos', 'pants'].includes(product.category);
  const coverageText = lang === 'ar'
    ? isModestFull ? 'تغطية محتشمة كاملة' : 'قصة محتشمة أنيقة'
    : isModestFull ? 'Modest · Full Coverage' : 'Tailored Modest Cut';
  const drapeText = (lang === 'ar' && product.fitAr) ? product.fitAr : product.fit || 'Relaxed Architectural';
  const fabricShort = ((lang === 'ar' && product.materialAr) ? product.materialAr : product.material).split(',')[0];

  const heroPhoto =
    heroViewMode === 'garment' && hasStudioPackshot && product.studioImage
      ? product.studioImage
      : uniqueGallery[0];
  const isHeroPackshot = Boolean(product.studioImage && heroPhoto === product.studioImage);
  const row2Photo = uniqueGallery[1] || null;
  const pairedPhotos = uniqueGallery.slice(2);

  const purchasePanel = (sizesRef: React.RefObject<HTMLDivElement | null>, addRef: React.RefObject<HTMLButtonElement | null>) => (
    <div className="space-y-4">
        {/* Sizes */}
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            {lang === 'ar' ? 'اختاري المقاس' : 'Select size'}
            <button type="button" className="underline underline-offset-4 cursor-pointer min-h-9" onClick={() => setActiveDrawer('measurements')}>{lang === 'ar' ? 'دليل المقاسات' : 'Size guide'}</button>
          </div>
          <div ref={sizesRef} className="flex items-center flex-wrap gap-1.5">
            {product.sizes.map((size) => {
              const oos = isSoldOut || activeColor.outOfStockSizes?.includes(size);
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={oos} aria-pressed={active}
                  onClick={() => {
                    setSelectedSize(size);
                    setSizeError(false);
                  }}
                  className={`min-w-11 min-h-11 px-3 text-xs font-display border uppercase inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                    oos
                      ? 'border-[#191613]/10 text-[#191613]/25 line-through cursor-not-allowed'
                      : active
                      ? 'bg-[#191613] text-[#F7F4EE] border-[#191613]'
                      : 'bg-[#FFFFFF] text-[#191613] border-[#191613]/18 hover:border-[#4A0E12]'
                  }`}
                >
                  <span>{size}</span>
                  {oos && <Mail className="w-2.5 h-2.5 opacity-55" />}
                </button>
              );
            })}
          </div>
          {sizeError && (
            <p className="text-[10px] font-display tracking-[0.12em] text-[#4A0E12] uppercase mt-2">
              {t.pdp.selectSizeFirst}
            </p>
          )}
        </div>

        {/* Primary ADD TO BAG + Secondary RESERVE BOUTIQUE FITTING */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={isSoldOut}
            ref={addRef} onClick={handleAdd}
            className={`w-full h-[44px] border text-[10px] font-display font-medium tracking-[0.22em] uppercase inline-flex items-center justify-center gap-2 transition-colors ${
              isSoldOut
                ? 'border-[#191613]/20 text-[#9A938A] cursor-not-allowed'
                : addedFeedback
                ? 'border-[#4A0E12] bg-[#4A0E12] text-[#F7F4EE]'
                : 'border-[#191613] bg-[#191613] hover:bg-[#4A0E12] hover:border-[#4A0E12] text-[#F7F4EE] cursor-pointer'
            }`}
          >
            {addedFeedback && <Check className="w-3.5 h-3.5 stroke-[1.4]" />}
            <span>{isSoldOut ? 'SOLD OUT' : addedFeedback ? t.pdp.addedToBasket : t.pdp.addToBasket}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDrawer('fitting')}
            className="w-full min-h-11 underline underline-offset-4 bg-transparent hover:border-[#4A0E12] text-[#4A0E12] text-[11px] font-display font-medium tracking-[0.18em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 stroke-[1.35]" />
            <span>{lang === 'ar' ? 'احجزي قياساً خاصاً في البوتيك (١١ فرعاً)' : 'Reserve a boutique fitting'}</span>
          </button>
        </div>
      <p className="text-sm text-[#54483d]">{fabricShort} · {drapeText}</p>
    </div>
  );

  const suggestions = lookThumbnails.length > 0 && (
    <section className="mt-6 min-w-0">
      <h2 className="text-xs tracking-widest uppercase mb-3">{lang === 'ar' ? 'أكملي الإطلالة' : 'Complete your look'}</h2>
      <div className="flex gap-2 overflow-x-auto snap-x no-scrollbar">
        {lookThumbnails.map(item => (
          <Link className="snap-start shrink-0 w-[44%] text-xs" key={item.id} to={`/product/${item.slug}`}>
            <img className="aspect-[3/4] w-full object-cover object-top mb-2" loading="lazy" src={item.colors[0].images[0]} alt="" />
            {lang === 'ar' && item.titleAr || item.title}
            <span className="block mt-1 text-[#675f58]">{formatPrice(item.price)}</span>
          </Link>
        ))}
      </div>
    </section>
  );

  return (
    <div className="bg-[#F7F4EE] min-h-screen pb-20 text-[#191613]">
      {showBar && !isSoldOut && (
        <div className="fixed inset-x-0 bottom-0 z-30 bg-[#F7F4EE] border-t border-black/10 p-3 flex justify-center">
          <button type="button" className="h-12 w-full max-w-md cursor-pointer bg-[#191613] text-white text-xs uppercase tracking-widest" onClick={selectedSize ? handleAdd : chooseTryOnSize}>
            {selectedSize ? t.pdp.addToBasket + ' · ' + selectedSize : lang === 'ar' ? 'اختاري المقاس' : 'Select size'} · {formatPrice(product.price)}
          </button>
        </div>
      )}
      {/* =====================================================================
          1A. MOBILE & TABLET (<lg): LIMESTONE-FRAMED SWIPEABLE SLIDER
         ===================================================================== */}
      <section className="lg:hidden relative w-full bg-[#F7F4EE] px-2 pt-2">
        <div
          ref={mobileSliderRef}
          onScroll={handleMobileScroll}
          dir="ltr"
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth overscroll-x-contain"
          style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-x pan-y' }}
          role="region"
          aria-label="Swipeable product images"
        >
          {uniqueGallery.map((img, idx) => {
            const isPackshot = Boolean(product.studioImage && img === product.studioImage);
            return (
              <div
                key={`mob-${img}-${idx}`}
                className={`relative snap-center shrink-0 w-full aspect-[2/3] max-h-[72svh] overflow-hidden ${
                  isPackshot ? 'bg-[#FFFFFF]' : 'bg-[#EFECE4]'
                }`}
              >
                <ProgressiveImage
                  src={img}
                  alt={`${title} — photo ${idx + 1}`}
                  priority={idx < 3}
                  targetWidth={720}
                  sizes="100vw"
                  placeholderTone={isPackshot ? 'white' : 'light'}
                  className={`w-full h-full ${
                    isPackshot ? 'object-contain p-6' : 'object-cover object-top'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {uniqueGallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToMobileSlide(mobileSlideIdx - 1)}
              className="absolute start-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-[#F7F4EE]/90 backdrop-blur-sm flex items-center justify-center text-[#191613] cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-4 h-4 stroke-[1.3]" />
            </button>
            <button
              type="button"
              onClick={() => goToMobileSlide(mobileSlideIdx + 1)}
              className="absolute end-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-[#F7F4EE]/90 backdrop-blur-sm flex items-center justify-center text-[#191613] cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="w-4 h-4 stroke-[1.3]" />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setLightboxIdx(mobileSlideIdx)}
          className="absolute bottom-3.5 end-4 z-10 w-8 h-8 bg-[#F7F4EE]/90 backdrop-blur-sm flex items-center justify-center text-[#191613] cursor-pointer"
          aria-label="Zoom product image"
        >
          <Maximize2 className="w-3.5 h-3.5 stroke-[1.3]" />
        </button>

        <div className="absolute start-4 bottom-3 z-10 flex items-center bg-[#F7F4EE]/95 px-3 gap-3 text-xs tabular-nums">
          <span className="py-2">{mobileSlideIdx+1} / {uniqueGallery.length}</span>
          {tryOnTrigger}
        </div>
      </section>

      {/* MOBILE / TABLET PURCHASE PANEL (<lg — Cairo Modernist + Modesty Profile + Boutique Fitting) */}
      <section className="lg:hidden px-5 pt-6 pb-8 bg-[#F7F4EE] space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-serif-luxury text-[25px] font-light leading-[1.15] text-[#191613]">
              {title}
            </h1>
            <div className="mt-1.5 flex items-baseline gap-2.5">
              <span className={`text-[13px] font-display ${product.originalPrice ? 'text-[#4A0E12]' : 'text-[#191613]'}`}>
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-[11px] font-display text-[#9A938A] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleSaved(product.id)}
            className="p-1 text-[#191613] hover:text-[#4A0E12] cursor-pointer shrink-0"
            aria-label="Save to edit"
          >
            <Bookmark className={`w-[17px] h-[17px] stroke-[1.3] ${saved ? 'fill-[#4A0E12] text-[#4A0E12]' : ''}`} />
          </button>
        </div>

        {/* House Oxblood 1px Rule */}
        <div className="w-full h-[1px] bg-[#4A0E12]/55" />

        {/* Shade Label + Touch Swatches */}
        <div>
          <p className="text-[10px] font-display tracking-[0.14em] uppercase text-[#6C655C]">
            <span className="text-[#191613]">
              {(lang === 'ar' && activeColor.nameAr) ? activeColor.nameAr : activeColor.name}
            </span>{' '}
            · {product.code}/{activeColor.id.toUpperCase()}
          </p>
          <div className="mt-3 flex items-center flex-wrap gap-2">
            {product.colors.map((c, idx) => {
              const active = idx === colorIdx;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectColor(idx)}
                  title={(lang === 'ar' && c.nameAr) ? c.nameAr : c.name}
                  aria-label={(lang === 'ar' && c.nameAr) ? c.nameAr : c.name}
                  className={`w-[28px] h-[28px] p-[2px] border transition-all cursor-pointer ${
                    active ? 'border-[#4A0E12]' : 'border-transparent hover:border-[#191613]/30'
                  }`}
                >
                  <span className="block w-full h-full border border-[#191613]/15" style={{ backgroundColor: c.hex }} />
                </button>
              );
            })}
          </div>
        </div>

        {purchasePanel(mobileSizesRef, mobileAdd)}

        <div className="space-y-2 text-[12px] text-[#6C655C] leading-[1.7]">
          <p className="text-[#191613]">
            {(lang === 'ar' && product.modelInfoAr) ? product.modelInfoAr : product.modelInfo}
          </p>
          <p>{desc}</p>
        </div>

        {suggestions}

        <div className="pt-3 space-y-2">
          {[
            { key: 'measurements' as const, label: lang === 'ar' ? 'قياسات القطعة' : 'PRODUCT MEASUREMENTS' },
            { key: 'materials' as const, label: lang === 'ar' ? 'الخامات والعناية' : 'COMPOSITION & CARE' },
            { key: 'stores' as const, label: lang === 'ar' ? 'التوفر في البوتيكات' : 'CHECK IN-STORE AVAILABILITY' },
            { key: 'delivery' as const, label: lang === 'ar' ? 'الشحن والاستبدال والاسترجاع' : 'SHIPPING, EXCHANGES AND RETURNS' },
          ].map((row) => (
            <button
              key={row.key}
              type="button"
              onClick={() => setActiveDrawer(row.key)}
              className="block w-full text-start py-1 text-[10px] font-display font-normal tracking-[0.16em] uppercase text-[#191613] hover:text-[#4A0E12] cursor-pointer"
            >
              {row.label}
            </button>
          ))}
        </div>
      </section>

      {/* =====================================================================
          1B. DESKTOP (lg+): CAIRO MODERNIST MAISON MULTI-ROW EDITORIAL PDP
              ROW 1 (y=32px): Large 2:3 editorial portrait (with instant Editorial/Garment toggle!)
              beside frameless `356px` couture info column featuring Cormorant Garamond title,
              House Oxblood 1px rule, Silhouette & Modesty Profile, ADD + Reserve Boutique Fitting!
         ===================================================================== */}
      <div className="hidden lg:block w-full">
        <section className="max-w-[1440px] mx-auto pt-[32px] ps-[124px] xl:ps-[186px] pe-[168px]">
          <div className="flex items-start gap-[58px] xl:gap-[84px]">
            {/* Hero Image #0 — Exact 2:3 Portrait + Instant Editorial / Garment Toggle */}
            {heroPhoto && (
              <div className="w-[53%] max-w-[600px] shrink-0 relative">
                <button
                  type="button"
                  onClick={() => setLightboxIdx(isHeroPackshot ? uniqueGallery.indexOf(heroPhoto) : 0)}
                  className={`group relative block w-full aspect-[2/3] overflow-hidden cursor-zoom-in transition-colors ${
                    isHeroPackshot ? 'bg-[#FFFFFF] ring-1 ring-[#191613]/[0.07]' : 'bg-[#EFECE4]'
                  }`}
                >
                  <ProgressiveImage
                    src={heroPhoto}
                    alt={`${title} — primary view`}
                    priority
                    targetWidth={960}
                    sizes="600px"
                    placeholderTone={isHeroPackshot ? 'white' : 'light'}
                    className={`w-full h-full transition-transform duration-1000 group-hover:scale-[1.015] ${
                      isHeroPackshot ? 'object-contain p-10' : 'object-cover object-top'
                    }`}
                  />
                </button>

                {/* Signature Mlameh Instant Editorial / Garment View Toggle (when studio packshot exists) */}
                {hasStudioPackshot && (
                  <div className="absolute bottom-4 start-4 z-10 inline-flex bg-[#F7F4EE]/92 backdrop-blur-md border border-[#191613]/12 p-[2px] text-[8.5px] font-display tracking-[0.2em] uppercase">
                    <button
                      type="button"
                      onClick={() => setHeroViewMode('editorial')}
                      className={`px-3 py-1.5 transition-colors cursor-pointer ${
                        heroViewMode === 'editorial'
                          ? 'bg-[#191613] text-[#F7F4EE]'
                          : 'text-[#6C655C] hover:text-[#191613]'
                      }`}
                    >
                      {lang === 'ar' ? 'إطلالة' : 'ON MODEL'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroViewMode('garment')}
                      className={`px-3 py-1.5 transition-colors cursor-pointer ${
                        heroViewMode === 'garment'
                          ? 'bg-[#4A0E12] text-[#F7F4EE]'
                          : 'text-[#6C655C] hover:text-[#191613]'
                      }`}
                    >
                      {lang === 'ar' ? 'القطعة فقط' : 'GARMENT ONLY'}
                    </button>
                  </div>
                )}
                <div className="absolute top-4 end-4 bg-[#F7F4EE]/95 px-3">{tryOnTrigger}</div>
              </div>
            )}

            {/* Right Frameless Cairo Couture Info Column (`w=356px`, starts at y~128px, non-sticky) */}
            <div className="w-[356px] min-w-0 pt-[64px]">
              {/* Top Eyebrow: Brushed-Brass Atelier Note + VIEW LOOK */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-[9px] font-display tracking-[0.22em] uppercase text-[#B89B72] flex items-center gap-2">
                  <span>WINTER ’27 · CAIRO</span>
                  <span dir="rtl" className="text-[12px] tracking-normal" style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}>
                    القاهرة
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => interestedSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="text-[9px] font-display font-normal tracking-[0.18em] uppercase text-[#191613] border-b border-[#191613]/50 pb-[1px] hover:text-[#4A0E12] hover:border-[#4A0E12] transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? 'شاهدي الإطلالة' : 'VIEW LOOK'}
                </button>
              </div>

              {/* Couture Cormorant Garamond Light Title + Flush-Right Bookmark */}
              <div className="flex items-start justify-between gap-3">
                <h1 className="font-serif-luxury text-[28px] font-light leading-[1.14] text-[#191613]">
                  {title}
                </h1>
                <button
                  type="button"
                  onClick={() => toggleSaved(product.id)}
                  className="pt-1.5 text-[#191613] hover:text-[#4A0E12] transition-colors cursor-pointer shrink-0"
                  aria-label="Save piece"
                >
                  <Bookmark className={`w-[16px] h-[16px] stroke-[1.25] ${saved ? 'fill-[#4A0E12] text-[#4A0E12]' : ''}`} />
                </button>
              </div>

              {/* Tabular Price */}
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <span className={`text-[13.5px] font-display font-normal tracking-[0.06em] ${product.originalPrice ? 'text-[#4A0E12]' : 'text-[#191613]'}`}>
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-[11px] font-display text-[#9A938A] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>

              {/* Signature 1px House Oxblood Hairline Rule */}
              <hr className="my-5 border-0 border-t border-[#4A0E12]/65" />

              {/* Shade + Ref + Crisp Swatches */}
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] font-display font-normal tracking-[0.14em] uppercase text-[#6C655C]">
                  <span className="text-[#191613]">
                    {(lang === 'ar' && activeColor.nameAr) ? activeColor.nameAr : activeColor.name}
                  </span>
                  <span className="mx-1.5 text-[#B89B72]">·</span>
                  <span>{product.code}/{activeColor.id.toUpperCase()}</span>
                </p>

                <div className={tryOnGarment ? 'flex flex-wrap items-center justify-end gap-x-2 gap-y-1.5' : 'flex items-center gap-1.5'}>
                  {product.colors.map((c, idx) => {
                    const active = idx === colorIdx;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleSelectColor(idx)}
                        title={(lang === 'ar' && c.nameAr) ? c.nameAr : c.name}
                        aria-label={(lang === 'ar' && c.nameAr) ? c.nameAr : c.name}
                        className={`w-[22px] h-[22px] p-[2px] border transition-colors cursor-pointer ${
                          active ? 'border-[#4A0E12]' : 'border-transparent hover:border-[#191613]/35'
                        }`}
                      >
                        <span className="block w-full h-full border border-[#191613]/15" style={{ backgroundColor: c.hex }} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">{purchasePanel(desktopSizesRef, desktopAdd)}</div>

              {/* Model Height + Editorial Description */}
              <div className="mt-5 space-y-2 text-[12px] text-[#6C655C] leading-[1.68]">
                <p className="text-[#191613] text-[11px]">
                  {(lang === 'ar' && product.modelInfoAr) ? product.modelInfoAr : product.modelInfo}
                </p>
                <p>{desc}</p>
              </div>

              {suggestions}

              {/* 4 Bare Stacked Uppercase Atelier Links */}
              <div className="mt-7 pt-5 border-t border-[#191613]/10">
                {[
                  { key: 'measurements' as const, label: lang === 'ar' ? 'قياسات القطعة' : 'PRODUCT MEASUREMENTS' },
                  { key: 'materials' as const, label: lang === 'ar' ? 'الخامات والعناية' : 'COMPOSITION & CARE' },
                  { key: 'stores' as const, label: lang === 'ar' ? 'التوفر في البوتيكات (١١ موقعاً)' : 'CHECK IN-STORE AVAILABILITY' },
                  { key: 'delivery' as const, label: lang === 'ar' ? 'الشحن والاستبدال والاسترجاع' : 'SHIPPING, EXCHANGES AND RETURNS' },
                ].map((row) => (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => setActiveDrawer(row.key)}
                    className="h-[26px] flex items-center text-[9.5px] font-display font-normal tracking-[0.16em] uppercase text-[#191613] hover:text-[#4A0E12] transition-colors cursor-pointer"
                  >
                    {row.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ROW 2 — ASYMMETRIC FLOATING COMPOSITION & CAIRO ATELIER PROVENANCE (LEFT) + IMAGE #1 (RIGHT) */}
        <section className="max-w-[1440px] mx-auto mt-[108px] ps-[124px] xl:ps-[194px] pe-[168px]">
          <div className="grid grid-cols-2 gap-[56px] items-center">
            <div className="max-w-[370px] space-y-6 text-[11px] font-display leading-[1.75]">
              <div className="flex items-center gap-3">
                <span className="text-[9px] tracking-[0.24em] uppercase text-[#B89B72]">ATELIER DOSSIER</span>
                <span dir="rtl" className="text-[13px] text-[#4A0E12]" style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}>
                  الحرفية
                </span>
              </div>

              <div>
                <p className="text-[9px] tracking-[0.22em] uppercase text-[#9A938A] mb-1.5">
                  {lang === 'ar' ? 'الخامة الأساسية' : 'OUTER SHELL'}
                </p>
                <p className="text-[#191613] uppercase tracking-[0.06em]">
                  {(lang === 'ar' && product.materialAr) ? product.materialAr : product.material}
                </p>
              </div>

              <div>
                <p className="text-[9px] tracking-[0.22em] uppercase text-[#9A938A] mb-1.5">
                  {lang === 'ar' ? 'القصة والطول' : 'SILHOUETTE & MODESTY'}
                </p>
                <p className="text-[#6C655C]">
                  {coverageText} · {drapeText} · {(lang === 'ar' && product.lengthAr) ? product.lengthAr : product.length}
                </p>
              </div>

              <div>
                <p className="text-[9px] tracking-[0.22em] uppercase text-[#9A938A] mb-1.5">
                  {lang === 'ar' ? 'الأتيليه والحرفية' : 'CAIRO PROVENANCE'}
                </p>
                <p className="text-[#6C655C]">
                  <BrandText
                    text="Tailored in Cairo by Maison Mlameh · Complimentary private fitting & pickup across 11 Egypt boutiques."
                    tone="muted"
                  />
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveDrawer('materials')}
                className="text-[9.5px] tracking-[0.2em] uppercase text-[#4A0E12] underline underline-offset-4 hover:opacity-65 cursor-pointer"
              >
                {lang === 'ar' ? 'تعليمات العناية الكاملة' : 'VIEW FULL CARE GUIDE'}
              </button>
            </div>

            {row2Photo && (
              <button
                type="button"
                onClick={() => setLightboxIdx(1)}
                className={`group relative block w-full aspect-[2/3] overflow-hidden cursor-zoom-in ${
                  product.studioImage && row2Photo === product.studioImage
                    ? 'bg-[#FFFFFF] ring-1 ring-[#191613]/[0.07]'
                    : 'bg-[#EFECE4]'
                }`}
              >
                <ProgressiveImage
                  src={row2Photo}
                  alt={`${title} — view 2`}
                  targetWidth={800}
                  sizes="490px"
                  placeholderTone={product.studioImage && row2Photo === product.studioImage ? 'white' : 'light'}
                  className={`w-full h-full ${
                    product.studioImage && row2Photo === product.studioImage
                      ? 'object-contain p-10'
                      : 'object-cover object-top'
                  } group-hover:scale-[1.015] transition-transform duration-1000`}
                />
              </button>
            )}
          </div>
        </section>

        {/* ROWS 3+ — SYMMETRIC 2-COLUMN EDITORIAL PAIRS (`56px` LIMESTONE GUTTERS) */}
        {pairedPhotos.length > 0 && (
          <section className="max-w-[1440px] mx-auto mt-[56px] ps-[124px] xl:ps-[194px] pe-[168px]">
            <div className="grid grid-cols-2 gap-[56px]">
              {pairedPhotos.map((img, i) => {
                const galleryIdx = i + 2;
                const isPackshot = Boolean(product.studioImage && img === product.studioImage);
                return (
                  <button
                    key={`pair-${img}-${i}`}
                    type="button"
                    onClick={() => setLightboxIdx(galleryIdx)}
                    className={`group relative block w-full aspect-[2/3] overflow-hidden cursor-zoom-in ${
                      isPackshot ? 'bg-[#FFFFFF] ring-1 ring-[#191613]/[0.07]' : 'bg-[#EFECE4]'
                    }`}
                  >
                    <ProgressiveImage
                      src={img}
                      alt={`${title} — view ${galleryIdx + 1}`}
                      targetWidth={760}
                      sizes="490px"
                      placeholderTone={isPackshot ? 'white' : 'light'}
                      className={`w-full h-full ${
                        isPackshot ? 'object-contain p-10' : 'object-cover object-top'
                      } group-hover:scale-[1.015] transition-transform duration-1000`}
                    />
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* =====================================================================
          2. 6-COLUMN "YOU MAY BE INTERESTED IN" MUSEUM FLAT-LAY GRID ON LIMESTONE
         ===================================================================== */}
      <section
        ref={interestedSectionRef}
        className="w-full bg-[#F7F4EE] mt-24 pt-14 pb-10 border-t border-[#191613]/10"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:ps-12 lg:pe-[168px]">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-[8.5px] font-display tracking-[0.24em] uppercase text-[#B89B72] mb-1">
                WINTER ’27 SELECTION
              </p>
              <h2 className="font-serif-luxury text-[28px] font-light leading-none text-[#191613]">
                {lang === 'ar' ? 'قد يعجبكِ أيضاً' : 'You May Be Interested In'}
              </h2>
            </div>
            <Link
              to={`/collection/${product.category}`}
              className="text-[9.5px] font-display font-normal tracking-[0.18em] uppercase text-[#4A0E12] hover:opacity-65 underline underline-offset-4"
            >
              {lang === 'ar' ? 'عرض الكل' : 'VIEW ALL'}
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-5 lg:gap-x-8 gap-y-14">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} zaraMinimal preferStudio />
            ))}
          </div>
        </div>
      </section>

      {tryOnGarment && tryOnOpen && (
        <TryOnDrawer
          key={`${product.id}:${activeColor.id}`}
          productId={product.id}
          productSlug={product.slug}
          colorId={activeColor.id}
          title={product.title}
          titleAr={product.titleAr}
          color={activeColor.name}
          colorAr={activeColor.nameAr}
          exampleImage={tryOnGarment.preview}
          referenceColorMatched={tryOnGarment.colorMatched}
          language={lang}
          onClose={closeTryOn}
          onChooseSize={chooseTryOnSize}
        />
      )}

      {/* RIGHT-SIDE SLIDE-OVER INFO & PRIVATE BOUTIQUE FITTING DRAWER (Portaled + Limestone) */}
      <ModalPortal isOpen={Boolean(activeDrawer)} onClose={() => setActiveDrawer(null)}>
        {activeDrawer && (
          <div
            className="fixed inset-0 z-50 flex justify-end touch-none"
            role="dialog"
            aria-modal="true"
            aria-label="Product details"
          >
            <div
              className="fixed inset-0 bg-[#191613]/45 backdrop-blur-[2px] touch-none"
              onClick={() => setActiveDrawer(null)}
            />
            <aside className="relative z-10 w-full max-w-[440px] bg-[#F7F4EE] text-[#191613] h-[100dvh] border-s border-[#191613]/12 flex flex-col animate-slide-right touch-auto overscroll-contain">
              <div className="h-[58px] px-6 border-b border-[#191613]/12 flex items-center justify-between">
                <h3 className="text-[10px] font-display font-medium tracking-[0.2em] uppercase text-[#191613]">
                  {activeDrawer === 'fitting'
                    ? lang === 'ar'
                      ? 'حجز قياس خاص في البوتيك'
                      : 'PRIVATE BOUTIQUE FITTING'
                    : activeDrawer === 'materials'
                    ? t.pdp.materialsCare
                    : activeDrawer === 'stores'
                    ? t.pdp.inStoreAvailability
                    : activeDrawer === 'measurements'
                    ? t.pdp.seeMeasurements
                    : t.pdp.deliveriesReturns}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveDrawer(null)}
                  className="p-1.5 hover:bg-[#191613]/5 cursor-pointer"
                  aria-label="Close drawer"
                >
                  <X className="w-4 h-4 stroke-[1.3]" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 text-[12px]">
                {/* PRIVATE BOUTIQUE FITTING RESERVATION FORM */}
                {activeDrawer === 'fitting' && (
                  <div className="space-y-5">
                    <div className="flex gap-3.5 pb-4 border-b border-[#191613]/10">
                      <div className="w-[62px] aspect-[2/3] bg-[#FFFFFF] ring-1 ring-[#191613]/10 overflow-hidden shrink-0">
                        <img
                          src={product.studioImage || activeColor.images[0]}
                          alt={title}
                          className={`w-full h-full ${product.studioImage ? 'object-contain p-1' : 'object-cover object-top'}`}
                        />
                      </div>
                      <div>
                        <p className="text-[9px] font-display tracking-[0.2em] uppercase text-[#B89B72]">
                          COMPLIMENTARY STYLING · CAIRO
                        </p>
                        <p className="font-serif-luxury text-[20px] font-light leading-snug mt-0.5">{title}</p>
                        <p className="text-[11px] text-[#6C655C] mt-0.5">
                          {activeColor.name} · {formatPrice(product.price)}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm">{lang === 'ar' ? 'اتصلي بالفرع لتأكيد توفر القطعة وموعد القياس.' : 'Call the boutique to confirm availability and arrange your fitting.'}</p>
                    <label className="block text-xs">
                      {lang === 'ar' ? 'اختاري الفرع' : 'Choose a boutique'}
                      <select value={fitBranchId} onChange={event => setFitBranchId(event.target.value)} className="block mt-2 w-full border border-black/25 p-3 text-sm">
                        {MLAMEH_BRANCHES.map(b => <option key={b.id} value={b.id}>{lang === 'ar' ? b.nameAr : b.name}</option>)}
                      </select>
                    </label>
                    <p className="text-sm">{lang === 'ar' ? boutique.addressAr : boutique.address}</p>
                    <p className="text-sm">{lang === 'ar' ? boutique.hoursAr : boutique.hours}</p>
                    <p className="text-xs">{product.code} · {activeColor.name} {selectedSize && ' · ' + selectedSize}</p>
                    <a href={`tel:${boutique.phone}`} className="block py-4 text-center bg-[#4A0E12] text-white text-sm">
                      {lang === 'ar' ? 'اتصلي بالفرع' : 'Call boutique'} · <bdi>{boutique.phone}</bdi>
                    </a>
                  </div>
                )}

                {activeDrawer === 'materials' && (
                  <>
                    <div className="space-y-1.5">
                      <p className="text-[9.5px] font-display tracking-[0.2em] uppercase text-[#B89B72]">
                        COMPOSITION
                      </p>
                      <p className="text-[#191613]">
                        {(lang === 'ar' && product.materialAr) ? product.materialAr : product.material}
                      </p>
                      <p className="text-[#6C655C]">
                        Length: {(lang === 'ar' && product.lengthAr) ? product.lengthAr : product.length} · Fit:{' '}
                        {(lang === 'ar' && product.fitAr) ? product.fitAr : product.fit}
                      </p>
                    </div>
                    <div className="space-y-2 border-t border-[#191613]/10 pt-5">
                      <p className="text-[9.5px] font-display tracking-[0.2em] uppercase text-[#B89B72]">
                        GARMENT CARE
                      </p>
                      <ul className="space-y-1.5 list-disc ps-4 text-[#6C655C]">
                        {(product.careInstructions || []).map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5 border-t border-[#191613]/10 pt-5">
                      <p className="text-[9.5px] font-display tracking-[0.2em] uppercase text-[#B89B72]">
                        PROVENANCE
                      </p>
                      <p className="text-[#6C655C] leading-relaxed">
                        <BrandText
                          text="Designed and tailored in Cairo by Maison Mlameh across our atelier and eleven private Egypt boutiques."
                          tone="muted"
                        />
                      </p>
                    </div>
                  </>
                )}

                {activeDrawer === 'stores' && (
                  <div className="space-y-4">
                    <p className="text-[11.5px] text-[#6C655C] leading-relaxed">
                      {lang === 'ar' ? 'اتصلي بالفرع لتأكيد التوفر' : 'Call to check boutique stock'} · {title} · {product.code} {selectedSize}
                    </p>
                    <div className="divide-y divide-[#191613]/10 border-y border-[#191613]/10">
                      {MLAMEH_BRANCHES.map((branch) => {
                        return (
                          <div key={branch.id} className="py-3.5 flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[11px] font-display tracking-[0.06em] uppercase">
                                {lang === 'ar' ? branch.nameAr : branch.name}
                              </p>
                              <p className="text-[10.5px] text-[#6C655C] mt-0.5">
                                {lang === 'ar' ? branch.addressAr : branch.address}
                              </p>
                              <a href={`tel:${branch.phone}`} className="text-[10px] underline mt-1 inline-block text-[#191613]">
                                {branch.phone}
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeDrawer === 'delivery' && (
                  <div className="space-y-5">
                    <div className="border border-[#191613]/12 bg-[#FFFFFF] p-5 space-y-2">
                      <p className="text-[10px] font-display tracking-[0.16em] uppercase flex items-center gap-2">
                        <Truck className="w-4 h-4 stroke-[1.3]" />
                        <span>EGYPT-WIDE DELIVERY (4–7 BUSINESS DAYS)</span>
                      </p>
                      <p className="text-[#6C655C] leading-relaxed">
                        Courier delivery across all Egyptian governorates Saturday through Thursday. EGP 75 standard — complimentary on orders from EGP 2,500.
                      </p>
                    </div>
                    <div className="border border-[#191613]/12 bg-[#FFFFFF] p-5 space-y-2">
                      <p className="text-[10px] font-display tracking-[0.16em] uppercase flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 stroke-[1.3] text-[#4A0E12]" />
                        <span>14-DAY PRIVATE RETURNS &amp; EXCHANGES</span>
                      </p>
                      <p className="text-[#6C655C] leading-relaxed">
                        Return or exchange unused pieces in original condition with invoice within 14 days of delivery. Cairo Concierge: <strong>01129946855</strong>.
                      </p>
                    </div>
                  </div>
                )}

                {activeDrawer === 'measurements' && (
                  <div className="space-y-4">
                    <p className="text-[11.5px] text-[#6C655C] leading-relaxed">
                      <BrandText
                        text="Maison Mlameh inclusive tailoring measurements (cm). Architectural relaxed cuts — select your customary size for our signature drape."
                        tone="muted"
                      />
                    </p>
                    <table className="w-full text-[11px] font-display border-collapse">
                      <thead>
                        <tr className="border-b border-[#4A0E12]/35 text-start text-[9.5px] tracking-[0.14em] text-[#6C655C]">
                          <th className="py-2.5 text-start font-normal">SIZE</th>
                          <th className="py-2.5 text-start font-normal">BUST</th>
                          <th className="py-2.5 text-start font-normal">WAIST</th>
                          <th className="py-2.5 text-start font-normal">HIPS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#191613]/10">
                        {[
                          ['S', '86–90', '68–72', '94–98'],
                          ['M', '91–96', '73–78', '99–104'],
                          ['L', '97–103', '79–85', '105–111'],
                          ['XL', '104–110', '86–92', '112–118'],
                          ['XXL', '111–118', '93–100', '119–126'],
                          ['XXXL', '119–126', '101–108', '127–134'],
                        ].map((row) => (
                          <tr key={row[0]}>
                            <td className="py-2.5 text-[#191613]">{row[0]}</td>
                            <td className="py-2.5 text-[#6C655C]">{row[1]}</td>
                            <td className="py-2.5 text-[#6C655C]">{row[2]}</td>
                            <td className="py-2.5 text-[#6C655C]">{row[3]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </ModalPortal>

      {/* FULLSCREEN LIMESTONE ZOOM LIGHTBOX */}
      <ModalPortal isOpen={lightboxIdx !== null} onClose={() => setLightboxIdx(null)}>
        {lightboxIdx !== null && (
          <div
            className="fixed inset-0 z-50 bg-[#F7F4EE] h-[100dvh] flex items-center justify-center animate-fade-in touch-none"
            role="dialog"
            aria-modal="true"
            aria-label="Close-up view of product images"
            onTouchStart={(e) => {
              lightboxTouchX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (lightboxTouchX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? lightboxTouchX.current;
              const dx = lightboxTouchX.current - endX;
              lightboxTouchX.current = null;
              if (Math.abs(dx) > 40) {
                setLightboxIdx((prev) =>
                  dx > 0
                    ? ((prev ?? 0) + 1) % uniqueGallery.length
                    : ((prev ?? 0) - 1 + uniqueGallery.length) % uniqueGallery.length
                );
              }
            }}
          >
            <div className="hidden sm:flex flex-col gap-2 absolute start-6 top-1/2 -translate-y-1/2 z-20 max-h-[82vh] overflow-y-auto no-scrollbar">
              {uniqueGallery.map((img, idx) => {
                const active = idx === lightboxIdx;
                return (
                  <button
                    key={`lb-thumb-${idx}`}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className={`w-[48px] h-[72px] overflow-hidden border transition-all cursor-pointer bg-[#FFFFFF] ${
                      active ? 'border-[#4A0E12] opacity-100' : 'border-transparent opacity-45 hover:opacity-100'
                    }`}
                    aria-label={`Select close-up image ${idx + 1}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover object-top" />
                  </button>
                );
              })}
            </div>

            {uniqueGallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + uniqueGallery.length) % uniqueGallery.length)}
                  className="sm:hidden absolute start-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-[#F7F4EE]/90 border border-[#191613]/15 flex items-center justify-center text-[#191613] cursor-pointer"
                  aria-label="Previous close-up image"
                >
                  <ChevronLeft className="w-4 h-4 stroke-[1.3]" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % uniqueGallery.length)}
                  className="sm:hidden absolute end-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-[#F7F4EE]/90 border border-[#191613]/15 flex items-center justify-center text-[#191613] cursor-pointer"
                  aria-label="Next close-up image"
                >
                  <ChevronRight className="w-4 h-4 stroke-[1.3]" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="absolute top-6 end-6 z-20 w-10 h-10 bg-[#FFFFFF] hover:bg-[#4A0E12] hover:text-[#F7F4EE] text-[#191613] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close close-up view"
            >
              <X className="w-5 h-5 stroke-[1.2]" />
            </button>

            <button type="button" className="overflow-hidden max-w-[92vw] sm:max-w-[80vw]" aria-pressed={!!detailPoint}
              aria-label={lang === 'ar' ? 'تكبير النسيج' : 'Zoom fabric'}
              onClick={event => {
                const rect = event.currentTarget.getBoundingClientRect();
                setDetailPoint(detailPoint ? null : event.detail ? `${100*(event.clientX-rect.left)/rect.width}% ${100*(event.clientY-rect.top)/rect.height}%` : 'center');
              }}>
              <img src={uniqueGallery[lightboxIdx].replace(/width=\d+/, 'width=1600')} alt={title}
                style={{transformOrigin: detailPoint || 'center'}}
                className={`max-h-[88dvh] w-auto max-w-full object-contain motion-safe:transition-transform ${detailPoint ? 'scale-[2.4] cursor-zoom-out' : 'cursor-zoom-in'}`} />
            </button>
            <p className="absolute bottom-3 text-xs pointer-events-none">{fabricShort} · {detailPoint ? (lang === 'ar' ? 'تصغير' : 'Zoom out') : (lang === 'ar' ? 'اضغطي لتكبير التفاصيل' : 'Tap to see the detail')}</p>
          </div>
        )}
      </ModalPortal>
    </div>
  );
};
