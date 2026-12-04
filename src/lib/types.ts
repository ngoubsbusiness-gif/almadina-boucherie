export const PRODUCT_CATEGORIES = [
  'Bœuf',
  'Veau',
  'Agneau',
  'Mouton',
  'Volaille',
  'Viandes marinées',
  'Autres produits',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const ORDER_STATUSES = [
  'en_attente',
  'confirmee',
  'en_preparation',
  'expediee',
  'livree',
  'annulee',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  en_attente: 'En attente',
  confirmee: 'Confirmée',
  en_preparation: 'En préparation',
  expediee: 'Expédiée',
  livree: 'Livrée',
  annulee: 'Annulée',
};

export interface ProductDTO {
  id: number;
  slug: string;
  name: string;
  category: string;
  meatType: string;
  description: string;
  preparationInfo: string;
  pricePerUnit: number;
  unitLabel: string;
  isWeighted: boolean;
  minWeightKg: number;
  stepWeightKg: number;
  stock: number;
  featured: boolean;
  popularity: number;
  images: string[];
  isDemo: boolean;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  category: string;
  pricePerUnit: number;
  unitLabel: string;
  isWeighted: boolean;
  quantity: number;
  image: string;
}

export interface OrderItemDTO {
  productId: number;
  name: string;
  unitLabel: string;
  pricePerUnit: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderDTO {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: 'livraison' | 'retrait';
  address: string;
  neighborhood: string;
  city: string;
  deliverySlot: string;
  notes: string;
  items: OrderItemDTO[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  channel: 'site' | 'whatsapp';
  isReadByAdmin: boolean;
  createdAt: string;
}

export interface OpeningHour {
  day: string;
  hours: string;
}

export interface StoreSettingsDTO {
  shopName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  city: string;
  hours: OpeningHour[];
  deliveryFee: number;
  freeDeliveryThreshold: number;
  storyTitle: string;
  storyBody: string;
  storyNote: string;
  instagramUrl: string;
  lat: number;
  lng: number;
}

export interface ContactMessageDTO {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}
