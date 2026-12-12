import React, { useState } from 'react';
import { MessageSquare, X, Phone, MapPin, Send } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ModalPortal } from './ModalPortal';
import { BrandText } from './MlamehLogo';

/**
 * Understated Monochrome Luxury Concierge modal:
 * - On desktop (lg+), opened directly from Zara's right-edge `HELP` stack across every page (zero floating box!).
 * - On mobile inner pages (<lg), exposes a compact monochrome concierge trigger.
 */
export const WhatsAppPill: React.FC = () => {
  const { lang, isConciergeOpen, setIsConciergeOpen } = useStore();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSent(true);
    setTimeout(() => {
      setMessage('');
      setSent(false);
    }, 2800);
  };

  return (
    <>
      {!isHome && !location.pathname.startsWith('/product/') && !location.pathname.startsWith('/collection/') && (
        <div className="lg:hidden fixed bottom-4 end-3 z-[31]">
          <button
            type="button"
            onClick={() => setIsConciergeOpen(true)}
            className="h-[40px] w-[40px] bg-[#191613]/92 hover:bg-[#4A0E12] backdrop-blur-md text-[#F7F4EE] border border-[#D3BA95]/35 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
            aria-label="Contact Private Concierge"
          >
            <MessageSquare className="w-3.5 h-3.5 stroke-[1.4] text-[#D3BA95]" />
          </button>
        </div>
      )}

      <ModalPortal isOpen={isConciergeOpen} onClose={() => setIsConciergeOpen(false)}>
        <div
          className="fixed inset-0 z-50 flex items-end justify-end p-4 sm:p-6 touch-none"
          role="dialog"
          aria-modal="true"
          aria-label="Private Concierge"
        >
          <div
            className="fixed inset-0 bg-[#191613]/45 backdrop-blur-[2px] touch-none"
            onClick={() => setIsConciergeOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[350px] bg-[#F7F4EE] border border-[#191613]/15 shadow-2xl animate-fade-in touch-auto">
            <div className="bg-[#191613] text-[#F7F4EE] px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[9px] font-display font-medium tracking-[0.22em] uppercase text-[#D3BA95] flex items-center gap-1.5">
                  <BrandText text={lang === 'ar' ? 'دار ملامح · القاهرة' : 'MAISON MLAMEH · CAIRO'} tone="gold" />
                </p>
                <p className="font-serif-luxury text-[20px] font-light leading-tight mt-0.5">
                  {lang === 'ar' ? 'الكونسيرج الخاص' : 'Private Concierge'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsConciergeOpen(false)}
                className="p-1.5 text-[#F7F4EE]/70 hover:text-[#F7F4EE] cursor-pointer"
                aria-label="Close concierge"
              >
                <X className="w-4 h-4 stroke-[1.4]" />
              </button>
            </div>

            <div className="p-5 space-y-4 bg-[#F7F4EE]">
              <p className="text-[12px] text-[#6A6258] leading-relaxed">
                {lang === 'ar'
                  ? 'فريق التنسيق الشخصي في القاهرة جاهز لمساعدتكِ في اختيار المقاس المناسب (S–XXXL)، حجز موعد في البوتيك، أو الاستفسار عن توفر القطع.'
                  : 'Our Cairo styling advisors are available for S–XXXL sizing guidance, private boutique appointments across 11 Egypt locations, and order care.'}
              </p>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href="tel:01129946855"
                  className="bg-[#FBF9F5] border border-[#191613]/15 hover:border-[#4A0E12] px-3 py-2.5 text-[9.5px] font-display font-medium tracking-[0.14em] uppercase flex items-center gap-2 transition-colors text-[#191613]"
                >
                  <Phone className="w-3.5 h-3.5 stroke-[1.4] text-[#4A0E12]" />
                  <span>01129946855</span>
                </a>
                <Link
                  to="/branches"
                  onClick={() => setIsConciergeOpen(false)}
                  className="bg-[#FBF9F5] border border-[#191613]/15 hover:border-[#4A0E12] px-3 py-2.5 text-[9.5px] font-display font-medium tracking-[0.14em] uppercase flex items-center gap-2 transition-colors text-[#191613]"
                >
                  <MapPin className="w-3.5 h-3.5 stroke-[1.4] text-[#4A0E12]" />
                  <span>{lang === 'ar' ? '١١ بوتيكاً' : '11 BOUTIQUES'}</span>
                </Link>
              </div>

              {sent ? (
                <div className="bg-[#191613] text-[#F7F4EE] p-3.5 text-[10px] font-display font-medium uppercase tracking-[0.14em]">
                  {lang === 'ar'
                    ? 'تم استلام رسالتكِ — ستتواصل معكِ منسقة القاهرة قريباً.'
                    : 'MESSAGE RECEIVED — A CAIRO ADVISOR WILL REPLY SHORTLY.'}
                </div>
              ) : (
                <form onSubmit={handleSend} className="flex gap-1.5">
                  <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={lang === 'ar' ? 'اكتبي استفساركِ هنا...' : 'Write to your stylist...'}
                    className="flex-1 min-w-0 bg-[#FBF9F5] border border-[#191613]/20 focus:border-[#4A0E12] px-3 py-2.5 text-[11px] outline-none placeholder:text-[#8A8177] text-[#191613]"
                  />
                  <button
                    type="submit"
                    className="bg-[#191613] hover:bg-[#4A0E12] text-[#F7F4EE] px-3.5 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Send message"
                  >
                    <Send className="w-3.5 h-3.5 stroke-[1.4]" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </ModalPortal>
    </>
  );
};
