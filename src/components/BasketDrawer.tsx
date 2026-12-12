import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, CheckCircle2, ArrowLeft, Truck, Store, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EGYPT_GOVERNORATES, MLAMEH_BRANCHES } from '../data/branches';
import { ModalPortal } from './ModalPortal';
import { BrandText } from './MlamehLogo';
import type { OrderRecord } from '../types/store';

export const BasketDrawer: React.FC = () => {
  const {
    getProductById,
    addToCart, getCompleteLookProducts, ensureFullCatalog, fullCatalogLoaded, catalogError,
    lang,
    t,
    cart,
    cartCount,
    bogoEligibleCount,
    subtotal,
    bogoDiscount,
    promoCode,
    promoDiscount,
    shippingFee,
    grandTotal,
    updateQuantity,
    removeFromCart,
    applyPromoCode,
    isBasketOpen,
    setIsBasketOpen,
    placeOrder,
    user,
    formatPrice,
  } = useStore();

  React.useEffect(() => { ensureFullCatalog(); }, [ensureFullCatalog]);
  const first = cart.length ? getProductById(cart[0].productId) : undefined;
  const recommendations = first ? getCompleteLookProducts(first).filter(p => !cart.some(item => item.productId === p.id)).slice(0, 5) : [];
  const invalid = cart.some(item => {
    const product = getProductById(item.productId);
    const variant = product?.colors.find(c => c.id === item.colorId);
    return !product?.inStock || !variant || !product.sizes.includes(item.size) || variant.outOfStockSizes?.includes(item.size);
  });

  const [codeInput, setCodeInput] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [step, setStep] = useState<'basket' | 'checkout' | 'confirmed'>('basket');
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedBranchId, setSelectedBranchId] = useState(MLAMEH_BRANCHES[0].id);
  const [fullName, setFullName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [governorate, setGovernorate] = useState('Cairo');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery (COD)');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const handleClose = () => {
    setIsBasketOpen(false);
    setTimeout(() => {
      if (step === 'confirmed') setStep('basket');
    }, 250);
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(codeInput);
    setCodeFeedback(res);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const dest =
      fulfillment === 'pickup'
        ? `In-Store Pickup: ${MLAMEH_BRANCHES.find((b) => b.id === selectedBranchId)?.name || 'Madinaty'}`
        : `${governorate} — ${address || 'Cairo'}`;
    const rec = placeOrder(dest, paymentMethod);
    setConfirmedOrder(rec);
    setStep('confirmed');
  };

  return (
    <ModalPortal isOpen={isBasketOpen} onClose={handleClose}>
      <div
        className="fixed inset-0 z-50 flex justify-end touch-none"
        role="dialog"
        aria-modal="true"
        aria-label={t.basket.title}
      >
        <div
          className="fixed inset-0 bg-[#141210]/45 backdrop-blur-[3px] touch-none"
          onClick={handleClose}
        />

        <aside className="relative z-10 w-full max-w-[440px] bg-[#FAF9F7] text-[#141210] h-[100dvh] flex flex-col border-s border-[#141210]/12 animate-slide-right touch-auto overscroll-contain">
        {/* Header */}
        <div className="h-[56px] px-6 border-b border-[#141210]/12 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('basket')}
                className="p-1 hover:bg-[#141210]/5 cursor-pointer"
                aria-label="Back to bag"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.4]" />
              </button>
            )}
            <h2 className="text-[10.5px] font-display font-medium tracking-[0.2em] uppercase">
              {step === 'checkout'
                ? lang === 'ar'
                  ? 'إتمام الطلب'
                  : 'CHECKOUT'
                : step === 'confirmed'
                ? lang === 'ar'
                  ? 'تم تأكيد طلبكِ'
                  : 'ORDER CONFIRMED'
                : `${t.basket.title} (${cartCount})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 hover:bg-[#141210]/5 cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-[18px] h-[18px] stroke-[1.4]" />
          </button>
        </div>

        {/* SEASONAL PRIVILEGE BAR */}
        {step === 'basket' && bogoEligibleCount > 0 && (
          <div
            className={`px-6 py-2.5 text-[9.5px] font-display font-medium tracking-[0.14em] uppercase flex items-center gap-2 shrink-0 ${
              bogoDiscount > 0 ? 'bg-[#4A0E12] text-[#FAF9F7]' : 'bg-[#F2EFEA] text-[#141210] border-b border-[#141210]/10'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0 stroke-[1.4]" />
            <span>
              {bogoDiscount > 0
                ? `${t.basket.bogoActive} (-${formatPrice(bogoDiscount)})`
                : t.basket.bogoPrompt}
            </span>
          </div>
        )}

        {/* STEP 1: BASKET */}
        {step === 'basket' && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 no-scrollbar">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="text-[13px] font-display font-bold tracking-[0.08em] uppercase">
                    {t.basket.empty}
                  </p>
                  <p className="text-[12px] text-[#757575] mt-2 max-w-[260px] leading-relaxed">
                    {t.basket.emptySub}
                  </p>
                  <Link
                    to="/collection/winter-27"
                    onClick={handleClose}
                    className="mt-6 bg-black text-white px-6 py-3 text-[11px] font-display font-bold tracking-[0.1em] uppercase hover:bg-[#4A0E12] transition-colors"
                  >
                    {t.basket.continueShopping}
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-black/10">
                  {cart.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return fullCatalogLoaded ? <li key={JSON.stringify(item)} className="py-3 text-sm">
                      {lang === 'ar' ? 'القطعة غير متوفرة' : 'Item unavailable'} · <button className="underline" onClick={() => removeFromCart(item.productId, item.colorId, item.size)}>{t.basket.remove}</button>
                    </li> : null;
                    const color = product.colors.find((c) => c.id === item.colorId) || product.colors[0];
                    const title = (lang === 'ar' && product.titleAr) ? product.titleAr : product.title;
                    const sizesFor = (variant: typeof color) => product.inStock ? product.sizes.filter(size => !variant.outOfStockSizes?.includes(size)) : [];
                    const changeVariant = (colorId: string, size: string) => {
                      if (item.colorId === colorId && item.size === size) return;
                      removeFromCart(item.productId, item.colorId, item.size);
                      addToCart(item.productId, colorId, size, item.quantity);
                    };
                    return (
                      <li
                        key={`${item.productId}-${item.colorId}-${item.size}`}
                        className="py-4 flex gap-3.5"
                      >
                        <Link
                          to={`/product/${product.slug}?color=${color.id}`}
                          onClick={handleClose}
                          className="w-[78px] aspect-[3/4] bg-[#F7F7F7] shrink-0 overflow-hidden"
                        >
                          <img
                            src={color.images[0]}
                            alt={title}
                            className="w-full h-full object-cover object-top"
                          />
                        </Link>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${product.slug}?color=${color.id}`}
                                onClick={handleClose}
                                className="text-[11px] font-display font-bold tracking-[0.04em] uppercase hover:underline line-clamp-2"
                              >
                                {title}
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId, item.colorId, item.size)}
                                className="text-[#757575] hover:text-black p-0.5 cursor-pointer"
                                aria-label={t.basket.remove}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-2 text-xs mt-1">
                              <select aria-label={lang === 'ar' ? 'اللون' : 'Color'} className="max-w-[60%] border-b border-black/25 h-9" value={color.id}
                                onChange={event => {
                                  const next = product.colors.find(c => c.id === event.target.value)!;
                                  const sizes = sizesFor(next);
                                  if (sizes.length) changeVariant(next.id, sizes.includes(item.size) ? item.size : sizes[0]);
                                }}>
                                {product.colors.map(c => <option key={c.id} value={c.id} disabled={!sizesFor(c).length}>{lang === 'ar' && c.nameAr || c.name}</option>)}
                              </select>
                              <select aria-label={lang === 'ar' ? 'المقاس' : 'Size'} className="border-b border-black/25 h-9" value={item.size}
                                onChange={event => changeVariant(color.id, event.target.value)}>
                                {product.sizes.map(s => <option key={s} disabled={!sizesFor(color).includes(s)}>{s}</option>)}
                              </select>
                            </div>
                            {(!sizesFor(color).includes(item.size) || color.id !== item.colorId) && <p className="text-xs text-[#4A0E12]">{lang === 'ar' ? 'غير متاح · غيّري الاختيار أو احذفي القطعة' : 'Unavailable · Change selection or remove'}</p>}
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="inline-flex items-center border border-black/25">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.productId, item.colorId, item.size, -1)}
                                className="w-7 h-7 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-[11px] font-display font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.productId, item.colorId, item.size, 1)}
                                className="w-7 h-7 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-[12px] font-display font-bold">
                              {formatPrice(product.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {recommendations.length > 0 && <section className="mt-6 border-t border-black/15 pt-4">
                <h3 className="text-xs tracking-widest uppercase">{lang === 'ar' ? 'أكملي الإطلالة' : 'Complete your look'}</h3>
                <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar snap-x">
                  {recommendations.map(p => <Link className="shrink-0 w-[38%] snap-start text-xs" key={p.id} onClick={handleClose} to={`/product/${p.slug}`}>
                    <img alt="" className="aspect-[3/4] object-cover object-top w-full mb-1" src={p.colors[0].images[0]} />
                    {lang === 'ar' && p.titleAr || p.title}
                    <span className="block mt-1">{formatPrice(p.price)}</span>
                  </Link>)}
                </div>
              </section>}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-black px-5 py-4 bg-white space-y-1 shrink-0 max-h-[50dvh] overflow-y-auto">
                {catalogError && <button className="text-xs underline" onClick={ensureFullCatalog}>{lang === 'ar' ? 'إعادة المحاولة' : 'Retry loading bag'}</button>}
                <details>
                  <summary className="text-xs cursor-pointer py-2">{lang === 'ar' ? 'كود الخصم' : 'Discount code'}</summary>
                <form onSubmit={handleApplyPromo} className="flex gap-1.5 w-full">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder={t.basket.promoPlaceholder}
                    className="flex-1 min-w-0 border border-black/30 focus:border-black px-3 py-2 text-[10px] font-display font-semibold tracking-[0.06em] uppercase outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 px-3.5 py-2 border border-black text-[10px] font-display font-bold tracking-[0.08em] uppercase hover:bg-black hover:text-white transition-colors cursor-pointer"
                  >
                    {t.basket.apply}
                  </button>
                </form>
                {codeFeedback && (
                  <p className={`text-[10px] font-display font-semibold ${codeFeedback.ok ? 'text-emerald-700' : 'text-[#CC0000]'}`}>
                    {codeFeedback.message}
                  </p>
                )}
                </details>
                <p className="text-xs text-[#675f58]">{lang === 'ar' ? 'التوصيل المتوقع خلال ٤–٧ أيام عمل' : 'Estimated delivery in 4–7 business days'}</p>
                {/* Summary rows */}
                <div className="space-y-1.5 text-[11px] font-display pt-1">
                  <div className="flex justify-between text-[#757575]">
                    <span>{t.basket.subtotal}</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {bogoDiscount > 0 && (
                    <div className="flex justify-between text-[#4A0E12] font-bold">
                      <span>{t.basket.bogoDiscount}</span>
                      <span>-{formatPrice(bogoDiscount)}</span>
                    </div>
                  )}
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>
                        {t.basket.promoDiscount} ({promoCode})
                      </span>
                      <span>-{formatPrice(promoDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#757575]">
                    <span>{t.basket.shipping}</span>
                    <span className={shippingFee === 0 ? 'text-black font-bold' : ''}>
                      {shippingFee === 0 ? t.basket.free : formatPrice(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[13px] font-bold text-black pt-2 border-t border-black/15">
                    <span>{t.basket.total}</span>
                    <span>{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!fullCatalogLoaded || invalid} onClick={() => setStep('checkout')}
                  className="w-full py-3.5 bg-black hover:bg-[#4A0E12] text-white text-[11px] font-display font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer"
                >
                  {t.basket.checkout}
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: EGYPTIAN CHECKOUT FORM */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Fulfillment Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFulfillment('delivery')}
                className={`p-3 border text-start transition-colors cursor-pointer ${
                  fulfillment === 'delivery' ? 'border-black bg-black text-white' : 'border-black/25 hover:border-black'
                }`}
              >
                <Truck className="w-4 h-4 mb-1.5" />
                <p className="text-[10px] font-display font-bold uppercase tracking-[0.06em]">
                  {lang === 'ar' ? 'توصيل للمنزل' : 'HOME DELIVERY'}
                </p>
                <p className={`text-[9px] mt-0.5 ${fulfillment === 'delivery' ? 'text-white/75' : 'text-[#757575]'}`}>
                  {lang === 'ar' ? '٤–٧ أيام عمل' : '4–7 business days'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFulfillment('pickup')}
                className={`p-3 border text-start transition-colors cursor-pointer ${
                  fulfillment === 'pickup' ? 'border-black bg-black text-white' : 'border-black/25 hover:border-black'
                }`}
              >
                <Store className="w-4 h-4 mb-1.5" />
                <p className="text-[10px] font-display font-bold uppercase tracking-[0.06em]">
                  {lang === 'ar' ? 'استلام من الفرع' : 'IN-STORE PICKUP'}
                </p>
                <p className={`text-[9px] mt-0.5 ${fulfillment === 'pickup' ? 'text-white/75' : 'text-[#757575]'}`}>
                  {lang === 'ar' ? 'مجاني — ١١ فرع' : 'FREE · 11 Branches'}
                </p>
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-display font-bold tracking-[0.08em] uppercase mb-1">
                  {lang === 'ar' ? 'الاسم الكامل' : 'FULL NAME'} *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: سارة محمود' : 'e.g. Sara Mahmoud'}
                  className="w-full border border-black/30 focus:border-black px-3 py-2.5 text-[12px] outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-display font-bold tracking-[0.08em] uppercase mb-1">
                  {lang === 'ar' ? 'رقم الهاتف (مصر)' : 'MOBILE NUMBER (EGYPT)'} *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010 / 011 / 012 / 015..."
                  className="w-full border border-black/30 focus:border-black px-3 py-2.5 text-[12px] outline-none"
                />
              </div>

              {fulfillment === 'delivery' ? (
                <>
                  <div>
                    <label className="block text-[10px] font-display font-bold tracking-[0.08em] uppercase mb-1">
                      {lang === 'ar' ? 'المحافظة' : 'GOVERNORATE'} *
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="w-full border border-black/30 focus:border-black px-3 py-2.5 text-[12px] bg-white outline-none"
                    >
                      {EGYPT_GOVERNORATES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-display font-bold tracking-[0.08em] uppercase mb-1">
                      {lang === 'ar' ? 'العنوان بالتفصيل (الشارع / العمارة / الشقة)' : 'STREET, BUILDING & APARTMENT'} *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={
                        lang === 'ar'
                          ? 'الشارع، رقم العمارة، الدور، الشقة، علامة مميزة...'
                          : 'Street, building no., floor, apartment, nearby landmark...'
                      }
                      className="w-full border border-black/30 focus:border-black px-3 py-2 text-[12px] outline-none resize-none"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-[10px] font-display font-medium tracking-[0.14em] uppercase mb-1">
                    <BrandText text={lang === 'ar' ? 'اختاري بوتيك ملامح' : 'SELECT MLAMEH BOUTIQUE'} tone="dark" /> *
                  </label>
                  <select
                    value={selectedBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    className="w-full border border-black/30 focus:border-black px-3 py-2.5 text-[12px] bg-white outline-none"
                  >
                    {MLAMEH_BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {lang === 'ar' ? `${b.nameAr} — ${b.cityAr}` : `${b.name} (${b.city})`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-display font-bold tracking-[0.08em] uppercase mb-2">
                  {lang === 'ar' ? 'طريقة الدفع' : 'PAYMENT METHOD'}
                </label>
                <div className="space-y-1.5">
                  {[
                    'Cash on Delivery (COD)',
                    'Visa / Mastercard',
                    'Apple Pay',
                    'Vodafone Cash',
                  ].map((method) => (
                    <label
                      key={method}
                      className={`flex items-center justify-between px-3 py-2.5 border cursor-pointer text-[11px] font-display font-semibold ${
                        paymentMethod === method ? 'border-black bg-[#F7F7F7]' : 'border-black/20'
                      }`}
                    >
                      <span>{method}</span>
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === method}
                        onChange={() => setPaymentMethod(method)}
                        className="accent-black"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-black/15 pt-3 space-y-1 text-[12px] font-display">
              <div className="flex justify-between font-bold text-[14px]">
                <span>{t.basket.total}</span>
                <span>{formatPrice(fulfillment === 'pickup' ? grandTotal - shippingFee : grandTotal)}</span>
              </div>
              <p className="text-[10px] text-[#6E6860]">
                <BrandText
                  text={
                    lang === 'ar'
                      ? 'يشمل ضريبة القيمة المضافة · استبدال واسترجاع خلال ١٤ يوماً'
                      : 'VAT included · 14-day Mlameh return & exchange guarantee'
                  }
                  tone="muted"
                />
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#4A0E12] hover:bg-black text-white text-[11px] font-display font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer"
            >
              {lang === 'ar' ? 'تأكيد وإرسال الطلب' : 'CONFIRM ORDER'}
            </button>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMED RECEIPT */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#4A0E12] stroke-[1.5]" />
            <div>
              <p className="text-[10px] font-display font-medium tracking-[0.16em] uppercase text-[#6E6860]">
                <BrandText
                  text={lang === 'ar' ? 'شكراً لتسوقكِ من ملامح' : 'THANK YOU FOR SHOPPING MLAMEH'}
                  tone="muted"
                />
              </p>
              <h3 className="text-[18px] font-display font-extrabold tracking-[0.06em] uppercase mt-1">
                {confirmedOrder.orderNumber}
              </h3>
            </div>

            <div className="w-full border border-black/15 bg-[#F7F7F7] p-4 text-start space-y-2 text-[11px] font-display">
              <div className="flex justify-between">
                <span className="text-[#757575] uppercase">{lang === 'ar' ? 'الوجهة' : 'DESTINATION'}</span>
                <span className="font-bold text-end">{confirmedOrder.governorate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#757575] uppercase">{lang === 'ar' ? 'الدفع' : 'PAYMENT'}</span>
                <span className="font-bold">{confirmedOrder.paymentMethod}</span>
              </div>
              {confirmedOrder.discount > 0 && (
                <div className="flex justify-between text-[#4A0E12]">
                  <span className="uppercase">{lang === 'ar' ? 'إجمالي التوفير' : 'TOTAL SAVED'}</span>
                  <span className="font-bold">-{formatPrice(confirmedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-black/15 text-[13px] font-bold">
                <span>{t.basket.total}</span>
                <span>{formatPrice(confirmedOrder.total)}</span>
              </div>
            </div>

            <p className="text-[11px] text-[#757575] leading-relaxed">
              {lang === 'ar'
                ? 'سيتم التواصل معكِ عبر واتساب لتأكيد موعد التوصيل خلال ٤–٧ أيام عمل. خدمة العملاء: 01129946855'
                : 'Our Cairo fulfillment team will confirm via WhatsApp. Delivery takes 4–7 business days. Hotline: 01129946855.'}
            </p>

            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3 bg-black text-white text-[11px] font-display font-bold tracking-[0.1em] uppercase hover:bg-[#4A0E12] transition-colors cursor-pointer"
            >
              {lang === 'ar' ? 'متابعة التسوق' : 'CONTINUE SHOPPING'}
            </button>
          </div>
        )}
        </aside>
      </div>
    </ModalPortal>
  );
};
