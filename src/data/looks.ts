import type { EditorialLook } from '../types/store';

export const EDITORIAL_LOOKS: EditorialLook[] = [
  {
    id: 'look-modest',
    style: 'modest',
    label: 'MODEST',
    labelAr: 'محتشم',
    subtitle: 'Flowing oxblood velvet kimonos, ribbed ivory knits & tailored wide-leg silhouettes.',
    subtitleAr: 'كيمونو قطيفة انسيابي وتريكو عاجي وبناطيل واسعة محتشمة.',
    image: '/images/opt/lux-style-modest.webp',
    productIds: ['flow-velvety-kimono-s6105', 'wide-leg-textured-pants-80724-1', 'velvet-jacket-80622'],
  },
  {
    id: 'look-formal',
    style: 'formal',
    label: 'FORMAL',
    labelAr: 'فورمال',
    subtitle: 'Architectural double-breasted tailoring, chalk-stripe trousers & structured wool.',
    subtitleAr: 'بليزرات مزدوجة الصفوف وبناطيل مقلمة واسعة ومعاطف صوف متقنة.',
    image: '/images/opt/lux-style-formal.webp',
    productIds: ['double-breasted-jacket-80614', 'wide-leg-striped-pants-80615', 'wool-coat-80687'],
  },
  {
    id: 'look-casual',
    style: 'casual',
    label: 'CASUAL',
    labelAr: 'كاجوال',
    subtitle: 'Espresso ribbed corduroy, relaxed selvedge denim & effortless Cairo layering.',
    subtitleAr: 'جواكيت كوردروي إسبريسو وجينز مريح لإطلالات القاهرة اليومية الهادئة.',
    image: '/images/opt/lux-style-casual.webp',
    productIds: ['corduroy-jacket-80688', 'balloon-fit-pants-80590', 'oversized-suede-jacket-80604'],
  },
  {
    id: 'look-denims',
    style: 'denims',
    label: 'DENIMS',
    labelAr: 'دينم',
    subtitle: 'Tonal indigo craftsmanship: belted trench silhouettes & washed cotton-denim dresses.',
    subtitleAr: 'حرفية الدينم بدرجات النيلي: ترنش بحزام وفساتين قطنية ناعمة.',
    image: '/images/opt/lux-style-denims.webp',
    productIds: ['denim-maxi-dress-80630', 'light-denim-wrap-shirt-s5951', 'flare-fit-jeans-80582'],
  },
];
