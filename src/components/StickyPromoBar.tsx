import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * Exact Bershka sticky bottom promo strip — shown strictly on Catalog / PLP pages
 * (leaving the Homepage 100% pure and edge-to-edge, matching bershka.com/eg/h-woman.html),
 * styled with Mlameh's signature deep burgundy (#4A0E12).
 */
export const StickyPromoBar: React.FC = () => {
  const { t } = useStore();
  const location = useLocation();
  const [dismissed, setDismissed] = useState(false);

  const isPlp = location.pathname.startsWith('/collection');
  if (dismissed || !isPlp) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 h-[34px] bg-[#4A0E12] text-[#F3E8DC] border-t border-black/20 flex items-center justify-center px-10 select-none">
      <div className="flex items-center gap-3 text-[10px] sm:text-[11px] font-display font-bold tracking-[0.08em] uppercase truncate">
        <span className="truncate">{t.promoBar.text}</span>
        <Link
          to="/collection/winter-27"
          className="underline underline-offset-4 text-white hover:text-[#F3E8DC] shrink-0"
        >
          {t.promoBar.cta}
        </Link>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="absolute end-3 p-1 text-[#F3E8DC]/75 hover:text-white cursor-pointer"
        aria-label="Dismiss promotion banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
