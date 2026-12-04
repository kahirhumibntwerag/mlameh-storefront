import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Plus, Check } from 'lucide-react';
import type { Product, SizeOption } from '../types/store';
import { useStore } from '../context/StoreContext';
import { ProgressiveImage } from './ProgressiveImage';

const editorialImageAspects = {
  portrait: '',
  square: 'md:aspect-square',
  tall: 'md:aspect-[3/5]',
};

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  /** Prefer the studio photo. Defaults to the gallery layout's usual image style. */
  preferStudio?: boolean;
  /** Image, name and price presented as a single link for the homepage edit. */
  minimal?: boolean;
  imageAspect?: keyof typeof editorialImageAspects;
  /** Exact Zara VIEW 3 / PDP 6-col flat-lay mode: pure white seamless garment tile, ONLY centered price + thin `+` below */
  zaraMinimal?: boolean;
  /** Exact Zara / Massimo Dutti VIEW 1 oversized single-column lookbook mode */
  editorialSpread?: boolean;
  /** Eagerly load image (used for Homepage curated gallery slides) */
  priorityImage?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  compact = false,
  minimal = false,
  imageAspect = 'portrait',
  zaraMinimal = false,
  preferStudio = zaraMinimal,
  editorialSpread = false,
  priorityImage = false,
}) => {
  const { lang, t, addToCart, toggleSaved, isSaved, formatPrice } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<SizeOption | null>(null);
  const [hovered, setHovered] = useState(false);

  const color = product.colors[selectedColorIdx] || product.colors[0];
  const modelImage = color?.images?.[0] || '/images/opt/mlameh-orig-velvet-jacket.webp';
  const studioImg = selectedColorIdx === 0 ? product.studioImage : undefined;

  const primaryImage = preferStudio && studioImg ? studioImg : modelImage;
  const hoverImage = preferStudio && studioImg ? modelImage : studioImg || color?.images?.[1] || modelImage;
  const isShowingStudio = Boolean(studioImg && (hovered ? !preferStudio : preferStudio));
  const displaySrc = hovered && !zaraMinimal ? hoverImage : primaryImage;

  const saved = isSaved(product.id);
  const title = (lang === 'ar' && product.titleAr) ? product.titleAr : product.title;
  const rawMicroTag = (lang === 'ar' && product.microTagAr) ? product.microTagAr : product.microTag;
  const microTag = rawMicroTag
    ? /BUY 1|50%|SPECIAL PRICE|خصم|جمعة/i.test(rawMicroTag)
      ? product.originalPrice
        ? lang === 'ar'
          ? 'الأرشيف الخاص'
          : 'PRIVATE ARCHIVE'
        : lang === 'ar'
        ? 'إصدار شتاء ’٢٧'
        : 'WINTER ’27 EDITION'
      : rawMicroTag
    : undefined;
  const isSoldOut = product.inStock === false;

  const handleQuickSize = (e: React.MouseEvent, size: SizeOption) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id, color.id, size, 1);
    setJustAdded(size);
    setTimeout(() => {
      setJustAdded(null);
      setQuickAddOpen(false);
    }, 850);
  };

  // =========================================================================
  // MLAMEH VIEW 3 / PDP 6-COL GARMENT STUDY (museum-matted print + price + `+`)
  // =========================================================================
  if (zaraMinimal) {
    return (
      <article
        className="group relative flex flex-col items-center text-center"
        onMouseLeave={() => setQuickAddOpen(false)}
      >
        <div
          className={`relative aspect-[3/4] w-full overflow-hidden transition-colors ${
            isShowingStudio
              ? 'bg-[#FFFFFF] ring-1 ring-[#191613]/[0.07]'
              : 'bg-[#EFECE4]'
          }`}
        >
          <Link to={`/product/${product.slug}?color=${color.id}`} className="block w-full h-full">
            <ProgressiveImage
              src={primaryImage}
              alt={title}
              priority={priorityImage}
              targetWidth={380}
              sizes="(max-width: 640px) 50vw, 17vw"
              placeholderTone={isShowingStudio ? 'white' : 'light'}
              fallbackSrc="/images/opt/mlameh-orig-velvet-jacket.webp"
              className={`w-full h-full ${
                isShowingStudio ? 'object-contain p-3 sm:p-4' : 'object-cover object-top'
              } transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
            />
          </Link>

          {quickAddOpen && !isSoldOut && (
            <div
              className="absolute inset-x-0 bottom-0 z-20 bg-[#F7F4EE]/96 backdrop-blur-md border-t border-[#191613]/15 p-2.5 animate-fade-in"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[8.5px] font-display font-medium tracking-[0.16em] uppercase text-[#6A6258]">
                  {justAdded ? t.pdp.addedToBasket : t.plp.selectSize}
                </span>
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="text-[10px] text-[#6A6258] hover:text-[#191613] cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {product.sizes.slice(0, 6).map((size) => {
                  const oos = color.outOfStockSizes?.includes(size);
                  const added = justAdded === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={oos}
                      onClick={(e) => handleQuickSize(e, size)}
                      className={`py-1 text-[9.5px] font-display uppercase border transition-colors ${
                        added
                          ? 'bg-[#4A0E12] text-[#F7F4EE] border-[#4A0E12]'
                          : oos
                          ? 'border-[#191613]/10 text-[#191613]/25 line-through cursor-not-allowed'
                          : 'border-[#191613]/15 bg-[#FBF9F5] hover:bg-[#191613] hover:text-[#F7F4EE] cursor-pointer'
                      }`}
                    >
                      {added ? <Check className="w-3 h-3 mx-auto" /> : size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Centered editorial price + whisper-thin `+` trigger directly beneath */}
        <div className="pt-3 pb-2 flex flex-col items-center gap-1">
          <Link
            to={`/product/${product.slug}?color=${color.id}`}
            className="text-[10.5px] font-display font-normal tracking-[0.06em] text-[#191613] hover:text-[#4A0E12] transition-colors"
            title={title}
          >
            {formatPrice(product.price)}
          </Link>
          {!isSoldOut && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickAddOpen((v) => !v);
              }}
              className="w-6 h-6 inline-flex items-center justify-center text-[#8A8177] hover:text-[#4A0E12] transition-colors cursor-pointer"
              aria-label={`Quick add ${title}`}
              title={t.plp.quickAdd}
            >
              <Plus className="w-3.5 h-3.5 stroke-[1.25]" />
            </button>
          )}
        </div>
      </article>
    );
  }

  if (minimal) {
    return (
      <article>
        <Link
          to={`/product/${product.slug}?color=${color.id}`}
          className="group block text-[#191613] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A0E12]"
        >
          <div className={`aspect-[4/5] overflow-hidden bg-[#EFECE4] ${editorialImageAspects[imageAspect]}`}>
            <ProgressiveImage
              src={primaryImage}
              alt=""
              targetWidth={compact ? 560 : 960}
              sizes={compact ? '(max-width: 767px) 50vw, 25vw' : '(max-width: 767px) 100vw, 50vw'}
              fallbackSrc={color.images[1]}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="pt-2 sm:pt-2.5">
            <span className="block text-[13px] leading-snug underline-offset-4 group-hover:underline sm:text-sm">
              {title}
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-[#6A6258] sm:text-xs">{formatPrice(product.price)}</span>
          </div>
        </Link>
      </article>
    );
  }

  // =========================================================================
  // CAIRO MODERNIST EDITORIAL CARD (VIEW 1 lookbook & VIEW 2 4-col grid)
  // =========================================================================
  return (
    <article
      className={`group relative flex flex-col bg-transparent ${
        editorialSpread ? 'max-w-[560px] mx-auto w-full' : ''
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setQuickAddOpen(false);
      }}
    >
      {/* 3:4 Portrait Studio Photo Frame — zero floating chrome over photography */}
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden transition-colors ${
          isShowingStudio
            ? 'bg-[#FFFFFF] ring-1 ring-[#191613]/[0.07]'
            : 'bg-[#EFECE4]'
        }`}
      >
        <Link to={`/product/${product.slug}?color=${color.id}`} className="block w-full h-full">
          <ProgressiveImage
            src={displaySrc}
            alt={title}
            targetWidth={editorialSpread ? 880 : compact ? 360 : 560}
            sizes={
              editorialSpread
                ? '(max-width: 640px) 100vw, 560px'
                : compact
                ? '(max-width: 640px) 50vw, 17vw'
                : '(max-width: 640px) 50vw, 25vw'
            }
            placeholderTone={isShowingStudio ? 'white' : 'light'}
            fallbackSrc="/images/opt/mlameh-orig-velvet-jacket.webp"
            className={`w-full h-full ${
              isShowingStudio ? 'object-contain p-4' : 'object-cover object-top'
            } transition-transform duration-1000 ease-out group-hover:scale-[1.03] ${
              isSoldOut ? 'opacity-70' : ''
            }`}
          />
        </Link>

        {/* Quiet Editorial Eyebrow (top-left only when Sold Out) */}
        {isSoldOut && (
          <span className="absolute top-3 start-3 bg-[#191613]/85 text-[#F7F4EE] px-2 py-[3px] text-[8px] font-display font-medium tracking-[0.18em] uppercase pointer-events-none">
            {lang === 'ar' ? 'نفد المخزون' : 'SOLD OUT'}
          </span>
        )}

        {/* Inline Quick-Add Size Strip triggered by clean `+` in caption */}
        {quickAddOpen && (
          <div
            className="absolute inset-x-0 bottom-0 z-20 bg-[#F7F4EE]/96 backdrop-blur-md border-t border-[#191613]/15 p-3 animate-fade-in"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] font-display font-medium tracking-[0.18em] uppercase text-[#6A6258]">
                {justAdded ? t.pdp.addedToBasket : t.plp.selectSize}
              </span>
              <button
                type="button"
                onClick={() => setQuickAddOpen(false)}
                className="text-[10px] text-[#6A6258] hover:text-[#191613] cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
              {product.sizes.slice(0, 6).map((size) => {
                const oos = color.outOfStockSizes?.includes(size);
                const added = justAdded === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={oos}
                    onClick={(e) => handleQuickSize(e, size)}
                    className={`py-1.5 text-[10px] font-display font-medium tracking-[0.08em] uppercase border transition-colors ${
                      added
                        ? 'bg-[#4A0E12] text-[#F7F4EE] border-[#4A0E12]'
                        : oos
                        ? 'border-[#191613]/10 text-[#191613]/25 line-through cursor-not-allowed'
                        : 'border-[#191613]/15 bg-[#FBF9F5] hover:border-[#191613] hover:bg-[#191613] hover:text-[#F7F4EE] cursor-pointer'
                    }`}
                  >
                    {added ? <Check className="w-3 h-3 mx-auto" /> : size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Cairo Editorial Caption Block: Quiet Typography Left + Thin `+` & Bookmark Right */}
      <div className={`pt-3.5 pb-2 px-0.5 flex items-start justify-between gap-2 ${compact ? 'text-[10px]' : ''}`}>
        <div className="min-w-0 flex-1 flex flex-col gap-1">
          {(product.isNew || microTag) && (
            <span className="text-[8.5px] font-display font-medium tracking-[0.2em] uppercase text-[#9E825B] truncate">
              {product.isNew ? (lang === 'ar' ? 'جديد' : 'NEW') : microTag}
            </span>
          )}

          <Link
            to={`/product/${product.slug}?color=${color.id}`}
            className={`font-display font-normal tracking-[0.08em] uppercase text-[#191613] truncate hover:text-[#4A0E12] transition-colors ${
              editorialSpread ? 'text-[12px]' : 'text-[10.5px]'
            }`}
            title={title}
          >
            {title}
          </Link>

          <div className="flex items-baseline flex-wrap gap-2">
            {product.originalPrice ? (
              <>
                <span className="text-[11px] font-display font-medium tracking-[0.04em] text-[#4A0E12]">
                  {formatPrice(product.price)}
                </span>
                <span className="text-[10px] font-display text-[#8A8177] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              </>
            ) : (
              <span className="text-[11px] font-display font-normal tracking-[0.04em] text-[#6A6258]">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {product.colors.length > 1 && !compact && (
            <div className="flex items-center gap-1.5 mt-1">
              {product.colors.slice(0, 5).map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  title={(lang === 'ar' && c.nameAr) ? c.nameAr : c.name}
                  className={`w-[9px] h-[9px] rounded-full border transition-all cursor-pointer ${
                    idx === selectedColorIdx
                      ? 'border-[#191613] ring-1 ring-[#191613] ring-offset-1 ring-offset-[#F7F4EE]'
                      : 'border-[#191613]/20'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  aria-label={c.name}
                />
              ))}
              {product.colors.length > 5 && (
                <span className="text-[8.5px] font-display text-[#8A8177]">+{product.colors.length - 5}</span>
              )}
            </div>
          )}
        </div>

        {/* Whisper-Thin `+` Quick Add + Quiet Bookmark in Caption Corner */}
        <div className="flex items-center gap-1 shrink-0 -me-1">
          {!isSoldOut && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickAddOpen((v) => !v);
              }}
              className="w-7 h-7 inline-flex items-center justify-center text-[#191613]/65 hover:text-[#4A0E12] hover:bg-[#191613]/5 transition-colors cursor-pointer"
              aria-label={t.plp.quickAdd}
              title={t.plp.quickAdd}
            >
              <Plus className="w-3.5 h-3.5 stroke-[1.35]" />
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleSaved(product.id);
            }}
            className="w-7 h-7 inline-flex items-center justify-center text-[#191613]/65 hover:text-[#4A0E12] hover:bg-[#191613]/5 transition-colors cursor-pointer"
            aria-label={t.nav.saved}
            title={t.nav.saved}
          >
            <Bookmark className={`w-3.5 h-3.5 stroke-[1.35] ${saved ? 'fill-[#4A0E12] text-[#4A0E12]' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
};
