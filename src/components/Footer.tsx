import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Globe, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MlamehLogo, BrandText } from './MlamehLogo';

export const Footer: React.FC = () => {
  const { lang, toggleLang, t, setIsAccountOpen, showToast } = useStore();
  const location = useLocation();

  const breadcrumbSegment =
    location.pathname === '/'
      ? 'HOME'
      : location.pathname.replace(/^\//, '').replace(/\//g, ' / ').toUpperCase();

  const socialItems = [
    { label: 'INSTAGRAM', href: 'https://www.instagram.com/mlamehfashioneg/' },
    { label: 'FACEBOOK', href: 'https://www.facebook.com/mlamehfashion' },
    { label: 'TIKTOK', href: 'https://www.tiktok.com/@mlameh_fashion' },
    { label: 'PINTEREST', href: 'https://www.pinterest.com/mlamehfashioneg/' },
    { label: 'YOUTUBE', href: 'https://www.youtube.com/@Mlameh' },
  ];

  return (
    <footer className="relative z-10 bg-[#F7F4EE] border-t border-[#191613]/10 pt-16 pb-20 px-5 sm:px-10 lg:pe-[168px] text-[#191613]">
      <div className="max-w-[1440px] mx-auto">
        {/* Single-Row Editorial Social Bar */}
        <div className="flex items-center justify-center flex-wrap gap-x-7 gap-y-3 pb-14 border-b border-[#191613]/10">
          {socialItems.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="text-[9.5px] font-display font-medium tracking-[0.2em] uppercase text-[#6A6258] hover:text-[#4A0E12] transition-colors"
            >
              {s.label}
            </a>
          ))}
        </div>

        {/* 4-Column Quiet Uppercase Directory */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 py-14">
          {/* Col 1: PRIVATE CONCIERGE */}
          <div className="space-y-3">
            <h3 className="text-[9.5px] font-display font-medium tracking-[0.22em] uppercase text-[#191613]">
              {t.footer.canWeHelp}
            </h3>
            <a
              href="tel:01129946855"
              className="inline-flex items-center gap-2 text-[10.5px] font-display font-normal tracking-[0.14em] uppercase text-[#191613] hover:text-[#4A0E12] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 stroke-[1.35] text-[#4A0E12]" />
              <span>01129946855</span>
            </a>
            <p className="text-[11px] text-[#6A6258] leading-relaxed">{t.footer.hours}</p>
          </div>

          {/* Col 2: CLIENT SERVICES */}
          <div className="space-y-2.5">
            <h3 className="text-[9.5px] font-display font-medium tracking-[0.22em] uppercase text-[#191613]">
              {t.footer.help}
            </h3>
            <ul className="space-y-2 text-[10.5px] font-display tracking-[0.06em] text-[#6A6258]">
              <li>
                <Link to="/branches#shipping" className="hover:text-[#4A0E12] transition-colors">
                  {lang === 'ar' ? 'الشحن داخل مصر (٤–٧ أيام)' : 'Egypt Delivery (4–7 Days)'}
                </Link>
              </li>
              <li>
                <Link to="/branches#returns" className="hover:text-[#4A0E12] transition-colors">
                  {lang === 'ar' ? 'الاستبدال والاسترجاع (١٤ يوماً)' : '14-Day Returns & Exchanges'}
                </Link>
              </li>
              <li>
                <Link to="/branches" className="hover:text-[#4A0E12] transition-colors">
                  {lang === 'ar' ? 'بوتيكاتنا الـ ١١ في مصر' : 'Our 11 Egypt Boutiques'}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsAccountOpen(true)}
                  className="hover:text-[#4A0E12] transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? 'تتبع طلبي' : 'Order Tracking'}
                </button>
              </li>
              <li>
                <Link to="/branches#faqs" className="hover:text-[#4A0E12] transition-colors">
                  {lang === 'ar' ? 'الأسئلة الشائعة والمقاسات' : 'FAQs & Size Guide (S–XXXL)'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: THE MAISON */}
          <div className="space-y-2.5">
            <h3 className="text-[9.5px] font-display font-medium tracking-[0.22em] uppercase text-[#191613]">
              {t.footer.weAreMlameh}
            </h3>
            <ul className="space-y-2 text-[10.5px] font-display tracking-[0.06em] text-[#6A6258]">
              <li>
                <Link to="/branches" className="hover:text-[#4A0E12] transition-colors inline-flex items-center">
                  <BrandText text={lang === 'ar' ? 'عن دار ملامح القاهرة' : 'The House of Mlameh'} tone="muted" />
                </Link>
              </li>
              <li>
                <Link to="/collection/modest" className="hover:text-[#4A0E12] transition-colors">
                  {lang === 'ar' ? 'فلسفة الأزياء المحتشمة' : 'Architectural Modesty'}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      lang === 'ar'
                        ? 'للتوظيف تواصلي مع أتيليه القاهرة عبر 01129946855'
                        : 'CAREERS: CONTACT CAIRO ATELIER AT 01129946855'
                    )
                  }
                  className="hover:text-[#4A0E12] transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? 'الوظائف' : 'Atelier Careers'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: COLLECTIONS */}
          <div className="space-y-2.5">
            <h3 className="text-[9.5px] font-display font-medium tracking-[0.22em] uppercase text-[#191613]">
              {t.footer.interestedIn}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10.5px] font-display tracking-[0.06em] text-[#6A6258]">
              {[
                { label: lang === 'ar' ? 'شتاء ’٢٧' : 'Winter ’27', to: '/collection/winter-27' },
                { label: lang === 'ar' ? 'جواكيت' : 'Jackets', to: '/collection/jackets' },
                { label: lang === 'ar' ? 'معاطف' : 'Trench & Coats', to: '/collection/coats' },
                { label: lang === 'ar' ? 'فساتين' : 'Dresses', to: '/collection/dresses' },
                { label: lang === 'ar' ? 'بناطيل' : 'Trousers', to: '/collection/pants' },
                { label: lang === 'ar' ? 'الأرشيف' : 'Private Archive', to: '/collection/sale' },
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-[#4A0E12] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Breadcrumb + Locale Bar */}
        <div className="border-t border-[#191613]/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[9px] font-display tracking-[0.18em] uppercase text-[#8A8177]">
          <p className="truncate max-w-full flex items-center gap-1.5">
            <BrandText text={`MAISON MLAMEH / ${breadcrumbSegment}`} tone="subtle" />
          </p>

          <div className="flex items-center gap-5 text-[#191613]">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 hover:text-[#4A0E12] transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 stroke-[1.35]" />
              <span>{lang === 'en' ? 'EGYPT (EGP) · EN · العربية' : 'مصر (ج.م) · العربية · EN'}</span>
            </button>
            <span className="text-[#8A8177] inline-flex items-center">
              <BrandText text={t.footer.copyright} tone="subtle" />
            </span>
          </div>
        </div>

        {/* Official Original English MLAMEH Centered Sign-Off + Cairo Bilingual Anchor */}
        <div className="pt-14 flex flex-col items-center justify-center gap-3">
          <Link to="/" className="hover:opacity-70 transition-opacity">
            <MlamehLogo tone="dark" className="h-[22px] sm:h-[26px] w-auto" />
          </Link>
          <span className="w-8 h-[1px] bg-[#4A0E12]/60" />
          <div className="flex items-center gap-2.5 text-[8.5px] font-display font-light tracking-[0.42em] uppercase text-[#8A8177]">
            <span>CAIRO</span>
            <span className="text-[#B89B72]">·</span>
            <span className="font-arabic-serif text-[12px] tracking-normal normal-case text-[#9E825B]" dir="rtl">
              القاهرة
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
