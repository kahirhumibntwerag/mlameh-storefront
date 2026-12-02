import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProgressiveImage } from './ProgressiveImage';
import { ModalPortal } from './ModalPortal';

const TRENDING_TERMS = [
  { en: 'VELVET', ar: 'VELVET' },
  { en: 'TRENCH COAT', ar: 'TRENCH COAT' },
  { en: 'DENIM', ar: 'DENIM' },
  { en: 'WIDE-LEG', ar: 'WIDE-LEG' },
  { en: 'ABAYA', ar: 'ABAYA' },
  { en: 'CARDIGAN', ar: 'CARDIGAN' },
  { en: 'BLAZER', ar: 'BLAZER' },
  { en: 'DRESS', ar: 'DRESS' },
];

export const SearchOverlay: React.FC = () => {
  const { products, ensureFullCatalog, isSearchOpen, setIsSearchOpen, lang, formatPrice } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      ensureFullCatalog();
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [isSearchOpen, ensureFullCatalog]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setIsSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.filter((p) => p.inStock !== false).slice(0, 12);
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.titleAr && p.titleAr.includes(q)) ||
        p.code.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q) || (c.nameAr && c.nameAr.includes(q))) ||
        p.styles.some((s) => s.toLowerCase().includes(q))
    );
  }, [query, products]);

  return (
    <ModalPortal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)}>
      <div
        className="fixed inset-0 z-50 flex flex-col touch-none"
        role="dialog"
        aria-modal="true"
        aria-label="Search Mlameh catalog"
      >
        <div
          className="fixed inset-0 bg-[#191613]/45 backdrop-blur-[3px] touch-none"
          onClick={() => setIsSearchOpen(false)}
        />

        <div className="relative z-10 bg-[#F7F4EE] text-[#191613] border-b border-[#191613]/12 w-full animate-fade-in max-h-[90dvh] overflow-y-auto overscroll-contain touch-auto">
        {/* Top Search Input Bar */}
        <div className="h-[60px] border-b border-[#191613]/12 px-5 sm:px-10 flex items-center gap-3.5">
          <Search className="w-[17px] h-[17px] stroke-[1.4] text-[#6A6258] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'ar'
                ? `ابحثي في ${products.length.toLocaleString()} قطعة...`
                : `SEARCH ${products.length.toLocaleString()} PIECES (TRENCH, VELVET, DENIM, ABAYA)...`
            }
            className="flex-1 bg-transparent outline-none text-[12px] font-display font-normal tracking-[0.14em] uppercase placeholder:text-[#8A8177]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[9.5px] font-display font-medium tracking-[0.16em] uppercase text-[#6A6258] hover:text-[#191613] px-2 cursor-pointer"
            >
              {lang === 'ar' ? 'مسح' : 'CLEAR'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="p-2 hover:bg-[#191613]/5 cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-[18px] h-[18px] stroke-[1.4]" />
          </button>
        </div>

        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-7 space-y-7">
          {/* Trending Tags */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[9.5px] font-display font-medium tracking-[0.2em] uppercase text-[#9E825B] me-2">
              {lang === 'ar' ? 'الأكثر بحثاً:' : 'SUGGESTIONS:'}
            </span>
            {TRENDING_TERMS.map((term) => {
              const label = lang === 'ar' ? term.ar : term.en;
              return (
                <button
                  key={term.en}
                  type="button"
                  onClick={() => setQuery(label)}
                  className="px-3.5 py-1.5 border border-[#191613]/15 bg-[#FBF9F5] hover:border-[#191613] hover:bg-[#191613] hover:text-[#F7F4EE] text-[9.5px] font-display font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Results Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-display font-medium tracking-[0.18em] uppercase text-[#6A6258]">
                {query
                  ? `${results.length.toLocaleString()} ${lang === 'ar' ? 'نتيجة لـ' : 'RESULTS FOR'} "${query.toUpperCase()}"`
                  : lang === 'ar'
                  ? `القطع المختارة من ${products.length.toLocaleString()} قطعة`
                  : `CURATED FROM ${products.length.toLocaleString()} MAISON PIECES`}
              </p>
              <Link
                to={query ? `/collection/all?q=${encodeURIComponent(query)}` : '/collection/all'}
                onClick={() => setIsSearchOpen(false)}
                className="inline-flex items-center gap-1 text-[9.5px] font-display font-medium tracking-[0.18em] uppercase hover:text-[#4A0E12]"
              >
                <span>
                  {query
                    ? lang === 'ar'
                      ? `عرض كل النتائج (${results.length})`
                      : `VIEW ALL ${results.length} RESULTS`
                    : lang === 'ar'
                    ? 'عرض الأرشيف الكامل'
                    : 'VIEW FULL ARCHIVE'}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.4]" />
              </Link>
            </div>

            {results.length === 0 ? (
              <div className="py-12 text-center border border-[#191613]/10 bg-[#EFECE4]">
                <p className="font-serif-luxury text-[22px] font-light">
                  {lang === 'ar' ? 'لم نجد قطعاً مطابقة لبحثكِ' : 'No matching pieces found'}
                </p>
                <p className="text-[11px] text-[#6A6258] mt-1">
                  {lang === 'ar'
                    ? 'جربي البحث بكلمة: Velvet, Trench, Denim, Abaya, Dress'
                    : 'Try searching for Velvet, Trench, Denim, Abaya, Cardigan, or Blazer'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {results.slice(0, 12).map((product) => {
                  const title = (lang === 'ar' && product.titleAr) ? product.titleAr : product.title;
                  return (
                    <Link
                      key={product.id}
                      to={`/product/${product.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="group block"
                    >
                      <div className="aspect-[3/4] bg-[#EFECE4] overflow-hidden relative">
                        <ProgressiveImage
                          src={product.colors[0].images[0]}
                          alt={title}
                          targetWidth={320}
                          sizes="180px"
                          placeholderTone="light"
                          showBrandMark={false}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
                        />
                        {product.originalPrice && (
                          <span className="absolute top-2 start-2 bg-[#F7F4EE]/92 text-[#4A0E12] text-[8px] font-display font-medium tracking-[0.16em] px-1.5 py-0.5 uppercase">
                            ARCHIVE
                          </span>
                        )}
                      </div>
                      <div className="pt-2.5 pb-1 px-0.5">
                        <p className="text-[10px] font-display font-normal tracking-[0.08em] uppercase truncate group-hover:text-[#4A0E12] transition-colors">
                          {title}
                        </p>
                        <p className="text-[10.5px] font-display text-[#6A6258] mt-0.5">
                          {formatPrice(product.price)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        </div>
      </div>
    </ModalPortal>
  );
};
