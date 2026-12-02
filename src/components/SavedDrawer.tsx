import React from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ModalPortal } from './ModalPortal';

export const SavedDrawer: React.FC = () => {
  const {
    getProductById,
    lang,
    t,
    savedIds,
    toggleSaved,
    addToCart,
    isSavedOpen,
    setIsSavedOpen,
    setIsBasketOpen,
    formatPrice,
  } = useStore();

  const products = savedIds.map((id) => getProductById(id)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <ModalPortal isOpen={isSavedOpen} onClose={() => setIsSavedOpen(false)}>
      <div
        className="fixed inset-0 z-50 flex justify-end touch-none"
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.saved}
      >
        <div
          className="fixed inset-0 bg-[#141210]/45 backdrop-blur-[3px] touch-none"
          onClick={() => setIsSavedOpen(false)}
        />
        <aside className="relative z-10 w-full max-w-[400px] bg-[#FAF9F7] text-[#141210] h-[100dvh] flex flex-col border-s border-[#141210]/12 animate-slide-right touch-auto overscroll-contain">
        <div className="h-[56px] px-6 border-b border-[#141210]/12 flex items-center justify-between">
          <h2 className="text-[10.5px] font-display font-medium tracking-[0.2em] uppercase">
            {t.nav.saved} ({products.length})
          </h2>
          <button
            type="button"
            onClick={() => setIsSavedOpen(false)}
            className="p-1.5 hover:bg-[#141210]/5 cursor-pointer"
            aria-label="Close saved"
          >
            <X className="w-[18px] h-[18px] stroke-[1.4]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {products.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <p className="text-[12px] font-display font-bold tracking-[0.08em] uppercase">
                {lang === 'ar' ? 'لا توجد قطع محفوظة بعد' : 'NO SAVED ITEMS YET'}
              </p>
              <p className="text-[11px] text-[#757575] mt-2">
                {lang === 'ar'
                  ? 'اضغطي على علامة الحفظ في أي قطعة لإضافتها هنا.'
                  : 'Tap the bookmark icon on any piece to curate your edit.'}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-black/10">
              {products.map((product) => {
                const title = (lang === 'ar' && product.titleAr) ? product.titleAr : product.title;
                const firstColor = product.colors[0];
                const defaultSize = product.sizes.includes('M') ? 'M' : product.sizes[0] || 'ONE SIZE';
                return (
                  <li key={product.id} className="py-4 flex gap-3.5">
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={() => setIsSavedOpen(false)}
                      className="w-[74px] aspect-[3/4] bg-[#F7F7F7] shrink-0 overflow-hidden"
                    >
                      <img
                        src={firstColor.images[0]}
                        alt={title}
                        className="w-full h-full object-cover object-top"
                      />
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${product.slug}`}
                            onClick={() => setIsSavedOpen(false)}
                            className="text-[11px] font-display font-bold tracking-[0.04em] uppercase hover:underline"
                          >
                            {title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleSaved(product.id)}
                            className="text-[#757575] hover:text-black p-0.5 cursor-pointer"
                            aria-label="Remove saved"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[12px] font-display font-bold mt-1">{formatPrice(product.price)}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          addToCart(product.id, firstColor.id, defaultSize, 1);
                          setIsSavedOpen(false);
                          setIsBasketOpen(true);
                        }}
                        className="mt-2 w-full py-2 bg-black hover:bg-[#4A0E12] text-white text-[10px] font-display font-bold tracking-[0.08em] uppercase inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>
                          {lang === 'ar'
                            ? `أضيفي للسلة (${defaultSize})`
                            : `MOVE TO BASKET (${defaultSize})`}
                        </span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        </aside>
      </div>
    </ModalPortal>
  );
};
