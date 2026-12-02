import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_LOOKS } from '../data/looks';
import { ProgressiveImage } from './ProgressiveImage';
import { ModalPortal } from './ModalPortal';
import type { SizeOption } from '../types/store';

export const LookModal: React.FC = () => {
  const { activeLookId, setActiveLookId, getProductsForStyle, lang, addToCart, setIsBasketOpen, formatPrice } =
    useStore();
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SizeOption>>({});

  const look = activeLookId ? EDITORIAL_LOOKS.find((l) => l.id === activeLookId) : null;
  const items = look ? getProductsForStyle(look.style, 4) : [];

  return (
    <ModalPortal isOpen={Boolean(look)} onClose={() => setActiveLookId(null)}>
      {look && (
        <div
          className="fixed inset-0 z-50 flex justify-end touch-none"
          role="dialog"
          aria-modal="true"
          aria-label={look.label}
        >
          <div
            className="fixed inset-0 bg-[#141210]/50 backdrop-blur-[3px] touch-none"
            onClick={() => setActiveLookId(null)}
          />
          <aside className="relative z-10 w-full max-w-[460px] bg-[#FAF9F7] text-[#141210] h-[100dvh] flex flex-col border-s border-[#141210]/12 animate-slide-right touch-auto overscroll-contain">
        <div className="h-[58px] px-6 border-b border-[#141210]/12 flex items-center justify-between shrink-0">
          <div>
            <p className="text-[9px] font-display font-medium tracking-[0.22em] uppercase text-[#4A0E12]">
              {lang === 'ar' ? 'إطلالة مختارة' : 'THE SILHOUETTE'}
            </p>
            <h2 className="font-serif-luxury text-[22px] font-light leading-tight">
              {lang === 'ar' ? look.labelAr : look.label.charAt(0) + look.label.slice(1).toLowerCase()}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveLookId(null)}
            className="p-1.5 hover:bg-[#141210]/5 cursor-pointer"
            aria-label="Close look"
          >
            <X className="w-[18px] h-[18px] stroke-[1.4]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="relative aspect-[4/3] bg-[#FFFFFF] border-b border-[#141210]/10 overflow-hidden p-3">
            <img src={look.image} alt={look.label} className="w-full h-full object-contain" />
          </div>
          <div className="px-6 pt-4 pb-2 border-b border-[#141210]/8">
            <p className="text-[12px] text-[#6E6860] leading-relaxed">
              {lang === 'ar' ? look.subtitleAr : look.subtitle}
            </p>
          </div>

          <div className="p-6 divide-y divide-[#141210]/10">
            {items.map((product) => {
              const fallbackSize = product.sizes.includes('M') ? 'M' : product.sizes[0] || 'ONE SIZE';
              const chosenSize = selectedSizes[product.id] || fallbackSize;
              const title = (lang === 'ar' && product.titleAr) ? product.titleAr : product.title;
              return (
                <div key={product.id} className="py-4 flex gap-4">
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={() => setActiveLookId(null)}
                      className="w-[84px] aspect-[3/4] bg-[#F2EFEA] shrink-0 overflow-hidden"
                    >
                      <ProgressiveImage
                        src={product.colors[0].images[0]}
                        alt={title}
                        targetWidth={240}
                        sizes="84px"
                        showBrandMark={false}
                        className="w-full h-full object-cover object-top"
                      />
                    </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={() => setActiveLookId(null)}
                        className="text-[11px] font-display font-medium tracking-[0.08em] uppercase hover:opacity-65 transition-opacity"
                      >
                        {title}
                      </Link>
                      <p className="text-[11.5px] font-display text-[#6E6860] mt-0.5">{formatPrice(product.price)}</p>
                    </div>

                    <div className="mt-2.5 space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {product.sizes.slice(0, 6).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setSelectedSizes((prev) => ({ ...prev, [product.id]: s }))}
                            className={`px-2 py-0.5 text-[9.5px] font-display font-medium border cursor-pointer transition-colors ${
                              chosenSize === s
                                ? 'border-[#141210] bg-[#141210] text-[#FAF9F7]'
                                : 'border-[#141210]/15 bg-white hover:border-[#141210]'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(product.id, product.colors[0].id, chosenSize, 1);
                          setActiveLookId(null);
                          setIsBasketOpen(true);
                        }}
                        className="w-full py-2.5 bg-[#141210] hover:bg-[#4A0E12] text-[#FAF9F7] text-[9.5px] font-display font-medium tracking-[0.18em] uppercase inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3 stroke-[1.4]" />
                        <span>{lang === 'ar' ? `أضيفي للحقيبة (${chosenSize})` : `ADD TO BAG (${chosenSize})`}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
          </aside>
        </div>
      )}
    </ModalPortal>
  );
};
