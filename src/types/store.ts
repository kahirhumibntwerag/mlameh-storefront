export type Language = 'en' | 'ar';

export type CategorySlug =
  | 'all'
  | 'winter-27'
  | 'best-sellers'
  | 'new-arrivals'
  | 'jackets'
  | 'coats'
  | 'blazers'
  | 'dresses'
  | 'pants'
  | 'shirts'
  | 'blouses'
  | 'cardigans'
  | 'skirts'
  | 'abayas'
  | 'kimonos'
  | 'vests'
  | 'tops'
  | 'accessories'
  | 'denims'
  | 'modest'
  | 'formal'
  | 'casual'
  | 'summer'
  | 'ramadan'
  | 'mlameh-masreya'
  | 'sale';

export type StyleTag = 'modest' | 'formal' | 'casual' | 'denims';

export type SizeOption = string;

export interface ProductColorVariant {
  id: string;
  name: string;
  nameAr?: string;
  hex: string;
  images: string[];
  tryOnImage?: string;
  outOfStockSizes?: SizeOption[];
}

export interface Product {
  id: string;
  slug: string;
  code: string;
  title: string;
  titleAr?: string;
  price: number; // EGP
  originalPrice?: number; // EGP if discounted
  category:
    | 'jackets'
    | 'coats'
    | 'blazers'
    | 'dresses'
    | 'pants'
    | 'shirts'
    | 'blouses'
    | 'cardigans'
    | 'skirts'
    | 'abayas'
    | 'kimonos'
    | 'vests'
    | 'tops'
    | 'accessories';
  collections: string[];
  styles: StyleTag[];
  material: string;
  materialAr?: string;
  length: string;
  lengthAr?: string;
  fit: string;
  fitAr?: string;
  modelInfo?: string;
  modelInfoAr?: string;
  description: string;
  descriptionAr?: string;
  careInstructions?: string[];
  sizes: SizeOption[];
  colors: ProductColorVariant[];
  studioImage?: string;
  inStock?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  bogoEligible?: boolean;
  microTag?: string;
  microTagAr?: string;
  liveViewers?: number;
  lowStockSize?: SizeOption;
  completeLookIds?: string[];
  createdAt?: string;
}

export interface CatalogMeta {
  syncedAt: string;
  source: string;
  totalProducts: number;
  inStockProducts: number;
  minPrice: number;
  maxPrice: number;
  collectionCounts: Record<string, number>;
}

export interface CartItem {
  productId: string;
  colorId: string;
  size: SizeOption;
  quantity: number;
}

export interface Branch {
  id: string;
  city: string;
  cityAr: string;
  name: string;
  nameAr: string;
  address: string;
  addressAr: string;
  phone: string;
  hours: string;
  hoursAr: string;
  region: 'Greater Cairo' | 'Alexandria' | 'Delta & Canal' | 'Upper & Red Sea';
}

export interface EditorialLook {
  id: string;
  style: StyleTag;
  label: string;
  labelAr: string;
  subtitle: string;
  subtitleAr: string;
  image: string;
  productIds: string[];
}

export interface OrderRecord {
  orderNumber: string;
  date: string;
  total: number;
  discount: number;
  itemsCount: number;
  governorate: string;
  paymentMethod: string;
  status: string;
}
