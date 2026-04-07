'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ShoppingCart,
  Heart,
  MapPin,
  Clock,
  Minus,
  Plus,
  ArrowLeft,
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Package,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useProductStore } from '@/lib/product-store';
import { useT } from '@/lib/i18n';
import { cn } from '@/lib/utils';

// ============================================================
// Types
// ============================================================
interface DBProduct {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  brand: string;
  price: number;
  originalPrice: number;
  stock: number;
  category: string;
  imageUrl: string;
  images: string;
  specifications: string;
  rating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Spec {
  label: string;
  value: string;
}

// ============================================================
// Helpers
// ============================================================
function parseImages(imagesJson: string, fallback: string): string[] {
  try {
    const parsed = JSON.parse(imagesJson);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every((u: string) => typeof u === 'string' && u.length > 0)) {
      return parsed;
    }
  } catch { /* ignore */ }
  return [fallback];
}

function parseSpecs(specsJson: string): Spec[] {
  try {
    const parsed = JSON.parse(specsJson);
    if (Array.isArray(parsed)) return parsed;
  } catch { /* ignore */ }
  return [];
}

function getDiscountPercent(price: number, originalPrice: number): number {
  if (originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

// ============================================================
// Star Rating Component
// ============================================================
function StarRating({ rating, size = 'md', showNumber = true }: { rating: number; size?: 'sm' | 'md'; showNumber?: boolean }) {
  const sz = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5';
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(sz, star <= Math.round(rating) ? 'text-[#FFA41C] fill-[#FFA41C]' : 'text-[#DDD] fill-[#DDD]')}
        />
      ))}
      {showNumber && (
        <span className="text-[#007185] text-xs ms-0.5">{rating}</span>
      )}
    </div>
  );
}

// ============================================================
// Image Magnifier (desktop only)
// ============================================================
function ImageMagnifier({
  imageSrc,
  containerRef,
  isRTL,
}: {
  imageSrc: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
  isRTL: boolean;
}) {
  const [isHovering, setIsHovering] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const ZOOM_FACTOR = 2.5;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const clampedX = Math.max(0, Math.min(x, rect.width));
      const clampedY = Math.max(0, Math.min(y, rect.height));
      setZoomPosition({ x: (clampedX / rect.width) * 100, y: (clampedY / rect.height) * 100 });
      setCursorPosition({ x: clampedX, y: clampedY });
    },
    [containerRef]
  );

  return (
    <div
      className="hidden md:flex absolute inset-0 z-10"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {isHovering && (
        <div
          className="pointer-events-none absolute z-20 rounded-full border-2 border-[#C7511F]/60"
          style={{
            width: '120px',
            height: '120px',
            left: `${cursorPosition.x - 60}px`,
            top: `${cursorPosition.y - 60}px`,
          }}
        />
      )}
      <div
        className={cn(
          'absolute top-0 w-full h-full rounded-sm overflow-hidden transition-opacity duration-150',
          isRTL
            ? 'right-full mr-2'
            : 'left-full ml-2',
          isHovering ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{
          backgroundImage: `url(${imageSrc})`,
          backgroundSize: `${ZOOM_FACTOR * 100}%`,
          backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
          backgroundRepeat: 'no-repeat',
          backgroundColor: '#fff',
        }}
      />
    </div>
  );
}

// ============================================================
// Lightbox
// ============================================================
function Lightbox({
  images,
  initialIndex,
  onClose,
  isRTL,
}: {
  images: string[];
  initialIndex: number;
  onClose: () => void;
  isRTL: boolean;
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') { if (isRTL) { goNext(); } else { goPrev(); } }
      if (e.key === 'ArrowRight') { if (isRTL) { goPrev(); } else { goNext(); } }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, goPrev, goNext, isRTL]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <button onClick={onClose} className="absolute top-4 end-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer">
        <X className="h-6 w-6" />
      </button>
      <div className="absolute top-4 start-4 z-50 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white">
        {currentIndex + 1} / {images.length}
      </div>
      {images.length > 1 && (
        <button onClick={goPrev} className="absolute start-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer">
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      <div className="relative h-[80vh] w-[80vw] max-w-4xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative h-full w-full"
          >
            <Image src={images[currentIndex]} alt={`Image ${currentIndex + 1}`} fill className="object-contain" sizes="(max-width: 768px) 90vw, 80vw" />
          </motion.div>
        </AnimatePresence>
      </div>
      {images.length > 1 && (
        <button onClick={goNext} className="absolute end-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer">
          <ChevronRight className="h-6 w-6" />
        </button>
      )}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 flex gap-1.5 overflow-hidden rounded-lg bg-white/10 p-2 backdrop-blur-sm">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={cn(
                'relative h-12 w-12 flex-shrink-0 overflow-hidden rounded transition-all',
                idx === currentIndex ? 'ring-2 ring-white opacity-100' : 'opacity-50 hover:opacity-80'
              )}
            >
              <Image src={img} alt={`Thumb ${idx + 1}`} fill className="object-cover" sizes="48px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// Loading Skeleton
// ============================================================
function LoadingSkeleton() {
  return (
    <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8 py-6 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,40%)_minmax(0,35%)_280px] gap-6">
        <div className="space-y-4">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <div className="flex gap-2">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="w-14 h-14 rounded" />)}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-full" />
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-8 w-full rounded-lg" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Main Product Detail Page Component
// ============================================================
export default function ProductDetailPage() {
  const { t, locale, isRTL } = useT();
  const selectedProductId = useProductStore((s) => s.selectedProductId);
  const navigateTo = useProductStore((s) => s.navigateTo);
  const setQuantity = useProductStore((s) => s.setQuantity);
  const quantity = useProductStore((s) => s.quantity);
  const addToCart = useProductStore((s) => s.addToCart);
  const cartItemCount = useProductStore((s) => s.cartItemCount);
  const addToCartFeedback = useProductStore((s) => s.addToCartFeedback);
  const toggleWishlist = useProductStore((s) => s.toggleWishlist);
  const wishlistActive = useProductStore((s) => s.wishlistActive);

  const [product, setProduct] = useState<DBProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Image state
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const mainContainerRef = useRef<HTMLDivElement>(null);

  // Tab state
  const [activeTab, setActiveTab] = useState<'specifications' | 'description'>('specifications');

  // Countdown timer
  const [countdown, setCountdown] = useState({ hours: 0, minutes: 0 });

  // Fetch product
  useEffect(() => {
    if (!selectedProductId) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    setLoading(true);
    setNotFound(false);
    setSelectedImageIndex(0);
    setQuantity(1);

    fetch(`/api/products/${selectedProductId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data) => {
        if (data.product) {
          setProduct(data.product);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [selectedProductId, setQuantity]);

  // Countdown to end of day
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = end.getTime() - now.getTime();
      setCountdown({
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      });
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  // Computed values
  const images = useMemo(() => {
    if (!product) return [];
    return parseImages(product.images, product.imageUrl);
  }, [product]);

  const specs = useMemo(() => {
    if (!product) return [];
    return parseSpecs(product.specifications);
  }, [product]);

  const discount = useMemo(() => {
    if (!product) return 0;
    return getDiscountPercent(product.price, product.originalPrice);
  }, [product]);

  const deliveryDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1 + Math.floor(Math.random() * 3));
    return d;
  }, [product?.id]);

  const title = locale === 'ar' && product?.titleAr ? product.titleAr : (product?.title || '');
  const description = locale === 'ar' && product?.descriptionAr ? product.descriptionAr : (product?.description || '');

  // Stock status
  const stockStatus = useMemo(() => {
    if (!product) return 'unknown';
    if (product.stock === 0) return 'out_of_stock';
    if (product.stock < 5) return 'low_stock';
    return 'in_stock';
  }, [product]);

  // Not found
  if (!loading && notFound) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8 py-20 text-center"
      >
        <div className="max-w-md mx-auto">
          <div className="w-20 h-20 bg-[#F7F8F8] rounded-full flex items-center justify-center mx-auto mb-6">
            <Package className="w-10 h-10 text-[#565959]" />
          </div>
          <h2 className="text-2xl font-bold text-[#0F1111] mb-3">
            {locale === 'ar' ? 'المنتج غير موجود' : 'Product Not Found'}
          </h2>
          <p className="text-[#565959] mb-6">
            {locale === 'ar' ? 'عذراً، لم نتمكن من العثور على المنتج المطلوب.' : 'Sorry, we could not find the product you were looking for.'}
          </p>
          <Button
            onClick={() => navigateTo('home')}
            className="bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] font-bold rounded-full px-8 cursor-pointer"
          >
            {locale === 'ar' ? (
              <span className="flex items-center gap-2"><ArrowRight className="w-4 h-4" /> {t('breadcrumb.home')}</span>
            ) : (
              <span className="flex items-center gap-2"><ArrowLeft className="w-4 h-4" /> {t('breadcrumb.home')}</span>
            )}
          </Button>
        </div>
      </motion.div>
    );
  }

  if (loading) return <LoadingSkeleton />;
  if (!product) return null;

  const isAr = locale === 'ar';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex-1"
    >
      <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-[#007185] mb-4 flex-wrap">
          <button onClick={() => navigateTo('home')} className="hover:text-[#C7511F] hover:underline cursor-pointer">
            {t('breadcrumb.home')}
          </button>
          <span className="text-[#565959]">›</span>
          <span className="text-[#0F1111]">{product.category}</span>
          <span className="text-[#565959]">›</span>
          <span className="text-[#0F1111] line-clamp-1 max-w-[300px]">{title}</span>
        </nav>

        {/* Three-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,40%)_minmax(0,35%)_280px] gap-4 lg:gap-6 pb-8">
          {/* ====== LEFT: Image Gallery ====== */}
          <div className="w-full lg:sticky lg:top-[104px] lg:self-start">
            <div className="flex flex-col">
              {/* Main Image */}
              <div
                ref={mainContainerRef}
                className="relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-lg border border-[#DDD] bg-white"
                onClick={() => setLightboxOpen(true)}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`main-${selectedImageIndex}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={images[selectedImageIndex]}
                      alt={title}
                      fill
                      className="object-contain p-4"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      priority
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Zoom icon (mobile) */}
                <div className="absolute bottom-3 end-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#0F1111] shadow-sm md:hidden">
                  <ZoomIn className="h-4 w-4" />
                </div>

                {/* Magnifier (desktop) */}
                <ImageMagnifier
                  imageSrc={images[selectedImageIndex]}
                  containerRef={mainContainerRef}
                  isRTL={isRTL}
                />
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto scroll-smooth pb-1" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      onMouseEnter={() => setSelectedImageIndex(idx)}
                      className={cn(
                        'relative flex-shrink-0 overflow-hidden rounded border-2 transition-all h-[60px] w-[60px]',
                        idx === selectedImageIndex
                          ? 'border-[#0F1111]'
                          : 'border-[#DDD] hover:border-[#C7511F]'
                      )}
                    >
                      <Image src={img} alt={`Thumb ${idx + 1}`} fill className="object-contain p-0.5" sizes="60px" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Lightbox */}
            {lightboxOpen && (
              <Lightbox
                images={images}
                initialIndex={selectedImageIndex}
                onClose={() => setLightboxOpen(false)}
                isRTL={isRTL}
              />
            )}
          </div>

          {/* ====== MIDDLE: Product Info ====== */}
          <div className="w-full mt-4 lg:mt-0">
            {/* Brand */}
            <a href="#" className="text-[#007185] text-sm hover:text-[#C7511F] hover:underline">
              {t('product.visit.store', { brand: product.brand })}
            </a>

            {/* Title */}
            <h1 className="text-xl sm:text-2xl font-normal text-[#0F1111] mt-2 leading-tight line-clamp-3">
              {title}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-2">
              <StarRating rating={product.rating} size="sm" />
              <span className="text-[#565959] text-sm">
                {product.reviewCount.toLocaleString()} {t('product.ratings', { count: product.reviewCount.toLocaleString() })}
              </span>
            </div>

            {/* Price */}
            <div className="mt-3 p-3 bg-[#F7F8F8] rounded-lg inline-block">
              {discount > 0 && (
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-[#CC0C39] text-white text-xs font-bold px-2 py-0.5 rounded">
                    {discount}% {isAr ? 'خصم' : 'off'}
                  </span>
                </div>
              )}
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-2xl sm:text-3xl text-[#B12704] font-medium">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-[#565959] text-base line-through">
                    List: ${product.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="mt-4 text-[#0F1111] text-sm leading-relaxed whitespace-pre-line">
              {description}
            </div>

            {/* Stock */}
            <div className="mt-4">
              {stockStatus === 'in_stock' && (
                <span className="text-sm text-[#067D62] font-medium">✓ {t('buy.in.stock')}</span>
              )}
              {stockStatus === 'low_stock' && (
                <span className="text-sm text-[#B12704] font-medium">
                  {t('buy.only.left', { count: product.stock })}
                </span>
              )}
              {stockStatus === 'out_of_stock' && (
                <span className="text-sm text-[#B12704] font-medium">{t('buy.currently.unavailable')}</span>
              )}
            </div>

            {/* Delivery info (mobile inline) */}
            <div className="mt-4 lg:hidden">
              <div className="flex items-center gap-2 text-sm text-[#0F1111]">
                <Truck className="w-4 h-4 text-[#565959]" />
                <span>{isAr ? 'التوصيل المجاني' : 'FREE Shipping'}</span>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-[#DDD] mt-4 pt-4" />

            {/* Mini specs preview */}
            {specs.length > 0 && (
              <div className="mt-2">
                <p className="text-xs text-[#565959] mb-1">{t('spec.title')}:</p>
                <div className="flex flex-wrap gap-1.5">
                  {specs.slice(0, 5).map((spec, idx) => (
                    <span key={idx} className="text-xs bg-[#F7F8F8] border border-[#DDD] rounded px-2 py-1 text-[#0F1111]">
                      <span className="font-medium">{spec.label}:</span> {spec.value}
                    </span>
                  ))}
                  {specs.length > 5 && (
                    <button
                      onClick={() => setActiveTab('specifications')}
                      className="text-xs text-[#007185] hover:text-[#C7511F] hover:underline cursor-pointer px-2 py-1"
                    >
                      +{specs.length - 5} {isAr ? 'أكثر' : 'more'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ====== RIGHT: Buy Box ====== */}
          <div className="w-full mt-4 lg:mt-0">
            <div className="rounded-lg border border-[#DDD] p-4 space-y-3">
              {/* Price */}
              <div className="flex items-baseline gap-2">
                <span className="text-xl text-[#B12704] font-medium">${product.price.toFixed(2)}</span>
                {product.originalPrice > product.price && (
                  <span className="text-[#565959] text-sm line-through">${product.originalPrice.toFixed(2)}</span>
                )}
              </div>

              {/* Deliver to */}
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#007185]" />
                <div>
                  <span className="text-xs text-[#0F1111]">
                    {t('buy.deliver.to')}{' '}
                    <span className="font-bold">{isAr ? 'دمشق' : 'Damascus'}</span>
                  </span>
                </div>
              </div>

              {/* Free delivery */}
              <div className="text-sm text-[#0F1111]">
                <span className="text-[#067D62] font-medium">{t('buy.free.delivery')}</span>
                <span className="text-[#565959] ms-1">
                  {deliveryDate.toLocaleDateString(isAr ? 'ar-SY' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </span>
              </div>

              {/* Order within countdown */}
              <div className="flex items-center gap-2 text-sm text-[#0F1111]">
                <Clock className="w-4 h-4 text-[#565959]" />
                <span>
                  {t('buy.order.within', { hours: countdown.hours, minutes: countdown.minutes })}
                </span>
              </div>

              {/* Stock status */}
              <div>
                {stockStatus === 'in_stock' && (
                  <span className="text-sm text-[#067D62] font-medium">✓ {t('buy.in.stock')}</span>
                )}
                {stockStatus === 'low_stock' && (
                  <span className="text-sm text-[#B12704] font-medium">
                    {t('buy.only.left', { count: product.stock })}
                  </span>
                )}
                {stockStatus === 'out_of_stock' && (
                  <span className="text-sm text-[#B12704] font-medium">{t('buy.currently.unavailable')}</span>
                )}
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-[#0F1111]">{t('buy.qty')}</span>
                <div className="flex items-center border border-[#DDD] rounded">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="w-8 h-8 flex items-center justify-center text-[#0F1111] hover:bg-[#F7F8F8] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed rounded-s"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium border-x border-[#DDD]">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    className="w-8 h-8 flex items-center justify-center text-[#0F1111] hover:bg-[#F7F8F8] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed rounded-e"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Add to Cart */}
              <button
                onClick={addToCart}
                disabled={stockStatus === 'out_of_stock'}
                className={cn(
                  'w-full h-10 rounded-full font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer',
                  addToCartFeedback
                    ? 'bg-[#067D62] text-white'
                    : 'bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111]',
                  stockStatus === 'out_of_stock' && 'opacity-50 cursor-not-allowed'
                )}
              >
                <ShoppingCart className="w-4 h-4" />
                {addToCartFeedback ? t('buy.added.to.cart') : t('buy.add.to.cart')}
              </button>

              {/* Buy Now */}
              <button
                disabled={stockStatus === 'out_of_stock'}
                className={cn(
                  'w-full h-10 rounded-full font-bold text-sm bg-[#FFA41C] hover:bg-[#FA8900] text-[#0F1111] transition-all cursor-pointer',
                  stockStatus === 'out_of_stock' && 'opacity-50 cursor-not-allowed'
                )}
              >
                {t('buy.buy.now')}
              </button>

              {/* Wishlist */}
              <button
                onClick={toggleWishlist}
                className="w-full h-10 rounded-full border border-[#DDD] text-sm text-[#007185] hover:bg-[#F7F8F8] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Heart className={cn('w-4 h-4', wishlistActive ? 'fill-[#E74C3C] text-[#E74C3C]' : '')} />
                {wishlistActive ? (isAr ? 'تمت الإضافة' : 'Added to Wishlist') : t('buy.add.to.list')}
              </button>

              {/* Security info */}
              <div className="border-t border-[#DDD] pt-3 space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#565959]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t('buy.secure.transaction')}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#565959]">
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('buy.easy.returns')}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#565959]">
                  <Truck className="w-4 h-4" />
                  <span>{t('buy.fast.shipping')}</span>
                </div>
              </div>

              {/* Ships from */}
              <div className="text-xs text-[#565959]">
                <span>{t('buy.ships.from')}</span>{' '}
                <span className="font-medium text-[#007185]">{product.brand || 'SoundMax'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ====== TABS Section ====== */}
        <div className="border-t border-[#DDD] py-6">
          {/* Tab bar */}
          <div className="flex border-b border-[#DDD] gap-0">
            <button
              onClick={() => setActiveTab('specifications')}
              className={cn(
                'px-4 sm:px-6 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer',
                activeTab === 'specifications'
                  ? 'border-[#FF9900] text-[#FF9900]'
                  : 'border-transparent text-[#007185] hover:text-[#C7511F]'
              )}
            >
              {t('tab.specifications')}
            </button>
            <button
              onClick={() => setActiveTab('description')}
              className={cn(
                'px-4 sm:px-6 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer',
                activeTab === 'description'
                  ? 'border-[#FF9900] text-[#FF9900]'
                  : 'border-transparent text-[#007185] hover:text-[#C7511F]'
              )}
            >
              {isAr ? 'الوصف' : 'Description'}
            </button>
          </div>

          {/* Tab content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="mt-4"
            >
              {activeTab === 'specifications' && (
                <div className="max-w-3xl">
                  <h3 className="text-lg font-bold text-[#0F1111] mb-3">{t('spec.title')}</h3>
                  {specs.length > 0 ? (
                    <table className="w-full border-collapse text-sm">
                      <tbody>
                        {specs.map((spec, idx) => (
                          <tr key={idx} className={idx % 2 === 0 ? 'bg-[#F7F8F8]' : 'bg-white'}>
                            <td className="px-4 py-2.5 text-[#0F1111] font-medium w-[180px] border border-[#E0E0E0]">
                              {spec.label}
                            </td>
                            <td className="px-4 py-2.5 text-[#0F1111] border border-[#E0E0E0]">
                              {spec.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-[#565959] text-sm">
                      {isAr ? 'لا تتوفر مواصفات لهذا المنتج.' : 'No specifications available for this product.'}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'description' && (
                <div className="max-w-3xl">
                  <h3 className="text-lg font-bold text-[#0F1111] mb-3">
                    {isAr ? 'وصف المنتج' : 'Product Description'}
                  </h3>
                  <div className="text-sm text-[#0F1111] leading-relaxed whitespace-pre-line bg-[#F7F8F8] rounded-lg p-6 border border-[#DDD]">
                    {description || (isAr ? 'لا يتوفر وصف لهذا المنتج.' : 'No description available for this product.')}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
