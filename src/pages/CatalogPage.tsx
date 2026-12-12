import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ModalPortal } from '../components/ModalPortal';
import { Square, Grid2X2, Grid3X3 } from 'lucide-react';
import type { CategorySlug, SizeOption, StyleTag } from '../types/store';

const SUBCATEGORY_TABS: { slug: CategorySlug; label: string; labelAr: string }[] = [
  { slug: 'all', label: 'All Pieces', labelAr: 'جميع القطع' },
  { slug: 'winter-27', label: 'Winter ’27', labelAr: 'شتاء ’٢٧' },
  { slug: 'best-sellers', label: 'Signature', labelAr: 'القطع المميزة' },
  { slug: 'new-arrivals', label: 'New Arrivals', labelAr: 'وصل حديثًا' },
  { slug: 'jackets', label: 'Jackets', labelAr: 'جواكيت' },
  { slug: 'coats', label: 'Trench & Coats', labelAr: 'معاطف وترنش' },
  { slug: 'blazers', label: 'Blazers', labelAr: 'بليزرات' },
  { slug: 'dresses', label: 'Dresses', labelAr: 'فساتين' },
  { slug: 'pants', label: 'Tailored Trousers', labelAr: 'بناطيل مفصلة' },
  { slug: 'shirts', label: 'Shirting', labelAr: 'قمصان' },
  { slug: 'blouses', label: 'Blouses', labelAr: 'بلوزات' },
  { slug: 'cardigans', label: 'Knitwear', labelAr: 'كارديجان وتريكو' },
  { slug: 'abayas', label: 'Abayas & Kimonos', labelAr: 'عبايات وكيمونو' },
  { slug: 'skirts', label: 'Skirts', labelAr: 'تنانير' },
  { slug: 'vests', label: 'Waistcoats', labelAr: 'فيستات' },
  { slug: 'denims', label: 'Denim Atelier', labelAr: 'دينم' },
  { slug: 'modest', label: 'Modest', labelAr: 'محتشم' },
  { slug: 'formal', label: 'Formal', labelAr: 'فورمال' },
  { slug: 'casual', label: 'Casual', labelAr: 'كاجوال' },
  { slug: 'ramadan', label: 'Ramadan', labelAr: 'رمضان' },
  { slug: 'summer', label: 'Summer Archive', labelAr: 'أرشيف الصيف' },
  { slug: 'sale', label: 'Private Archive', labelAr: 'الأرشيف الخاص' },
];

const ALL_SIZES: SizeOption[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'ONE SIZE'];
const ALL_STYLES: { id: StyleTag; label: string; labelAr: string }[] = [
  { id: 'modest', label: 'MODEST', labelAr: 'محتشم' },
  { id: 'formal', label: 'FORMAL', labelAr: 'فورمال' },
  { id: 'casual', label: 'CASUAL', labelAr: 'كاجوال' },
  { id: 'denims', label: 'DENIMS', labelAr: 'دينم' },
];

const COLOR_FILTERS = [
  { key: 'burgundy', label: 'OXBLOOD / WINE', hex: '#4A0E12' },
  { key: 'black', label: 'OBSIDIAN', hex: '#141210' },
  { key: 'white', label: 'ALABASTER / IVORY', hex: '#F4EFE6' },
  { key: 'beige', label: 'SAND / CAMEL', hex: '#C4A882' },
  { key: 'blue', label: 'INDIGO / DENIM', hex: '#5B7FA6' },
  { key: 'brown', label: 'ESPRESSO / MOCHA', hex: '#6E4F3D' },
  { key: 'green', label: 'OLIVE / SAGE', hex: '#4B6B4F' },
  { key: 'pink', label: 'DUSTED ROSE', hex: '#C68996' },
  { key: 'grey', label: 'SLATE / CHARCOAL', hex: '#5F6368' },
];

const PAGE_SIZE = 48;
const openingEdit = ['80713', 'short-trench-jacket', 'dress', 'velvet-jacket'];
const cairoLooks = [
  ['short-jacket', 'skirt-plaid-80757-1'],
  ['the-vest', 'the-skirt'],
];

export const CatalogPage: React.FC = () => {
  const { slug = 'all' } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = (searchParams.get('q') || '').trim();
  const activeSlug = slug as CategorySlug;
  const { products, catalogMeta, ensureFullCatalog, lang, t, formatPrice, fullCatalogLoaded, catalogError } = useStore();
  const subBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureFullCatalog();
  }, [ensureFullCatalog]);

  const catalogMaxPrice = Math.max(4000, Math.ceil((catalogMeta?.maxPrice || 4500) / 100) * 100);

  const [filterOpen, setFilterOpen] = useState(false);
  // Exact Zara & Massimo Dutti VIEW 1 / 2 / 3 modes:
  // 1 = Centered oversized single-column lookbook
  // 2 = Crisp 4-column editorial portrait grid (default)
  // 3 = High-density 6-column Zara garment-only flat-lay grid (price + `+` only)
  const [viewMode, setViewMode] = useState<1 | 2 | 3>(2);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [sortBy, setSortBy] = useState<'featured' | 'asc' | 'desc' | 'newest'>('featured');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<SizeOption[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<StyleTag[]>([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(catalogMaxPrice);
  const [onlyDiscount, setOnlyDiscount] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);

  const [openAccordions, setOpenAccordions] = useState({
    colour: true,
    size: true,
    style: false,
  });

  useEffect(() => {
    setMaxPrice(catalogMaxPrice);
  }, [catalogMaxPrice]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeSlug, queryParam, sortBy, selectedColors, selectedSizes, selectedStyles, minPrice, maxPrice, onlyDiscount, onlyNew, onlyInStock]);

  useEffect(() => {
    const strip = subBarRef.current;
    const link = strip?.querySelector<HTMLElement>('[aria-current]');
    if (!strip || !link) return;
    const center = () => strip.scrollBy({ left: link.getBoundingClientRect().left - strip.getBoundingClientRect().left + (link.offsetWidth - strip.clientWidth) / 2 });
    const observer = new ResizeObserver(center);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [activeSlug, lang, fullCatalogLoaded]);

  const activeTab = SUBCATEGORY_TABS.find((tab) => tab.slug === activeSlug) || SUBCATEGORY_TABS[0];

  const clearFilters = () => {
    setSortBy('featured');
    setSelectedColors([]);
    setSelectedSizes([]);
    setSelectedStyles([]);
    setMinPrice(0);
    setMaxPrice(catalogMaxPrice);
    setOnlyDiscount(false);
    setOnlyNew(false);
    setOnlyInStock(false);
    if (queryParam) setSearchParams({});
  };

  const toggleItem = <T,>(list: T[], val: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(list.includes(val) ? list.filter((i) => i !== val) : [...list, val]);
  };

  const filteredProducts = useMemo(() => {
    const q = queryParam.toLowerCase();

    const base = products.filter((p) => {
      if (q) {
        const hit =
          p.title.toLowerCase().includes(q) ||
          (p.titleAr && p.titleAr.includes(q)) ||
          p.code.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.colors.some((c) => c.name.toLowerCase().includes(q));
        if (!hit) return false;
      }
      if (activeSlug === 'new-arrivals') return p.isNew || p.collections.includes('new-arrivals');
      if (activeSlug === 'all') return true;
      if (activeSlug === 'abayas') {
        return p.category === 'abayas' || p.collections.includes('abayas');
      }
      if (activeSlug === 'kimonos') {
        return p.category === 'kimonos' || p.category === 'abayas';
      }
      return p.collections.includes(activeSlug) || p.category === activeSlug;
    });

    const filtered = base.filter((p) => {
      if (onlyInStock && p.inStock === false) return false;
      if (p.price < minPrice || p.price > maxPrice) return false;
      if (onlyDiscount && !p.originalPrice) return false;
      if (onlyNew && !p.isNew) return false;
      if (selectedStyles.length && !selectedStyles.some(st => p.styles.includes(st))) return false;
      if (selectedSizes.length || selectedColors.length) {
        const colorMatch = p.colors.some((c) => {
          if (onlyInStock && p.sizes.every(s => c.outOfStockSizes?.includes(s))) return false;
          if (selectedSizes.length && !selectedSizes.some(s => p.inStock !== false && p.sizes.includes(s) && !c.outOfStockSizes?.includes(s))) return false;
          if (!selectedColors.length) return true;
          const n = c.name.toLowerCase();
          return selectedColors.some((sc) => {
            if (sc === 'burgundy') return /burg|plum|wine|maroon|red|cherry/.test(n);
            if (sc === 'black') return /black/.test(n);
            if (sc === 'white') return /white|cream|ivory|ecru|oat/.test(n);
            if (sc === 'beige') return /beige|camel|champagne|sand|tan|khaki|stone/.test(n);
            if (sc === 'blue') return /blue|indigo|sky|denim|navy|petrol/.test(n);
            if (sc === 'brown') return /brown|mocha|espresso|tobacco|coffee|choc|havana|rust|cinnamon/.test(n);
            if (sc === 'green') return /green|olive|mint|sage|pistachio|emerald|teal/.test(n);
            if (sc === 'pink') return /pink|rose|kashmir|cashmere|mauve|lilac|lavender|fuchsia/.test(n);
            if (sc === 'grey') return /charcoal|grey|gray|silver|anthracite|taupe/.test(n);
            return false;
          });
        });
        if (!colorMatch) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if ((a.inStock === false) !== (b.inStock === false)) return a.inStock === false ? 1 : -1;
      if (sortBy === 'asc') return a.price - b.price;
      if (sortBy === 'desc') return b.price - a.price;
      if (sortBy === 'newest') {
        const ta = new Date(a.createdAt || 0).getTime();
        const tb = new Date(b.createdAt || 0).getTime();
        return tb - ta;
      }
      if (activeSlug === 'new-arrivals' && viewMode === 2) {
        const rank = (slug: string) => {
          const index = openingEdit.indexOf(slug);
          return index < 0 ? openingEdit.length : index;
        };
        return rank(a.slug) - rank(b.slug);
      }
      // In VIEW 3 garment-only mode, surface studio white-background packshots first!
      if (viewMode === 3) {
        const sa = a.studioImage ? 1 : 0;
        const sb = b.studioImage ? 1 : 0;
        if (sa !== sb) return sb - sa;
      }
      return 0;
    });
  }, [
    products,
    activeSlug,
    queryParam,
    onlyInStock,
    minPrice,
    maxPrice,
    onlyDiscount,
    onlyNew,
    selectedSizes,
    selectedStyles,
    selectedColors,
    sortBy,
    viewMode,
  ]);

  const activeFilterCount =
    selectedColors.length +
    selectedSizes.length +
    selectedStyles.length +
    (onlyDiscount ? 1 : 0) +
    (onlyNew ? 1 : 0) +
    (minPrice > 0 || maxPrice < catalogMaxPrice ? 1 : 0);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const showStory = activeSlug === 'new-arrivals' && !queryParam && !activeFilterCount && sortBy === 'featured' && viewMode === 2
    && cairoLooks.flat().every(slug => visibleProducts.some(p => p.slug === slug && p.inStock));
  const editorialProducts = showStory ? visibleProducts.filter(p => !cairoLooks.flat().includes(p.slug)) : visibleProducts;

  if (!fullCatalogLoaded) return <div role="status" className="min-h-screen pt-24 text-center">
    {catalogError ? <button className="underline" onClick={ensureFullCatalog}>{lang === 'ar' ? 'إعادة المحاولة' : 'Retry loading collection'}</button> : (lang === 'ar' ? 'جار التحميل' : 'Loading collection…')}
  </div>;

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#191613] pt-4 lg:pt-2 pb-24">
      <div className="flex items-baseline justify-center gap-3 px-4">
        <h1 className="font-serif-luxury text-2xl sm:text-3xl font-light">
          {queryParam
            ? `${lang === 'ar' ? 'نتائج البحث:' : 'Search:'} “${queryParam}”`
            : lang === 'ar'
            ? activeTab.labelAr
            : activeTab.label}
        </h1>
        {!queryParam && lang === 'en' && <span className="font-arabic-serif text-[#795739]" dir="rtl">{activeTab.labelAr}</span>}
        <span className="text-xs text-[#665e55]">{filteredProducts.length} {t.plp.items}</span>
        {queryParam && (
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="mt-3 inline-flex items-center gap-1.5 text-[9.5px] font-display font-medium tracking-[0.18em] uppercase text-[#4A0E12] hover:underline cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>{lang === 'ar' ? 'إلغاء البحث' : 'CLEAR SEARCH'}</span>
          </button>
        )}
      </div>

      <div className="sticky top-[54px] lg:top-0 z-20 bg-[#F7F4EE]">
      <div className="relative max-w-[1380px] mx-auto mt-1 px-10 lg:px-[196px]">
        <button
          type="button"
          onClick={() => subBarRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
          className="absolute start-2 lg:start-[162px] top-1/2 -translate-y-1/2 p-1.5 text-[#8A8177] hover:text-[#191613] cursor-pointer"
          aria-label="Scroll categories left"
        >
          <ChevronLeft className="w-4 h-4 stroke-[1.35]" />
        </button>

        <div
          ref={subBarRef}
          className="flex items-center justify-start gap-6 overflow-x-auto no-scrollbar py-2"
        >
          {SUBCATEGORY_TABS.map((tab) => {
            const active = tab.slug === activeSlug && !queryParam;
            return (
              <Link
                key={tab.slug} aria-current={active ? 'page' : undefined}
                to={`/collection/${tab.slug}`}
                className={`shrink-0 text-[10px] font-display tracking-[0.16em] uppercase transition-colors ${
                  active
                    ? 'font-medium text-[#191613] border-b border-[#4A0E12] pb-1'
                    : 'font-normal text-[#6A6258] hover:text-[#191613] pb-1'
                }`}
              >
                {lang === 'ar' ? tab.labelAr : tab.label}
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => subBarRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
          className="absolute end-2 lg:end-[162px] top-1/2 -translate-y-1/2 p-1.5 text-[#8A8177] hover:text-[#191613] cursor-pointer"
          aria-label="Scroll categories right"
        >
          <ChevronRight className="w-4 h-4 stroke-[1.35]" />
        </button>
      </div>

      {/* 3. QUIET BORDERLESS UTILITY ROW (FILTERS + VIEW 1 2 3) */}
      <div className="max-w-[1560px] mx-auto bg-[#F7F4EE] px-5 sm:px-8 lg:ps-[148px] lg:pe-[168px] h-[44px] flex items-center justify-between border-b border-[#191613]/10">
        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          className="inline-flex items-center gap-2 text-[9.5px] font-display font-medium tracking-[0.2em] uppercase hover:text-[#4A0E12] transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.35]" />
          <span>{filterOpen ? t.plp.hide : t.plp.filter}</span>
          {activeFilterCount > 0 && (
            <span className="bg-[#4A0E12] text-[#F7F4EE] text-[8.5px] px-1.5 py-[1px]">{activeFilterCount}</span>
          )}
        </button>

        {/* Signature VIEW 1  2  3 Switcher */}
        <div className="flex items-center gap-1 text-[9.5px] font-display tracking-[0.2em] uppercase">
          <span className="hidden sm:inline text-[#8A8177]">{t.plp.view}</span>
          {([1, 2, 3] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setViewMode(m)}
              className={`size-10 grid place-items-center transition-colors cursor-pointer ${
                viewMode === m
                  ? 'text-[#191613] font-semibold border-b border-[#4A0E12]'
                  : 'text-[#8A8177] hover:text-[#191613]'
              }`}
              aria-pressed={viewMode === m}
              aria-label={(lang === 'ar' ? ['إطلالات','شبكة','عرض مكثف'] : ['Lookbook','Editorial grid','Compact grid'])[m-1]}
            >
              {React.createElement([Square, Grid2X2, Grid3X3][m-1], {size:16, strokeWidth:1.4})}
            </button>
          ))}
        </div>
      </div>
      </div>

      {/* 4. SUNLIT LIMESTONE MODAL FILTER SIDEBAR (Portaled + Inert Lock) */}
      <ModalPortal isOpen={filterOpen} onClose={() => setFilterOpen(false)}>
        <div
          className="fixed inset-0 z-50 flex touch-none"
          role="dialog"
          aria-modal="true"
          aria-label={t.plp.filter}
        >
          <div
            className="fixed inset-0 bg-[#191613]/45 backdrop-blur-[3px] touch-none"
            onClick={() => setFilterOpen(false)}
          />
          <aside className="relative z-10 w-[88%] max-w-[360px] h-[100dvh] bg-[#F7F4EE] text-[#191613] border-e border-[#191613]/12 flex flex-col animate-slide-left touch-auto overscroll-contain">
            <div className="h-[58px] px-6 border-b border-[#191613]/12 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.35]" />
                <span className="text-[10px] font-display font-medium tracking-[0.2em] uppercase">
                  {t.plp.filter}
                </span>
                {activeFilterCount > 0 && (
                  <span className="bg-[#4A0E12] text-[#F7F4EE] text-[9px] px-1.5 py-[1px]">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="p-2 hover:bg-[#191613]/5 cursor-pointer"
                aria-label="Close filters"
              >
                <X className="w-4 h-4 stroke-[1.35]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6 space-y-6 text-[11px] font-display">
              <div className="space-y-2.5 pb-5 border-b border-[#191613]/10">
                <p className="text-[9.5px] font-medium tracking-[0.2em] uppercase text-[#8A8177]">
                  {t.plp.sortBy}
                </p>
                <div className="space-y-2">
                  {[
                    { id: 'featured', label: t.plp.featured },
                    { id: 'asc', label: t.plp.priceLowHigh },
                    { id: 'desc', label: t.plp.priceHighLow },
                    { id: 'newest', label: t.plp.newest },
                  ].map((opt) => (
                    <label key={opt.id} className="flex items-center gap-2.5 cursor-pointer text-[11px]">
                      <input
                        type="radio"
                        name="bsk-sort"
                        checked={sortBy === opt.id}
                        onChange={() => setSortBy(opt.id as typeof sortBy)}
                        className="accent-[#4A0E12]"
                      />
                      <span className={sortBy === opt.id ? 'font-medium text-[#191613]' : 'text-[#6A6258]'}>
                        {opt.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pb-5 border-b border-[#191613]/10">
                <button
                  type="button"
                  onClick={() => setOpenAccordions((s) => ({ ...s, colour: !s.colour }))}
                  className="w-full flex items-center justify-between text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer"
                >
                  <span>{t.plp.colour}</span>
                  {openAccordions.colour ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {openAccordions.colour && (
                  <div className="mt-3.5 space-y-2">
                    {COLOR_FILTERS.map((c) => {
                      const active = selectedColors.includes(c.key);
                      return (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => toggleItem(selectedColors, c.key, setSelectedColors)}
                          className={`w-full flex items-center gap-3 text-start py-0.5 cursor-pointer ${
                            active ? 'font-medium text-[#191613]' : 'text-[#6A6258] hover:text-[#191613]'
                          }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-full border ${
                              active ? 'border-[#191613] ring-1 ring-[#191613] ring-offset-1 ring-offset-[#F7F4EE]' : 'border-[#191613]/20'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                          <span className="text-[10px] tracking-[0.12em] uppercase">{c.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pb-5 border-b border-[#191613]/10">
                <button
                  type="button"
                  onClick={() => setOpenAccordions((s) => ({ ...s, size: !s.size }))}
                  className="w-full flex items-center justify-between text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer"
                >
                  <span>{t.plp.size}</span>
                  {openAccordions.size ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {openAccordions.size && (
                  <div className="mt-3.5 grid grid-cols-3 gap-1.5">
                    {ALL_SIZES.map((s) => {
                      const active = selectedSizes.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => toggleItem(selectedSizes, s, setSelectedSizes)}
                          className={`py-2 border text-[10px] font-medium tracking-[0.08em] uppercase cursor-pointer transition-colors ${
                            active
                              ? 'border-[#191613] bg-[#191613] text-[#F7F4EE]'
                              : 'border-[#191613]/15 bg-[#FBF9F5] hover:border-[#191613] text-[#191613]'
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pb-5 border-b border-[#191613]/10">
                <button
                  type="button"
                  onClick={() => setOpenAccordions((s) => ({ ...s, style: !s.style }))}
                  className="w-full flex items-center justify-between text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer"
                >
                  <span>{t.plp.style}</span>
                  {openAccordions.style ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {openAccordions.style && (
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {ALL_STYLES.map((st) => {
                      const active = selectedStyles.includes(st.id);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => toggleItem(selectedStyles, st.id, setSelectedStyles)}
                          className={`px-3 py-1.5 border text-[10px] font-medium tracking-[0.12em] uppercase cursor-pointer ${
                            active ? 'border-[#191613] bg-[#191613] text-[#F7F4EE]' : 'border-[#191613]/15 bg-[#FBF9F5] hover:border-[#191613]'
                          }`}
                        >
                          {lang === 'ar' ? st.labelAr : st.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pb-5 border-b border-[#191613]/10 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-medium tracking-[0.18em] uppercase">{t.plp.price}</p>
                  <span className="text-[10px] text-[#6A6258]">
                    EGP {minPrice.toLocaleString()} – {maxPrice.toLocaleString()}
                  </span>
                </div>
                <div className="relative h-5 flex items-center">
                  <div className="w-full h-[1.5px] bg-[#191613]/15 relative">
                    <div
                      className="absolute h-[1.5px] bg-[#4A0E12]"
                      style={{
                        left: `${(minPrice / catalogMaxPrice) * 100}%`,
                        right: `${100 - (maxPrice / catalogMaxPrice) * 100}%`,
                      }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={catalogMaxPrice}
                    step={50}
                    value={minPrice}
                    onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice - 150))}
                    className="bsk-range absolute inset-0 w-full"
                    aria-label="Minimum price"
                  />
                  <input
                    type="range"
                    min={0}
                    max={catalogMaxPrice}
                    step={50}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice + 150))}
                    className="bsk-range absolute inset-0 w-full"
                    aria-label="Maximum price"
                  />
                </div>
              </div>

              <div className="space-y-3 pb-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyInStock}
                    onChange={(e) => setOnlyInStock(e.target.checked)}
                    className="w-3.5 h-3.5 accent-[#4A0E12] rounded-none"
                  />
                  <span className="text-[10px] font-medium tracking-[0.14em] uppercase">
                    {lang === 'ar' ? 'المتوفر فقط' : 'IN STOCK ONLY'}
                  </span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyDiscount}
                    onChange={(e) => setOnlyDiscount(e.target.checked)}
                    className="w-3.5 h-3.5 accent-[#4A0E12] rounded-none"
                  />
                  <span className="text-[10px] font-medium tracking-[0.14em] uppercase">{t.plp.withDiscount}</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyNew}
                    onChange={(e) => setOnlyNew(e.target.checked)}
                    className="w-3.5 h-3.5 accent-[#4A0E12] rounded-none"
                  />
                  <span className="text-[10px] font-medium tracking-[0.14em] uppercase">{t.plp.newIn}</span>
                </label>
              </div>
            </div>

            <div className="border-t border-[#191613]/12 p-5 bg-[#F7F4EE] grid grid-cols-2 gap-2.5 shrink-0">
              <button
                type="button"
                onClick={clearFilters}
                className="py-3 border border-[#191613]/25 text-[10px] font-display font-medium tracking-[0.18em] uppercase hover:border-[#191613] transition-colors cursor-pointer"
              >
                {t.plp.clear}
              </button>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="py-3 bg-[#191613] hover:bg-[#4A0E12] text-[#F7F4EE] text-[10px] font-display font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
              >
                {lang === 'ar'
                  ? `عرض (${filteredProducts.length})`
                  : `VIEW ${filteredProducts.length.toLocaleString()}`}
              </button>
            </div>
          </aside>
        </div>
      </ModalPortal>

      {/* 5. MAIN CATALOG BODY: CAIRO BRUSHED-BRASS INDEX RAIL + LIMESTONE EDITORIAL GRID */}
      <div className="max-w-[1560px] mx-auto flex items-start px-4 sm:px-8 lg:ps-10 lg:pe-[168px] pt-3 gap-8">
        <main className="flex-1 min-w-0">
          {visibleProducts.length === 0 ? (
            <div className="py-24 text-center px-4">
              <p className="font-serif-luxury text-[26px] font-light text-[#191613]">
                {t.plp.noProducts}
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 px-8 py-3 border border-[#191613] text-[9.5px] font-display font-medium tracking-[0.22em] uppercase hover:bg-[#191613] hover:text-[#F7F4EE] transition-colors cursor-pointer"
              >
                {t.plp.resetFilters}
              </button>
            </div>
          ) : (
            <>
              {viewMode === 1 ? (
                /* VIEW 1: Oversized Single-Column Editorial Lookbook */
                <div className="space-y-7 py-4">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} editorialSpread />
                  ))}
                </div>
              ) : viewMode === 3 ? (
                /* VIEW 3: 6-Column Archival Garment Study — white museum mats floating on Sunlit Limestone */
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 sm:gap-x-5 gap-y-10 py-2">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} zaraMinimal preferStudio />
                  ))}
                </div>
              ) : (
                /* VIEW 2 (Default): Generous 4-Column Studio Portrait Grid */
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-2 gap-y-5 lg:gap-x-4 lg:gap-y-7">
                  {editorialProducts.map((product, index) => (
                    <React.Fragment key={product.id}>
                    {index === 4 && showStory && (
                      <section className="col-span-full border-y border-black/15 py-4">
                        <div className="flex items-baseline justify-between gap-2 mb-4">
                          <h2 className="font-serif-luxury text-2xl lg:text-4xl">{lang === 'ar' ? 'حكايات القاهرة' : 'Cairo Stories'}</h2>
                          <span className="text-sm text-[#714335]">{lang === 'ar' ? 'تسوّقي الإطلالة' : 'Shop the look · القاهرة'}</span>
                        </div>
                        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 no-scrollbar">
                          {cairoLooks.map(pair => {
                            const pieces = pair.map(slug => visibleProducts.find(p => p.slug === slug)!);
                            return <article key={pair[0]} className="shrink-0 w-[86%] lg:w-auto lg:flex-1 snap-start">
                              <Link to={`/product/${pieces[0].slug}`}>
                                <img loading="lazy" src={pieces[0].colors[0].images[0]} alt={pieces[0].title} className="w-full aspect-[4/5] object-cover object-center" />
                              </Link>
                              {pieces.map(piece => <Link key={piece.id} className="flex items-center justify-between min-h-11 text-xs border-b border-black/10 hover:underline underline-offset-4" to={`/product/${piece.slug}`}>
                                <span>{lang === 'ar' && piece.titleAr || piece.title}</span>
                                <span>{formatPrice(piece.price)} <span aria-hidden>{lang === 'ar' ? '←' : '→'}</span></span>
                              </Link>)}
                            </article>;
                          })}
                        </div>
                      </section>
                    )}
                    <div key={product.id} className={index % 10 === 4 || index % 10 === 5 ? 'col-span-2' : ''}>
                      <ProductCard product={product} />
                    </div>
                    </React.Fragment>
                  ))}
                </div>
              )}

              {visibleCount < filteredProducts.length && (
                <div className="py-16 flex flex-col items-center gap-3.5">
                  <p className="text-[9.5px] font-display font-normal tracking-[0.18em] uppercase text-[#8A8177]">
                    {lang === 'ar'
                      ? `عرض ${visibleProducts.length} من ${filteredProducts.length.toLocaleString()} قطعة`
                      : `SHOWING ${visibleProducts.length} OF ${filteredProducts.length.toLocaleString()} PIECES`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="border border-[#191613] px-10 py-3.5 text-[9.5px] font-display font-medium tracking-[0.22em] uppercase hover:bg-[#191613] hover:text-[#F7F4EE] transition-colors cursor-pointer"
                  >
                    {lang === 'ar' ? 'عرض المزيد من القطع' : 'LOAD MORE PIECES'}
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
