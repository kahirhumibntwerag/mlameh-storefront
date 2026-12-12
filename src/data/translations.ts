import type { Language } from '../types/store';

export const TRANSLATIONS: Record<
  Language,
  {
    nav: {
      winter27: string;
      summer: string;
      modest: string;
      denims: string;
      sale: string;
      branches: string;
      searchPlaceholder: string;
      login: string;
      account: string;
      saved: string;
      basket: string;
    };
    hero: {
      winterCta: string;
      winterSub: string;
      fridayCta: string;
      fridaySub: string;
      denimCta: string;
      denimSub: string;
    };
    home: {
      catJackets: string;
      catCoats: string;
      catDresses: string;
      catDenims: string;
      winterEditLabel: string;
      getTheLook: string;
      seeAllStyles: string;
      clubHeadline: string;
      clubSub: string;
      clubBtn: string;
      itMayInterestYou: string;
      studioTitle: string;
      studioSub: string;
      studioCta: string;
      newsletterTitle: string;
      newsletterSub: string;
      newsletterBtn: string;
      newsletterPlaceholder: string;
      newsletterSuccess: string;
    };
    plp: {
      seeAll: string;
      filter: string;
      hide: string;
      view: string;
      items: string;
      sortBy: string;
      featured: string;
      priceLowHigh: string;
      priceHighLow: string;
      newest: string;
      colour: string;
      size: string;
      style: string;
      price: string;
      withDiscount: string;
      newIn: string;
      clear: string;
      colours: string;
      colourSingular: string;
      quickAdd: string;
      selectSize: string;
      noProducts: string;
      resetFilters: string;
    };
    pdp: {
      sizes: string;
      seeMeasurements: string;
      addToBasket: string;
      addedToBasket: string;
      selectSizeFirst: string;
      freePickup: string;
      deliveryNote: string;
      materialsCare: string;
      inStoreAvailability: string;
      deliveriesReturns: string;
      getInspired: string;
      youMayAlsoLike: string;
      shoppersViewing: string;
      lowStock: string;
      refCode: string;
    };
    basket: {
      title: string;
      empty: string;
      emptySub: string;
      continueShopping: string;
      bogoActive: string;
      bogoPrompt: string;
      subtotal: string;
      bogoDiscount: string;
      promoDiscount: string;
      shipping: string;
      free: string;
      total: string;
      promoPlaceholder: string;
      apply: string;
      checkout: string;
      remove: string;
    };
    promoBar: {
      text: string;
      cta: string;
    };
    footer: {
      canWeHelp: string;
      startChat: string;
      whatsappLive: string;
      hours: string;
      help: string;
      weAreMlameh: string;
      interestedIn: string;
      region: string;
      copyright: string;
    };
  }
> = {
  en: {
    nav: {
      winter27: 'COLLECTION',
      summer: 'SUMMER',
      modest: 'SILHOUETTES',
      denims: 'ATELIER',
      sale: 'ARCHIVE',
      branches: 'BOUTIQUES',
      searchPlaceholder: 'SEARCH',
      login: 'ACCOUNT',
      account: 'ACCOUNT',
      saved: 'SAVED EDIT',
      basket: 'BAG',
    },
    hero: {
      winterCta: 'DISCOVER THE EDITION',
      winterSub: 'ARCHITECTURAL MODESTY & TAILORING',
      fridayCta: 'EXPLORE VELVET STUDY',
      fridaySub: 'PLUSH VELVET & FLUID EVENING DRAPE',
      denimCta: 'THE CAIRO ATELIER',
      denimSub: 'ELEVEN PRIVATE BOUTIQUES ACROSS EGYPT',
    },
    home: {
      catJackets: 'JACKETS',
      catCoats: 'TRENCH & COATS',
      catDresses: 'DRESSES',
      catDenims: 'TAILORED TROUSERS',
      winterEditLabel: 'VIEW WINTER LOOKBOOK',
      getTheLook: 'The Silhouettes',
      seeAllStyles: 'EXPLORE ALL SILHOUETTES',
      clubHeadline: 'Tailored in Cairo for Quiet Presence.',
      clubSub:
        'Architectural modesty, brushed velvet, structured gabardine, and inclusive silhouettes (S–XXXL) crafted to outlast seasons.',
      clubBtn: 'DISCOVER THE HOUSE',
      itMayInterestYou: 'Curated Selection',
      studioTitle: 'The House of Mlameh',
      studioSub: 'PRIVATE STYLING & BOUTIQUES ACROSS MADINATY, DOKKI, ALEXANDRIA, SHARQIA, HURGHADA & PORT SAID',
      studioCta: 'DISCOVER OUR 11 BOUTIQUES',
      newsletterTitle: 'The Mlameh Circle',
      newsletterSub:
        'Receive private invitations to limited Winter ’27 editions, archive releases, and personal boutique appointments.',
      newsletterBtn: 'REQUEST INVITATION',
      newsletterPlaceholder: 'YOUR EMAIL ADDRESS',
      newsletterSuccess: 'WELCOME TO THE MLAMEH CIRCLE — COMPLIMENTARY PRIVILEGE CODE: MLAMEH10.',
    },
    plp: {
      seeAll: 'ALL PIECES',
      filter: 'FILTER',
      hide: 'HIDE',
      view: 'VIEW',
      items: 'PIECES',
      sortBy: 'SORT BY',
      featured: 'CURATED',
      priceLowHigh: 'PRICE: LOW TO HIGH',
      priceHighLow: 'PRICE: HIGH TO LOW',
      newest: 'NEWEST EDITIONS',
      colour: 'PALETTE',
      size: 'SIZE',
      style: 'SILHOUETTE',
      price: 'PRICE',
      withDiscount: 'PRIVATE ARCHIVE',
      newIn: 'NEW EDITION',
      clear: 'RESET',
      colours: 'SHADES',
      colourSingular: 'SHADE',
      quickAdd: 'QUICK ADD',
      selectSize: 'SELECT SIZE',
      noProducts: 'NO PIECES MATCH YOUR SELECTION.',
      resetFilters: 'RESET FILTERS',
    },
    pdp: {
      sizes: 'SIZE',
      seeMeasurements: 'SIZE GUIDE',
      addToBasket: 'ADD TO BAG',
      addedToBasket: 'ADDED TO BAG',
      selectSizeFirst: 'PLEASE SELECT A SIZE',
      freePickup: 'Complimentary private pickup across 11 Egypt boutiques',
      deliveryNote: 'White-glove Egypt delivery in 4–7 business days · Complimentary from EGP 2,500',
      materialsCare: 'Composition, care & provenance',
      inStoreAvailability: 'Boutique availability (11 Locations)',
      deliveriesReturns: 'Delivery & 14-day private returns',
      getInspired: 'Styled With',
      youMayAlsoLike: 'From the Collection',
      shoppersViewing: 'in-season limited edition',
      lowStock: 'Limited availability in',
      refCode: 'STYLE',
    },
    basket: {
      title: 'SHOPPING BAG',
      empty: 'YOUR SHOPPING BAG IS EMPTY',
      emptySub: 'Explore Winter ’27 velvet tailoring, structured coats, and architectural silhouettes.',
      continueShopping: 'EXPLORE WINTER ’27',
      bogoActive: 'SEASONAL PRIVILEGE APPLIED — 50% OFF YOUR SECOND PIECE',
      bogoPrompt: 'Buy two eligible pieces and get 50% off the lower-priced one',
      subtotal: 'SUBTOTAL',
      bogoDiscount: 'SEASONAL PRIVILEGE (50% 2ND)',
      promoDiscount: 'INVITATION CODE',
      shipping: 'EGYPT DELIVERY',
      free: 'COMPLIMENTARY',
      total: 'TOTAL',
      promoPlaceholder: 'PRIVILEGE CODE (MLAMEH10)',
      apply: 'APPLY',
      checkout: 'PROCEED TO CHECKOUT',
      remove: 'REMOVE',
    },
    promoBar: {
      text: 'WINTER ’27 EDITION · COMPLIMENTARY DELIVERY FROM EGP 2,500',
      cta: 'EXPLORE',
    },
    footer: {
      canWeHelp: 'PRIVATE CONCIERGE',
      startChat: 'SPEAK WITH A STYLIST',
      whatsappLive: 'CAIRO CONCIERGE · 01129946855',
      hours: 'Sat – Thu: 10:00am – 10:00pm (Cairo Time)',
      help: 'CLIENT SERVICES',
      weAreMlameh: 'THE MAISON',
      interestedIn: 'COLLECTIONS',
      region: 'EGYPT | ENGLISH',
      copyright: '© 2026 MAISON MLAMEH',
    },
  },
  ar: {
    nav: {
      winter27: 'المجموعة',
      summer: 'صيف',
      modest: 'الإطلالات',
      denims: 'الأتيليه',
      sale: 'الأرشيف',
      branches: 'البوتيكات',
      searchPlaceholder: 'بحث',
      login: 'حسابي',
      account: 'حسابي',
      saved: 'المحفوظات',
      basket: 'الحقيبة',
    },
    hero: {
      winterCta: 'اكتشفي الإصدار',
      winterSub: 'أناقة محتشمة وتفصيل معماري راقٍ',
      fridayCta: 'مجموعة القطيفة',
      fridaySub: 'قطيفة فاخرة وانسيابية مسائية هادئة',
      denimCta: 'أتيليه القاهرة',
      denimSub: 'أحد عشر بوتيكاً في أنحاء مصر',
    },
    home: {
      catJackets: 'جواكيت',
      catCoats: 'معاطف وترنش',
      catDresses: 'فساتين',
      catDenims: 'بناطيل مفصلة',
      winterEditLabel: 'تصفحي كتيب الشتاء',
      getTheLook: 'الإطلالات المختارة',
      seeAllStyles: 'استكشفي كل الإطلالات',
      clubHeadline: 'حياكة قاهرية لحضورٍ هادئ وراقٍ.',
      clubSub: 'أزياء محتشمة بتفصيل معماري، قطيفة فاخرة، جابردين متماسك، ومقاسات شاملة (S–XXXL) تدوم عبر المواسم.',
      clubBtn: 'عن دار ملامح',
      itMayInterestYou: 'اختيارات الدار',
      studioTitle: 'دار ملامح',
      studioSub: 'بوتيكاتنا الخاصة في مدينتي والدقي والإسكندرية والشرقية والغردقة وبورسعيد',
      studioCta: 'استكشفي بوتيكاتنا الـ ١١',
      newsletterTitle: 'دائرة ملامح الخاصة',
      newsletterSub: 'احصلي على دعوات خاصة لإصدارات شتاء ٢٧ المحدودة ومواعيد التنسيق الشخصي في البوتيكات.',
      newsletterBtn: 'طلب دعوة',
      newsletterPlaceholder: 'البريد الإلكتروني',
      newsletterSuccess: 'أهلاً بكِ في دائرة ملامح — كود الامتياز الترحيبي: MLAMEH10.',
    },
    plp: {
      seeAll: 'جميع القطع',
      filter: 'تصفية',
      hide: 'إخفاء',
      view: 'العرض',
      items: 'قطعة',
      sortBy: 'ترتيب حسب',
      featured: 'المختارات',
      priceLowHigh: 'السعر: من الأقل للأعلى',
      priceHighLow: 'السعر: من الأعلى للأقل',
      newest: 'أحدث الإصدارات',
      colour: 'الألوان',
      size: 'المقاس',
      style: 'الإطلالة',
      price: 'السعر',
      withDiscount: 'الأرشيف الخاص',
      newIn: 'إصدار جديد',
      clear: 'إعادة ضبط',
      colours: 'درجات',
      colourSingular: 'لون',
      quickAdd: 'إضافة سريعة',
      selectSize: 'اختاري المقاس',
      noProducts: 'لا توجد قطع مطابقة لاختياراتكِ.',
      resetFilters: 'إعادة ضبط التصفية',
    },
    pdp: {
      sizes: 'المقاس',
      seeMeasurements: 'دليل المقاسات',
      addToBasket: 'أضيفي إلى الحقيبة',
      addedToBasket: 'تمت الإضافة للحقيبة',
      selectSizeFirst: 'يرجى اختيار المقاس',
      freePickup: 'استلام خاص مجاني من ١١ بوتيكاً في مصر',
      deliveryNote: 'توصيل راقٍ لجميع المحافظات خلال ٤–٧ أيام · مجاني فوق ٢,٥٠٠ ج.م',
      materialsCare: 'الخامات والعناية والحرفية',
      inStoreAvailability: 'التوفر في البوتيكات (١١ موقعاً)',
      deliveriesReturns: 'التوصيل والاستبدال خلال ١٤ يوماً',
      getInspired: 'تنسيق مقترح',
      youMayAlsoLike: 'من نفس المجموعة',
      shoppersViewing: 'إصدار موسمي محدود',
      lowStock: 'كمية محدودة في مقاس',
      refCode: 'رقم القطعة',
    },
    basket: {
      title: 'حقيبة التسوق',
      empty: 'حقيبة التسوق فارغة',
      emptySub: 'استكشفي قطع القطيفة والمعاطف المفصلة من إصدار شتاء ٢٧.',
      continueShopping: 'تصفحي شتاء ٢٧',
      bogoActive: 'تم تطبيق امتياز الموسم — خصم ٥٠٪ على القطعة الثانية',
      bogoPrompt: 'اشتري قطعتين مؤهلتين واحصلي على خصم ٥٠٪ على الأقل سعراً',
      subtotal: 'المجموع الفرعي',
      bogoDiscount: 'امتياز الموسم (٥٠٪ على الثانية)',
      promoDiscount: 'كود الدعوة',
      shipping: 'التوصيل داخل مصر',
      free: 'مجاني',
      total: 'الإجمالي',
      promoPlaceholder: 'كود الدعوة (MLAMEH10)',
      apply: 'تطبيق',
      checkout: 'إتمام الطلب',
      remove: 'إزالة',
    },
    promoBar: {
      text: 'إصدار شتاء ٢٧ · توصيل مجاني للطلبات فوق ٢,٥٠٠ ج.م',
      cta: 'اكتشفي',
    },
    footer: {
      canWeHelp: 'خدمة الكونسيرج الخاصة',
      startChat: 'تحدثي مع منسقة الأزياء',
      whatsappLive: 'كونسيرج القاهرة · 01129946855',
      hours: 'السبت – الخميس: ١٠:٠٠ صباحاً – ١٠:٠٠ مساءً',
      help: 'خدمات العملاء',
      weAreMlameh: 'عن الدار',
      interestedIn: 'المجموعات',
      region: 'مصر | العربية',
      copyright: '© ٢٠٢٦ دار ملامح',
    },
  },
};
