import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, CatalogMeta, Language, OrderRecord, Product, SizeOption, StyleTag } from '../types/store';
import { PRODUCTS as FALLBACK_PRODUCTS } from '../data/products';
import { TRANSLATIONS } from '../data/translations';

interface UserState {
  loggedIn: boolean;
  name: string;
  email: string;
  phone: string;
}

interface StoreContextValue {
  products: Product[];
  catalogMeta: CatalogMeta | null;
  catalogLoaded: boolean;
  fullCatalogLoaded: boolean;
  catalogError: boolean;
  ensureFullCatalog: () => void;
  getProductById: (id: string) => Product | undefined;
  getProductBySlug: (slug: string) => Product | undefined;
  getCompleteLookProducts: (product: Product) => Product[];
  getRelatedProducts: (product: Product, count?: number) => Product[];
  getProductsForStyle: (style: StyleTag, count?: number) => Product[];
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (typeof TRANSLATIONS)['en'];
  cart: CartItem[];
  cartCount: number;
  bogoEligibleCount: number;
  subtotal: number;
  bogoDiscount: number;
  promoCode: string;
  promoDiscount: number;
  shippingFee: number;
  grandTotal: number;
  addToCart: (productId: string, colorId: string, size: SizeOption, quantity?: number) => void;
  updateQuantity: (productId: string, colorId: string, size: SizeOption, delta: number) => void;
  removeFromCart: (productId: string, colorId: string, size: SizeOption) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  savedIds: string[];
  toggleSaved: (productId: string) => void;
  isSaved: (productId: string) => boolean;
  isSearchOpen: boolean;
  setIsSearchOpen: (v: boolean) => void;
  isBasketOpen: boolean;
  setIsBasketOpen: (v: boolean) => void;
  isSavedOpen: boolean;
  setIsSavedOpen: (v: boolean) => void;
  isAccountOpen: boolean;
  setIsAccountOpen: (v: boolean) => void;
  isConciergeOpen: boolean;
  setIsConciergeOpen: (v: boolean) => void;
  homeHeaderTheme: 'light' | 'dark';
  setHomeHeaderTheme: (theme: 'light' | 'dark') => void;
  activeLookId: string | null;
  setActiveLookId: (id: string | null) => void;
  user: UserState;
  loginUser: (name: string, email: string, phone?: string) => void;
  logoutUser: () => void;
  orders: OrderRecord[];
  placeOrder: (governorate: string, paymentMethod: string) => OrderRecord;
  toast: string | null;
  showToast: (msg: string) => void;
  formatPrice: (egp: number) => string;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const FREE_SHIPPING_THRESHOLD = 2500;
const STANDARD_SHIPPING_EGP = 75;

const DEFAULT_CARE = [
  'Gentle machine wash cold (30°C) inside out',
  'Do not bleach or tumble dry',
  'Steam or iron on low heat on reverse',
  'Designed & crafted in Egypt by Mlameh Fashion',
];

function enrichProduct(p: Product, idx: number): Product {
  const discountPct = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
  let microTag = p.microTag;
  let microTagAr = p.microTagAr;
  if (!microTag) {
    if (p.originalPrice && discountPct >= 20) {
      microTag = `SPECIAL PRICE · -${discountPct}%`;
      microTagAr = `سعر خاص · خصم ${discountPct}٪`;
    } else if (p.isBestSeller) {
      microTag = 'BEST SELLER · BUY 1 GET 50% OFF';
      microTagAr = 'الأكثر مبيعاً · عرض ٥٠٪ على الثانية';
    } else if (p.collections.includes('winter-27') && p.sizes.includes('XXXL')) {
      microTag = "WINTER '27 · S–XXXL";
      microTagAr = 'شتاء ٢٧ · S–XXXL';
    } else if (p.collections.includes('winter-27')) {
      microTag = "WINTER '27";
      microTagAr = 'شتاء ٢٧';
    } else if (p.collections.includes('ramadan')) {
      microTag = 'RAMADAN EDIT';
      microTagAr = 'مجموعة رمضان';
    }
  }

  return {
    ...p,
    inStock: p.inStock ?? true,
    microTag,
    microTagAr,
    careInstructions: p.careInstructions?.length ? p.careInstructions : DEFAULT_CARE,
    modelInfo: p.modelInfo || 'Model is 173 cm tall · Wearing size M',
    modelInfoAr: p.modelInfoAr || 'طول الموديل ١٧٣ سم · ترتدي مقاس M',
    liveViewers: p.liveViewers ?? ((idx * 3) % 9) + 2,
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    FALLBACK_PRODUCTS.map((p, i) => enrichProduct(p, i))
  );
  const [catalogMeta, setCatalogMeta] = useState<CatalogMeta | null>(null);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [catalogError, setCatalogError] = useState(false);
  const [fullCatalogLoaded, setFullCatalogLoaded] = useState(false);
  const fullCatalogFetchingRef = React.useRef(false);

  // Tier 2: On-demand loader for the full 1,564-product Mlameh catalog (never blocks initial homepage paint!)
  const ensureFullCatalog = useCallback(() => {
    if (fullCatalogLoaded || fullCatalogFetchingRef.current) return;
    fullCatalogFetchingRef.current = true;
    setCatalogError(false);
    fetch('/data/mlameh-catalog.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((rawProducts: Product[] | null) => {
        if (Array.isArray(rawProducts) && rawProducts.length > 0) {
          setProducts(rawProducts.map((p, i) => enrichProduct(p, i)));
          setCatalogLoaded(true);
          setFullCatalogLoaded(true);
        } else throw new Error('Empty catalog');
      })
      .catch(() => {
        fullCatalogFetchingRef.current = false;
        setCatalogError(true);
      });
  }, [fullCatalogLoaded]);

  // Tier 1: Ultra-fast initial paint (~45 KB featured catalog + 700 B meta), then warm full catalog only when browser is idle
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [featRes, metaRes] = await Promise.all([
          fetch('/data/mlameh-featured.json'),
          fetch('/data/mlameh-meta.json'),
        ]);
        const meta: CatalogMeta | null = metaRes.ok ? await metaRes.json() : null;
        if (active && meta) setCatalogMeta(meta);
        if (featRes.ok) {
          const featured: Product[] = await featRes.json();
          if (active && !fullCatalogFetchingRef.current && Array.isArray(featured) && featured.length > 0) {
            setProducts(featured.map((p, i) => enrichProduct(p, i)));
            setCatalogLoaded(true);
          }
        }
      } catch {
        // Keep fallback products
      }
    })();

    // Defer warming the full 1,564-product catalog until well after initial LCP/paint
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
      .requestIdleCallback;
    const timerId = window.setTimeout(() => {
      if (ric) {
        ric(() => ensureFullCatalog(), { timeout: 3000 });
      } else {
        ensureFullCatalog();
      }
    }, 3500);

    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [ensureFullCatalog]);

  const productMaps = useMemo(() => {
    const byId = new Map<string, Product>();
    const bySlug = new Map<string, Product>();
    for (const p of products) {
      byId.set(p.id, p);
      bySlug.set(p.slug, p);
    }
    return { byId, bySlug };
  }, [products]);

  const getProductById = useCallback((id: string) => productMaps.byId.get(id), [productMaps]);
  const getProductBySlug = useCallback(
    (slug: string) => {
      const exact = productMaps.bySlug.get(slug);
      if (exact) return exact;
      // Fallback: match by embedded Mlameh product code (e.g. velvet-jacket-80622 -> code 80622)
      const codeMatch = slug.match(/([a-z]?\d{4,6})$/i);
      if (codeMatch) {
        const targetCode = codeMatch[1].toUpperCase();
        const byCode = products.find((p) => p.code.toUpperCase() === targetCode);
        if (byCode) return byCode;
      }
      return undefined;
    },
    [productMaps, products]
  );

  const getCompleteLookProducts = useCallback(
    (product: Product): Product[] => {
      if (product.completeLookIds?.length) {
        const mapped = product.completeLookIds
          .map((id) => productMaps.byId.get(id))
          .filter((p): p is Product => Boolean(p));
        if (mapped.length > 0) return mapped.slice(0, 4);
      }
      // Smart complementary category pairing from the live Mlameh catalog
      const complementCats =
        product.category === 'jackets' || product.category === 'coats' || product.category === 'blazers'
          ? ['pants', 'dresses', 'shirts', 'blouses']
          : product.category === 'pants' || product.category === 'skirts'
          ? ['jackets', 'shirts', 'blouses', 'coats', 'cardigans']
          : ['coats', 'jackets', 'pants', 'abayas'];

      const primaryStyle = product.styles[0] || 'casual';
      const picks = products.filter(
        (p) =>
          p.id !== product.id &&
          p.inStock !== false &&
          complementCats.includes(p.category) &&
          p.styles.includes(primaryStyle)
      );
      if (picks.length >= 4) return picks.slice(0, 4);
      const fallback = products.filter(
        (p) => p.id !== product.id && p.inStock !== false && complementCats.includes(p.category)
      );
      return [...picks, ...fallback.filter((x) => !picks.includes(x))].slice(0, 4);
    },
    [products, productMaps]
  );

  const getRelatedProducts = useCallback(
    (product: Product, count = 8): Product[] => {
      const sameCat = products.filter(
        (p) => p.id !== product.id && p.inStock !== false && p.category === product.category
      );
      if (sameCat.length >= count) return sameCat.slice(0, count);
      const others = products.filter((p) => p.id !== product.id && p.inStock !== false && p.category !== product.category);
      return [...sameCat, ...others].slice(0, count);
    },
    [products]
  );

  const getProductsForStyle = useCallback(
    (style: StyleTag, count = 4): Product[] => {
      const matching = products.filter(
        (p) => p.inStock !== false && (p.styles.includes(style) || p.collections.includes(style))
      );
      // Diversify categories within the look
      const result: Product[] = [];
      const usedCats = new Set<string>();
      for (const p of matching) {
        if (!usedCats.has(p.category)) {
          result.push(p);
          usedCats.add(p.category);
        }
        if (result.length >= count) break;
      }
      if (result.length < count) {
        for (const p of matching) {
          if (!result.includes(p)) result.push(p);
          if (result.length >= count) break;
        }
      }
      return result;
    },
    [products]
  );

  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('mlameh_lang');
    return saved === 'ar' ? 'ar' : 'en';
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('mlameh_cart');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('mlameh_saved');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [promoCode, setPromoCode] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isBasketOpen, setIsBasketOpen] = useState(false);
  const [isSavedOpen, setIsSavedOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [homeHeaderTheme, setHomeHeaderTheme] = useState<'light' | 'dark'>('light');
  const [activeLookId, setActiveLookId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [user, setUser] = useState<UserState>(() => {
    try {
      const raw = localStorage.getItem('mlameh_user');
      return raw ? JSON.parse(raw) : { loggedIn: false, name: '', email: '', phone: '' };
    } catch {
      return { loggedIn: false, name: '', email: '', phone: '' };
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const raw = localStorage.getItem('mlameh_orders');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('mlameh_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('mlameh_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('mlameh_saved', JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    localStorage.setItem('mlameh_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('mlameh_orders', JSON.stringify(orders));
  }, [orders]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __mlamehToastTimer?: number }).__mlamehToastTimer);
    (window as unknown as { __mlamehToastTimer?: number }).__mlamehToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));

  const addToCart = (productId: string, colorId: string, size: SizeOption, quantity = 1) => {
    const product = productMaps.byId.get(productId);
    const color = product?.colors.find(c => c.id === colorId);
    if (!product || !product.inStock || !color || !product.sizes.includes(size) || color.outOfStockSizes?.includes(size)) return;
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === productId && item.colorId === colorId && item.size === size
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { productId, colorId, size, quantity }];
    });
    const prod = productMaps.byId.get(productId);
    if (prod) {
      const title = (lang === 'ar' && prod.titleAr) ? prod.titleAr : prod.title;
      showToast(
        lang === 'ar'
          ? `تمت إضافة ${title} (${size}) إلى السلة`
          : `ADDED ${title.toUpperCase()} (${size}) TO BASKET`
      );
    }
  };

  const updateQuantity = (productId: string, colorId: string, size: SizeOption, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.colorId === colorId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string, colorId: string, size: SizeOption) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.colorId === colorId && item.size === size)
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode('');
  };

  const toggleSaved = (productId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      showToast(
        exists
          ? lang === 'ar'
            ? 'تمت الإزالة من المحفوظات'
            : 'REMOVED FROM SAVED ITEMS'
          : lang === 'ar'
          ? 'تم الحفظ في قائمة الأمنيات'
          : 'SAVED TO BOOKMARKS'
      );
      return next;
    });
  };

  const isSaved = (productId: string) => savedIds.includes(productId);

  const { cartCount, bogoEligibleCount, subtotal, bogoDiscount, promoDiscount, shippingFee, grandTotal } = useMemo(() => {
    let count = 0;
    let sub = 0;
    const bogoUnitPrices: number[] = [];

    for (const item of cart) {
      const product = productMaps.byId.get(item.productId);
      if (!product) continue;
      count += item.quantity;
      sub += product.price * item.quantity;
      if (product.bogoEligible) {
        for (let i = 0; i < item.quantity; i++) {
          bogoUnitPrices.push(product.price);
        }
      }
    }

    bogoUnitPrices.sort((a, b) => b - a);
    let bogo = 0;
    for (let i = 1; i < bogoUnitPrices.length; i += 2) {
      bogo += Math.round(bogoUnitPrices[i] * 0.5);
    }

    const afterBogo = Math.max(0, sub - bogo);
    let promo = 0;
    const normalized = promoCode.trim().toUpperCase();
    if (normalized === 'MLAMEH10' || normalized === 'WELCOME10') {
      promo = Math.round(afterBogo * 0.1);
    } else if (normalized === 'CAIRO15') {
      promo = Math.round(afterBogo * 0.15);
    }

    const afterDiscounts = Math.max(0, afterBogo - promo);
    const ship = count === 0 ? 0 : afterDiscounts >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_EGP;

    return {
      cartCount: count,
      bogoEligibleCount: bogoUnitPrices.length,
      subtotal: sub,
      bogoDiscount: bogo,
      promoDiscount: promo,
      shippingFee: ship,
      grandTotal: afterDiscounts + ship,
    };
  }, [cart, promoCode, productMaps]);

  const applyPromoCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setPromoCode('');
      return { ok: false, message: lang === 'ar' ? 'أدخلي كود خصم' : 'Enter a promo code' };
    }
    if (clean === 'MLAMEH10' || clean === 'WELCOME10' || clean === 'CAIRO15') {
      setPromoCode(clean);
      return {
        ok: true,
        message:
          lang === 'ar'
            ? `تم تطبيق الكود ${clean} بنجاح`
            : `Code ${clean} applied (${clean === 'CAIRO15' ? '15%' : '10%'} off)`,
      };
    }
    return {
      ok: false,
      message: lang === 'ar' ? 'كود غير صالح — جربي MLAMEH10' : 'Invalid code — try MLAMEH10',
    };
  };

  const loginUser = (name: string, email: string, phone = '') => {
    setUser({ loggedIn: true, name, email, phone });
    showToast(lang === 'ar' ? `أهلاً بكِ، ${name}` : `WELCOME BACK, ${name.toUpperCase()}`);
  };

  const logoutUser = () => {
    setUser({ loggedIn: false, name: '', email: '', phone: '' });
    showToast(lang === 'ar' ? 'تم تسجيل الخروج' : 'SIGNED OUT');
  };

  const placeOrder = (governorate: string, paymentMethod: string): OrderRecord => {
    const num = `MLM-${Math.floor(100000 + Math.random() * 900000)}`;
    const rec: OrderRecord = {
      orderNumber: num,
      date: new Date().toLocaleDateString('en-EG', { day: '2-digit', month: 'short', year: 'numeric' }),
      total: grandTotal,
      discount: bogoDiscount + promoDiscount,
      itemsCount: cartCount,
      governorate,
      paymentMethod,
      status: 'Confirmed — Preparing at Cairo Hub',
    };
    setOrders((prev) => [rec, ...prev]);
    clearCart();
    return rec;
  };

  const formatPrice = (egp: number) => {
    const formatted = egp.toLocaleString('en-US', {
      minimumFractionDigits: egp % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
    return lang === 'ar' ? `${formatted} ج.م` : `EGP ${formatted}`;
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        catalogMeta,
        catalogLoaded,
        fullCatalogLoaded,
        catalogError,
        ensureFullCatalog,
        getProductById,
        getProductBySlug,
        getCompleteLookProducts,
        getRelatedProducts,
        getProductsForStyle,
        lang,
        setLang,
        toggleLang,
        t: TRANSLATIONS[lang],
        cart,
        cartCount,
        bogoEligibleCount,
        subtotal,
        bogoDiscount,
        promoCode,
        promoDiscount,
        shippingFee,
        grandTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyPromoCode,
        savedIds,
        toggleSaved,
        isSaved,
        isSearchOpen,
        setIsSearchOpen,
        isBasketOpen,
        setIsBasketOpen,
        isSavedOpen,
        setIsSavedOpen,
        isAccountOpen,
        setIsAccountOpen,
        isConciergeOpen,
        setIsConciergeOpen,
        homeHeaderTheme,
        setHomeHeaderTheme,
        activeLookId,
        setActiveLookId,
        user,
        loginUser,
        logoutUser,
        orders,
        placeOrder,
        toast,
        showToast,
        formatPrice,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
