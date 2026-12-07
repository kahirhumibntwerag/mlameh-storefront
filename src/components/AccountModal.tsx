import React, { useState } from 'react';
import { X, Package, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { ModalPortal } from './ModalPortal';
import { BrandText } from './MlamehLogo';

export const AccountModal: React.FC = () => {
  const { isAccountOpen, setIsAccountOpen, lang, user, loginUser, logoutUser, orders, formatPrice } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = name.trim() || email.split('@')[0] || 'Mlameh Guest';
    loginUser(displayName, email, phone);
    setIsAccountOpen(false);
  };

  return (
    <ModalPortal isOpen={isAccountOpen} onClose={() => setIsAccountOpen(false)}>
      <div
        className="fixed inset-0 z-50 flex justify-end touch-none"
        role="dialog"
        aria-modal="true"
        aria-label="Account"
      >
        <div
          className="fixed inset-0 bg-[#141210]/45 backdrop-blur-[3px] touch-none"
          onClick={() => setIsAccountOpen(false)}
        />
        <aside className="relative z-10 w-full max-w-[420px] bg-[#FAF9F7] text-[#141210] h-[100dvh] flex flex-col border-s border-[#141210]/12 animate-slide-right touch-auto overscroll-contain">
        <div className="h-[56px] px-6 border-b border-[#141210]/12 flex items-center justify-between">
          <h2 className="text-[10.5px] font-display font-medium tracking-[0.2em] uppercase">
            {user.loggedIn
              ? lang === 'ar'
                ? 'حسابي في دار ملامح'
                : 'MAISON ACCOUNT'
              : lang === 'ar'
              ? 'تسجيل الدخول'
              : 'ACCOUNT / JOIN THE CIRCLE'}
          </h2>
          <button
            type="button"
            onClick={() => setIsAccountOpen(false)}
            className="p-1.5 hover:bg-[#141210]/5 cursor-pointer"
            aria-label="Close account"
          >
            <X className="w-[18px] h-[18px] stroke-[1.4]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <Link
            to="/try-ons"
            onClick={() => setIsAccountOpen(false)}
            className="mb-5 inline-flex min-h-11 w-full items-center border-b border-[#141210]/12 text-sm text-[#4A0E12] underline underline-offset-4"
          >
            {lang === 'ar' ? 'تجاربي الافتراضية' : 'My Try-Ons'}
          </Link>
          {user.loggedIn ? (
            <div className="space-y-6">
              <div className="border border-[#141210]/15 p-4 bg-[#FAF9F7]">
                <p className="text-[10px] font-display font-medium tracking-[0.16em] uppercase text-[#4A0E12] flex items-center">
                  <BrandText text="MLAMEH CIRCLE MEMBER" tone="oxblood" />
                </p>
                <p className="text-[15px] font-display font-extrabold uppercase mt-1">{user.name}</p>
                <p className="text-[12px] text-[#757575]">{user.email}</p>
                {user.phone && <p className="text-[11px] text-[#757575] mt-0.5">{user.phone}</p>}
              </div>

              <div>
                <h3 className="text-[11px] font-display font-bold tracking-[0.08em] uppercase pb-2 border-b border-black/15 flex items-center gap-2">
                  <Package className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'ar' ? 'طلباتي' : 'RECENT ORDERS'} ({orders.length})
                  </span>
                </h3>
                {orders.length === 0 ? (
                  <p className="text-[11px] text-[#757575] py-6">
                    {lang === 'ar' ? 'لم تقومي بأي طلبات بعد.' : 'You have not placed any orders yet.'}
                  </p>
                ) : (
                  <div className="divide-y divide-black/10 mt-2">
                    {orders.map((o) => (
                      <div key={o.orderNumber} className="py-3 text-[11px] font-display space-y-1">
                        <div className="flex justify-between font-bold">
                          <span>{o.orderNumber}</span>
                          <span>{formatPrice(o.total)}</span>
                        </div>
                        <p className="text-[10px] text-[#757575]">
                          {o.date} · {o.itemsCount} items · {o.paymentMethod}
                        </p>
                        <p className="text-[10px] font-bold text-[#4A0E12] uppercase">{o.status}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={logoutUser}
                className="w-full py-3 border border-black text-[11px] font-display font-bold tracking-[0.1em] uppercase hover:bg-black hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'تسجيل الخروج' : 'SIGN OUT'}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 border border-black">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`py-2.5 text-[11px] font-display font-bold tracking-[0.08em] uppercase cursor-pointer ${
                    mode === 'login' ? 'bg-black text-white' : 'bg-white text-black'
                  }`}
                >
                  {lang === 'ar' ? 'دخول' : 'LOG IN'}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`py-2.5 text-[11px] font-display font-bold tracking-[0.08em] uppercase cursor-pointer ${
                    mode === 'register' ? 'bg-black text-white' : 'bg-white text-black'
                  }`}
                >
                  {lang === 'ar' ? 'حساب جديد' : 'REGISTER'}
                </button>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-[10px] font-display font-bold tracking-[0.08em] uppercase mb-1">
                    {lang === 'ar' ? 'الاسم الكامل' : 'FULL NAME'}
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === 'ar' ? 'الاسم' : 'Your full name'}
                    className="w-full border border-black/30 focus:border-black px-3 py-2.5 text-[12px] outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-display font-bold tracking-[0.08em] uppercase mb-1">
                  {lang === 'ar' ? 'البريد الإلكتروني' : 'EMAIL ADDRESS'}
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full border border-black/30 focus:border-black px-3 py-2.5 text-[12px] outline-none"
                />
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-[10px] font-display font-bold tracking-[0.08em] uppercase mb-1">
                    {lang === 'ar' ? 'رقم الواتساب / الهاتف' : 'EGYPT MOBILE / WHATSAPP'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full border border-black/30 focus:border-black px-3 py-2.5 text-[12px] outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-display font-bold tracking-[0.08em] uppercase mb-1">
                  {lang === 'ar' ? 'كلمة المرور' : 'PASSWORD'}
                </label>
                <input
                  required
                  type="password"
                  defaultValue="••••••••"
                  className="w-full border border-black/30 focus:border-black px-3 py-2.5 text-[12px] outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-black hover:bg-[#4A0E12] text-white text-[11px] font-display font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer"
              >
                {mode === 'login' ? (
                  lang === 'ar' ? 'تسجيل الدخول' : 'SIGN IN'
                ) : (
                  <span className="inline-flex items-center justify-center">
                    <BrandText
                      text={lang === 'ar' ? 'انضمي لدائرة ملامح' : 'JOIN THE MLAMEH CIRCLE'}
                      tone="white"
                    />
                  </span>
                )}
              </button>

              <p className="text-[10px] text-[#757575] leading-relaxed pt-2">
                {lang === 'ar'
                  ? 'بالتسجيل تحصلين على كود خصم ١٠٪ (MLAMEH10) ومتابعة فورية لطلباتكِ في جميع محافظات مصر.'
                  : 'Members get instant order tracking across Egypt, saved edits, and 10% welcome code MLAMEH10.'}
              </p>
            </form>
          )}
        </div>
        </aside>
      </div>
    </ModalPortal>
  );
};
