// ============================================================
// Product Data Types & Mock Data for Amazon-Style Product Page
// ============================================================

export interface ProductImage {
  id: string;
  src: string;
  alt: string;
  isVideo?: boolean;
  videoThumbnail?: string;
}

export interface SKUVariant {
  colorId: string;
  colorName: string;
  colorHex: string;
  sizeId: string;
  sizeName: string;
  price: number;
  originalPrice: number;
  stock: number;
  images: ProductImage[];
  deliveryDays: number;
  coupon?: { amount: number; label: string };
}

export interface Review {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  helpful: number;
  photos?: string[];
}

export interface RatingDistribution {
  stars: number;
  percentage: number;
  count: number;
}

export interface Specification {
  label: string;
  value: string;
}

export interface RelatedProduct {
  id: string;
  title: string;
  image: string;
  rating: number;
  reviewCount: number;
  price: number;
  originalPrice?: number;
}

export interface PromoTag {
  text: string;
  type: "prime" | "shipping" | "deal" | "new" | "bestseller";
}

// ============================================================
// Breadcrumb data
// ============================================================
export const breadcrumbItems = [
  { label: "Home", href: "#" },
  { label: "Electronics", href: "#" },
  { label: "Headphones", href: "#" },
  { label: "Over-Ear Headphones", href: "#" },
];

// ============================================================
// Product basic info
// ============================================================
export const productInfo = {
  title: "SoundMax Pro X1 — Premium Wireless Noise Cancelling Over-Ear Headphones, Hi-Res Audio, 40H Battery Life, Multipoint Connection",
  brand: "SoundMax",
  brandHref: "#",
  subtitle: "Industry-leading Active Noise Cancellation | Hi-Res Audio Certified | 40-Hour Battery | Multipoint Bluetooth 5.3",
  asin: "SM-PRO-X1-2024",
  ratingValue: 4.7,
  ratingCount: 12847,
  boughtPastMonth: "10K+",
};

// ============================================================
// Color variants
// ============================================================
export const colorVariants = [
  { id: "matte-black", name: "Matte Black", hex: "#1a1a1a" },
  { id: "silver", name: "Silver", hex: "#C0C0C0" },
  { id: "midnight-blue", name: "Midnight Blue", hex: "#1a1a3e" },
];

// ============================================================
// Size variants
// ============================================================
export const sizeVariants = [
  { id: "standard", name: "Standard" },
  { id: "xl", name: "Extra Large (XL)" },
];

// ============================================================
// SKU Matrix — links color+size to price/stock/images
// ============================================================
export const skuMatrix: SKUVariant[] = [
  // Matte Black — Standard
  {
    colorId: "matte-black",
    colorName: "Matte Black",
    colorHex: "#1a1a1a",
    sizeId: "standard",
    sizeName: "Standard",
    price: 249.99,
    originalPrice: 379.99,
    stock: 23,
    deliveryDays: 1,
    coupon: { amount: 200, label: "Save $200 with coupon" },
    images: [
      { id: "bk-1", src: "/product-images/headphone-black-1.png", alt: "SoundMax Pro X1 Matte Black - Front" },
      { id: "bk-2", src: "/product-images/headphone-black-2.png", alt: "SoundMax Pro X1 Matte Black - Side" },
      { id: "bk-3", src: "/product-images/headphone-black-3.png", alt: "SoundMax Pro X1 Matte Black - Folded" },
      { id: "bk-4", src: "/product-images/headphone-detail-cushion.png", alt: "Premium Ear Cushions Detail" },
      { id: "bk-5", src: "/product-images/headphone-detail-controls.png", alt: "Touch Controls Detail" },
      { id: "bk-6", src: "/product-images/headphone-lifestyle.png", alt: "Lifestyle - Wearing in Cafe" },
    ],
  },
  // Matte Black — XL
  {
    colorId: "matte-black",
    colorName: "Matte Black",
    colorHex: "#1a1a1a",
    sizeId: "xl",
    sizeName: "Extra Large (XL)",
    price: 269.99,
    originalPrice: 399.99,
    stock: 3,
    deliveryDays: 2,
    coupon: { amount: 200, label: "Save $200 with coupon" },
    images: [
      { id: "bk-xl-1", src: "/product-images/headphone-black-1.png", alt: "SoundMax Pro X1 XL Matte Black - Front" },
      { id: "bk-xl-2", src: "/product-images/headphone-black-2.png", alt: "SoundMax Pro X1 XL Matte Black - Side" },
      { id: "bk-xl-3", src: "/product-images/headphone-black-3.png", alt: "SoundMax Pro X1 XL Matte Black - Folded" },
    ],
  },
  // Silver — Standard
  {
    colorId: "silver",
    colorName: "Silver",
    colorHex: "#C0C0C0",
    sizeId: "standard",
    sizeName: "Standard",
    price: 259.99,
    originalPrice: 389.99,
    stock: 15,
    deliveryDays: 1,
    images: [
      { id: "sv-1", src: "/product-images/headphone-silver-1.png", alt: "SoundMax Pro X1 Silver - Front" },
      { id: "sv-2", src: "/product-images/headphone-black-2.png", alt: "SoundMax Pro X1 Silver - Side" },
      { id: "sv-3", src: "/product-images/headphone-black-3.png", alt: "SoundMax Pro X1 Silver - Folded" },
      { id: "sv-4", src: "/product-images/headphone-lifestyle.png", alt: "Lifestyle - Wearing" },
    ],
  },
  // Silver — XL
  {
    colorId: "silver",
    colorName: "Silver",
    colorHex: "#C0C0C0",
    sizeId: "xl",
    sizeName: "Extra Large (XL)",
    price: 279.99,
    originalPrice: 409.99,
    stock: 0,
    deliveryDays: 3,
    images: [
      { id: "sv-xl-1", src: "/product-images/headphone-silver-1.png", alt: "SoundMax Pro X1 XL Silver - Front" },
      { id: "sv-xl-2", src: "/product-images/headphone-black-2.png", alt: "SoundMax Pro X1 XL Silver - Side" },
    ],
  },
  // Midnight Blue — Standard
  {
    colorId: "midnight-blue",
    colorName: "Midnight Blue",
    colorHex: "#1a1a3e",
    sizeId: "standard",
    sizeName: "Standard",
    price: 249.99,
    originalPrice: 379.99,
    stock: 8,
    deliveryDays: 1,
    coupon: { amount: 150, label: "Save $150 with coupon" },
    images: [
      { id: "bl-1", src: "/product-images/headphone-blue-1.png", alt: "SoundMax Pro X1 Midnight Blue - Front" },
      { id: "bl-2", src: "/product-images/headphone-black-2.png", alt: "SoundMax Pro X1 Midnight Blue - Side" },
      { id: "bl-3", src: "/product-images/headphone-black-3.png", alt: "SoundMax Pro X1 Midnight Blue - Folded" },
      { id: "bl-4", src: "/product-images/headphone-lifestyle.png", alt: "Lifestyle - Wearing" },
    ],
  },
  // Midnight Blue — XL
  {
    colorId: "midnight-blue",
    colorName: "Midnight Blue",
    colorHex: "#1a1a3e",
    sizeId: "xl",
    sizeName: "Extra Large (XL)",
    price: 269.99,
    originalPrice: 399.99,
    stock: 2,
    deliveryDays: 2,
    coupon: { amount: 150, label: "Save $150 with coupon" },
    images: [
      { id: "bl-xl-1", src: "/product-images/headphone-blue-1.png", alt: "SoundMax Pro X1 XL Midnight Blue - Front" },
      { id: "bl-xl-2", src: "/product-images/headphone-black-2.png", alt: "SoundMax Pro X1 XL Midnight Blue - Side" },
    ],
  },
];

// ============================================================
// Promo Tags
// ============================================================
export const promoTags: PromoTag[] = [
  { text: "Prime", type: "prime" },
  { text: "FREE Delivery", type: "shipping" },
  { text: "Limited Deal", type: "deal" },
  { text: "New Arrival", type: "new" },
  { text: "Best Seller", type: "bestseller" },
];

// ============================================================
// Specifications
// ============================================================
export const specifications: Specification[] = [
  { label: "Brand", value: "SoundMax" },
  { label: "Model", value: "Pro X1" },
  { label: "Color", value: "Matte Black / Silver / Midnight Blue" },
  { label: "Connectivity", value: "Bluetooth 5.3, 3.5mm AUX, USB-C" },
  { label: "Driver Size", value: "40mm Custom Dynamic" },
  { label: "Frequency Response", value: "4Hz - 40kHz" },
  { label: "Impedance", value: "32Ω" },
  { label: "Active Noise Cancellation", value: "Yes (Adaptive ANC)" },
  { label: "Battery Life", value: "40 hours (ANC on) / 60 hours (ANC off)" },
  { label: "Charging Time", value: "USB-C Fast Charge (10 min = 3 hours)" },
  { label: "Weight", value: "250g (Standard) / 268g (XL)" },
  { label: "Microphone", value: "6-mic array with AI noise reduction" },
  { label: "Multipoint", value: "Yes (2 devices simultaneously)" },
  { label: "Codec Support", value: "LDAC, aptX Adaptive, AAC, SBC" },
  { label: "Water Resistance", value: "IPX4" },
  { label: "Foldable", value: "Yes, compact folding design" },
  { label: "App Support", value: "SoundMax App (iOS & Android)" },
  { label: "In The Box", value: "Headphones, USB-C Cable, 3.5mm Cable, Carrying Pouch, Airplane Adapter" },
  { label: "Warranty", value: "2 Years Manufacturer Warranty" },
];

// ============================================================
// Rating Distribution
// ============================================================
export const ratingDistribution: RatingDistribution[] = [
  { stars: 5, percentage: 68, count: 8736 },
  { stars: 4, percentage: 18, count: 2312 },
  { stars: 3, percentage: 8, count: 1028 },
  { stars: 2, percentage: 3, count: 385 },
  { stars: 1, percentage: 3, count: 386 },
];

// ============================================================
// Mock Reviews
// ============================================================
export const reviews: Review[] = [
  {
    id: "r1",
    author: "AudioEnthusiast99",
    avatar: "",
    rating: 5,
    title: "Best noise cancelling headphones I've ever owned",
    body: "I've been using these for about 3 weeks now and I'm absolutely blown away. The noise cancellation is on another level - completely blocks out my open office environment. The sound quality is phenomenal with crystal clear highs and deep, punchy bass. Battery life is incredible, I'm getting about 38-40 hours with ANC on. The comfort is great too, I can wear them for 6+ hours without any fatigue. Highly recommend!",
    date: "2024-12-15",
    verified: true,
    helpful: 234,
    photos: ["/product-images/headphone-black-1.png"],
  },
  {
    id: "r2",
    author: "TechReviewer_Mike",
    avatar: "",
    rating: 5,
    title: "SoundMax knocked it out of the park with this one",
    body: "Coming from Sony XM5s, these are a significant upgrade. The adaptive ANC adjusts perfectly to your environment. The multipoint connection is seamless - I switch between my laptop and phone without any issues. The LDAC codec support makes a noticeable difference in audio quality. Build quality feels premium and the matte black finish looks sleek. The touch controls are intuitive and responsive.",
    date: "2024-12-10",
    verified: true,
    helpful: 187,
    photos: [],
  },
  {
    id: "r3",
    author: "Sarah_MusicLover",
    avatar: "",
    rating: 4,
    title: "Almost perfect, minor fit issue for smaller heads",
    body: "The sound quality and noise cancellation are outstanding. I love the app EQ customization. My only minor complaint is that the standard size is slightly loose on my smaller head. The clamping force could be a bit stronger. That said, the audio experience more than makes up for it. The 40-hour battery claim is accurate in my testing.",
    date: "2024-12-08",
    verified: true,
    helpful: 89,
    photos: [],
  },
  {
    id: "r4",
    author: "FrequentTraveler_JD",
    avatar: "",
    rating: 5,
    title: "Essential for travel - game changer",
    body: "Used these on a 14-hour international flight and they were incredible. The ANC completely eliminated the engine noise. I watched 4 movies and still had battery left when I landed. The folding design makes them compact enough for the carrying pouch. The quick charge feature saved me at the airport when I forgot to charge - 10 minutes gave me 3 hours of playback!",
    date: "2024-12-05",
    verified: true,
    helpful: 156,
    photos: ["/product-images/headphone-black-3.png", "/product-images/headphone-lifestyle.png"],
  },
  {
    id: "r5",
    author: "RemoteWorker2024",
    avatar: "",
    rating: 4,
    title: "Great for work calls, excellent microphone quality",
    body: "My colleagues say I sound crystal clear on Zoom calls. The 6-mic array with AI noise reduction really works - it filters out my dog barking and keyboard clicks. The multipoint connection is a lifesaver for switching between calls on my laptop and music on my phone. Only wish the carrying case was a bit more premium for this price point.",
    date: "2024-11-28",
    verified: true,
    helpful: 67,
    photos: [],
  },
  {
    id: "r6",
    author: "BudgetBuyer_Alex",
    avatar: "",
    rating: 3,
    title: "Good but not worth the full price",
    body: "At the discounted price with coupon, these are excellent. At full MSRP, I'd say there are better value options. The sound is great and ANC is top-tier, but for $379 I expected a hard carrying case and more premium materials. The plastic feels a bit cheap compared to competitors. Sound quality and ANC are definitely 5 stars, build quality brings it to 3.",
    date: "2024-11-20",
    verified: true,
    helpful: 45,
    photos: [],
  },
];

// ============================================================
// Related Products
// ============================================================
export const relatedProducts: RelatedProduct[] = [
  {
    id: "rp1",
    title: "SoundMax AirBuds Pro — True Wireless Earbuds with ANC, 30H Battery",
    image: "/product-images/related-earbuds.png",
    rating: 4.5,
    reviewCount: 8923,
    price: 129.99,
    originalPrice: 179.99,
  },
  {
    id: "rp2",
    title: "SoundMax BoomBox Mini — Portable Bluetooth Speaker, Waterproof IP67",
    image: "/product-images/related-speaker.png",
    rating: 4.6,
    reviewCount: 5641,
    price: 79.99,
    originalPrice: 99.99,
  },
  {
    id: "rp3",
    title: "Premium Hard Carrying Case for SoundMax Pro X1 Headphones",
    image: "/product-images/related-case.png",
    rating: 4.8,
    reviewCount: 2156,
    price: 29.99,
  },
  {
    id: "rp4",
    title: "SoundMax Audio Cable — Premium 3.5mm to 3.5mm, Gold Plated, 4ft",
    image: "/product-images/related-cable.png",
    rating: 4.4,
    reviewCount: 3789,
    price: 12.99,
    originalPrice: 19.99,
  },
  {
    id: "rp5",
    title: "SoundMax Pro X1 Replacement Ear Cushions — Memory Foam, Pack of 2",
    image: "/product-images/headphone-detail-cushion.png",
    rating: 4.7,
    reviewCount: 1234,
    price: 24.99,
  },
];

// ============================================================
// Helper functions
// ============================================================
export function getSKU(colorId: string, sizeId: string): SKUVariant | undefined {
  return skuMatrix.find((sku) => sku.colorId === colorId && sku.sizeId === sizeId);
}

export function getAvailableSizes(colorId: string) {
  return skuMatrix.filter((sku) => sku.colorId === colorId);
}

export function getDiscountPercent(price: number, originalPrice: number): number {
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function formatPrice(price: number): string {
  return price.toFixed(2);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}
