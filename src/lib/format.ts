import type { ProductDTO, StoreSettingsDTO } from './types';

export function formatPriceFcfa(amount: number): string {
  const rounded = Math.round(amount);
  return `${new Intl.NumberFormat('fr-FR').format(rounded)} FCFA`;
}

export function formatQuantityLabel(quantity: number, unitLabel: string): string {
  const formattedQty = Number.isInteger(quantity)
    ? String(quantity)
    : quantity.toFixed(1).replace('.', ',');
  return `${formattedQty} ${unitLabel}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith('/assets/')) return trimmed;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '/assets/generated/hero_prime_cuts_1796381186083.jpg';
}

export function mapProductRow(row: {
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
  minWeightKg: string;
  stepWeightKg: string;
  stock: number;
  featured: boolean;
  popularity: number;
  imagesJson: string;
  isDemo: boolean;
}): ProductDTO {
  let images: string[] = [];
  try {
    const parsed = JSON.parse(row.imagesJson);
    if (Array.isArray(parsed)) {
      images = parsed.filter((item): item is string => typeof item === 'string');
    }
  } catch {
    images = [];
  }
  if (images.length === 0) {
    images = ['/assets/generated/hero_prime_cuts_1796381186083.jpg'];
  }

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    meatType: row.meatType,
    description: row.description,
    preparationInfo: row.preparationInfo,
    pricePerUnit: row.pricePerUnit,
    unitLabel: row.unitLabel,
    isWeighted: row.isWeighted,
    minWeightKg: Number.parseFloat(row.minWeightKg) || 0.5,
    stepWeightKg: Number.parseFloat(row.stepWeightKg) || 0.5,
    stock: row.stock,
    featured: row.featured,
    popularity: row.popularity,
    images,
    isDemo: row.isDemo,
  };
}

export function mapSettingsRow(row: {
  shopName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  city: string;
  hoursJson: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  storyTitle: string;
  storyBody: string;
  storyNote: string;
  instagramUrl: string;
  lat: string;
  lng: string;
}): StoreSettingsDTO {
  let hours = [{ day: 'Lundi - Samedi', hours: '08:30 – 20:30' }];
  try {
    const parsed = JSON.parse(row.hoursJson);
    if (Array.isArray(parsed)) {
      hours = parsed;
    }
  } catch {
    // keep default
  }
  return {
    shopName: row.shopName,
    tagline: row.tagline,
    phone: row.phone,
    whatsappNumber: row.whatsappNumber,
    email: row.email,
    address: row.address,
    city: row.city,
    hours,
    deliveryFee: row.deliveryFee,
    freeDeliveryThreshold: row.freeDeliveryThreshold,
    storyTitle: row.storyTitle,
    storyBody: row.storyBody,
    storyNote: row.storyNote,
    instagramUrl: row.instagramUrl,
    lat: Number.parseFloat(row.lat) || 14.7167,
    lng: Number.parseFloat(row.lng) || -17.4677,
  };
}
