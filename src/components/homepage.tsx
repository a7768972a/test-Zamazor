'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  ChevronRight,
  ChevronLeft,
  Clock,
  TrendingUp,
  Sparkles,
  Zap,
  ArrowRight,
  ArrowLeft,
  Package,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useT } from '@/lib/i18n';
import { useProductStore, type PageView } from '@/lib/product-store';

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

interface HeroSlide {
  image: string;
  title: string;
  subtitle: string;
  cta: string;
}

interface CategoryItem {
  image: string;
  translationKey: string;
}

// ============================================================
// Helpers
// ============================================================
function getDiscountPercent(price: number, originalPrice: number): number {
  if (originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

// ============================================================
// Homepage Component
// ============================================================
export default function Homepage() {
  const { t, isRTL } = useT();
  const navigateTo = useProductStore((s) => s.navigateTo);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Banner Carousel */}
      <HeroBanner navigateTo={navigateTo} isRTL={isRTL} t={t} />

      {/* Shop by Category */}
      <CategorySection t={t} />

      {/* Deals of the Day */}
      <DealsSection t={t} navigateTo={navigateTo} isRTL={isRTL} />

      {/* Trending Products */}
      <TrendingSection t={t} navigateTo={navigateTo} isRTL={isRTL} />

      {/* Best Sellers */}
      <BestSellersSection t={t} navigateTo={navigateTo} isRTL={isRTL} />

      {/* Sign-In Banner */}
      <SignInBanner />
    </div>
  );
}

// ============================================================
// 1. Hero Banner Carousel
// ============================================================
function HeroBanner({
  navigateTo,
  isRTL,
  t,
}: {
  navigateTo: (page: PageView, productId?: string) => void;
  isRTL: () => boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  const slides: HeroSlide[] = [
    {
      image: '/homepage-images/hero-tech.png',
      title: 'SoundMax Pro X1',
      subtitle: t('home.hero.subtitle'),
      cta: t('home.shop.now'),
    },
    {
      image: '/homepage-images/hero-headphones.png',
      title: isRTL() ? 'صوت متميز' : 'Premium Audio',
      subtitle: isRTL() ? 'استمتع بجودة صوت الاستوديو' : 'Experience studio-quality sound',
      cta: t('home.shop.now'),
    },
    {
      image: '/homepage-images/hero-watches.png',
      title: isRTL() ? 'وصل حديثاً' : 'New Arrivals',
      subtitle: isRTL() ? 'اكتشف أحدث مجموعتنا' : 'Discover our latest collection',
      cta: t('home.shop.now'),
    },
  ];

  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = useCallback(
    (index: number) => {
      setCurrent((index + slides.length) % slides.length);
    },
    [slides.length]
  );

  useEffect(() => {
    if (!isHovered) {
      timerRef.current = setInterval(() => {
        setCurrent((prev) => (prev + 1) % slides.length);
      }, 5000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isHovered, slides.length]);

  const PrevArrow = isRTL() ? ChevronRight : ChevronLeft;
  const NextArrow = isRTL() ? ChevronLeft : ChevronRight;

  return (
    <div
      className="relative w-full h-[280px] sm:h-[380px] md:h-[460px] lg:h-[520px] overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <Image
            src={slides[current].image}
            alt={slides[current].title}
            fill
            className="object-cover"
            priority={current === 0}
            sizes="100vw"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div
            className={`absolute inset-0 bg-gradient-to-r from-black/50 to-transparent ${
              isRTL() ? 'bg-gradient-to-l from-black/50 to-transparent' : ''
            }`}
          />
        </motion.div>
      </AnimatePresence>

      {/* Text overlay */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-24 max-w-[600px] z-10"
        >
          <h2 className="text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-3 drop-shadow-lg">
            {slides[current].title}
          </h2>
          <p className="text-white/90 text-sm sm:text-base md:text-lg mb-4 sm:mb-6 drop-shadow-md line-clamp-2">
            {slides[current].subtitle}
          </p>
          <button
            onClick={() => navigateTo('home')}
            className="bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] font-bold text-sm sm:text-base px-6 sm:px-8 py-2.5 sm:py-3 rounded-full w-fit shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 cursor-pointer"
          >
            {slides[current].cta}
          </button>
        </motion.div>
      </AnimatePresence>

      {/* Arrow buttons */}
      <button
        onClick={() => goTo(current - 1)}
        className="absolute top-1/2 -translate-y-1/2 start-3 sm:start-5 z-20 bg-white/80 hover:bg-white border border-white/60 rounded-full p-2 sm:p-2.5 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 cursor-pointer"
        aria-label="Previous slide"
      >
        <PrevArrow className="w-5 h-5 sm:w-6 sm:h-6 text-[#0F1111]" />
      </button>
      <button
        onClick={() => goTo(current + 1)}
        className="absolute top-1/2 -translate-y-1/2 end-3 sm:end-5 z-20 bg-white/80 hover:bg-white border border-white/60 rounded-full p-2 sm:p-2.5 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 cursor-pointer"
        aria-label="Next slide"
      >
        <NextArrow className="w-5 h-5 sm:w-6 sm:h-6 text-[#0F1111]" />
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`rounded-full transition-all duration-300 cursor-pointer ${
              idx === current
                ? 'bg-white w-6 sm:w-8 h-2.5 sm:h-3'
                : 'bg-white/50 hover:bg-white/70 w-2.5 sm:w-3 h-2.5 sm:h-3'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================================
// 2. Shop by Category Section
// ============================================================
function CategorySection({
  t,
}: {
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  const categories: CategoryItem[] = [
    { image: '/homepage-images/cat-electronics.png', translationKey: 'home.cat.electronics' },
    { image: '/homepage-images/cat-fashion.png', translationKey: 'home.cat.fashion' },
    { image: '/homepage-images/cat-home.png', translationKey: 'home.cat.home' },
    { image: '/homepage-images/cat-beauty.png', translationKey: 'home.cat.beauty' },
    { image: '/homepage-images/cat-sports.png', translationKey: 'home.cat.sports' },
  ];

  return (
    <section className="bg-white py-6 sm:py-8">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8">
        <h2 className="text-[#0F1111] text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
          {t('home.categories')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.translationKey}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="group cursor-pointer"
            >
              <div className="relative aspect-square rounded-lg overflow-hidden border border-[#DDD] bg-white hover:shadow-lg hover:scale-[1.03] transition-all duration-300">
                <Image
                  src={cat.image}
                  alt={t(cat.translationKey)}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                  sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                />
              </div>
              <p className="text-[#0F1111] text-xs sm:text-sm font-medium mt-2 text-center group-hover:text-[#C7511F] transition-colors">
                {t(cat.translationKey)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// Star Rating Helper
// ============================================================
function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconSize} ${
            star <= Math.round(rating)
              ? 'text-[#FFA41C] fill-[#FFA41C]'
              : 'text-[#DDD] fill-[#DDD]'
          }`}
        />
      ))}
      <span className="text-[#007185] text-xs ml-1">{rating}</span>
    </div>
  );
}

// ============================================================
// Product Card Skeleton
// ============================================================
function ProductCardSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <Skeleton className="aspect-square w-full rounded-lg" />
      <div className="p-2.5 space-y-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-2/3" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}

// ============================================================
// Shared Product Card for API Products
// ============================================================
function ProductCard({
  product,
  locale,
  onClick,
  showBadge,
  badgeIndex,
  t,
}: {
  product: DBProduct;
  locale: string;
  onClick: () => void;
  showBadge?: boolean;
  badgeIndex?: number;
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  const isAr = locale === 'ar';
  const title = isAr && product.titleAr ? product.titleAr : product.title;
  const discount = getDiscountPercent(product.price, product.originalPrice);

  return (
    <motion.div
      onClick={onClick}
      className="bg-white border border-[#DDD] rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-300 group/card relative"
    >
      {/* Badge */}
      {showBadge && badgeIndex !== undefined && (
        <span className="absolute top-2 start-2 z-10 bg-[#232F3E] text-white text-[9px] sm:text-[10px] font-bold px-2 py-1 rounded-b-lg">
          #{badgeIndex + 1} {t('promo.best.seller')}
        </span>
      )}
      {/* Discount badge */}
      {discount > 0 && (
        <span className="absolute top-2 end-2 z-10 bg-[#B12704] text-white text-[10px] sm:text-xs font-bold px-1.5 py-0.5 rounded">
          -{discount}%
        </span>
      )}
      {/* Image */}
      <div className="relative aspect-square bg-[#F7F8F8] p-3">
        <Image
          src={product.imageUrl || '/homepage-images/hero-tech.png'}
          alt={title}
          fill
          className="object-contain group-hover/card:scale-105 transition-transform duration-300"
          sizes="180px"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
      </div>
      {/* Info */}
      <div className="p-2.5 sm:p-3">
        <h3 className="text-[#0F1111] text-xs sm:text-sm font-medium line-clamp-2 mb-1.5 leading-tight">
          {title}
        </h3>
        <StarRating rating={product.rating} size="sm" />
        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
          <span className="text-[#B12704] text-sm sm:text-base font-medium">
            ${product.price.toFixed(2)}
          </span>
          {product.originalPrice > product.price && (
            <span className="text-[#565959] text-[11px] sm:text-xs line-through">
              ${product.originalPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================
// 3. Deals of the Day Section
// ============================================================
function DealsSection({
  t,
  navigateTo,
  isRTL,
}: {
  t: (key: string, params?: Record<string, string | number>) => string;
  navigateTo: (page: PageView, productId?: string) => void;
  isRTL: () => boolean;
}) {
  const { locale } = useT();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [products, setProducts] = useState<DBProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch discounted products
  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        const all = data.products || [];
        setProducts(all.filter((p: DBProduct) => p.isActive && p.originalPrice > p.price));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Countdown to end of day
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const endOfDay = new Date(now);
      endOfDay.setHours(23, 59, 59, 999);
      const diff = endOfDay.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ hours, minutes, seconds });
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = 400;
    const rtl = isRTL();
    if (direction === 'left') {
      scrollRef.current.scrollBy({ left: rtl ? scrollAmount : -scrollAmount, behavior: 'smooth' });
    } else {
      scrollRef.current.scrollBy({ left: rtl ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section className="bg-white py-6 sm:py-8 border-t border-[#DDD]">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-5">
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6 sm:w-7 sm:h-7 text-[#B12704]" />
            <div>
              <h2 className="text-[#0F1111] text-xl sm:text-2xl font-bold">
                {t('home.deals.title')}
              </h2>
              <p className="text-[#565959] text-xs sm:text-sm">{t('home.deals.subtitle')}</p>
            </div>
          </div>
          {/* Countdown */}
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#B12704]" />
            <span className="text-[#B12704] text-sm font-bold">{t('home.deals.ends')}:</span>
            <div className="flex items-center gap-1">
              {[
                { value: pad(timeLeft.hours), label: 'h' },
                { value: pad(timeLeft.minutes), label: 'm' },
                { value: pad(timeLeft.seconds), label: 's' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <span className="bg-[#B12704] text-white text-sm font-bold px-2 py-1 rounded">
                    {item.value}
                  </span>
                  <span className="text-[#B12704] text-xs font-bold">{item.label}</span>
                  {idx < 2 && <span className="text-[#B12704] font-bold">:</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable deals row */}
        <div className="relative group/deals">
          {/* Left arrow */}
          <button
            onClick={() => scroll('left')}
            className="absolute start-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-[#DDD] rounded-full shadow-lg p-2 opacity-0 group-hover/deals:opacity-100 transition-all duration-200 hover:scale-110 hover:shadow-xl cursor-pointer hidden sm:block"
            aria-label="Scroll left"
          >
            {isRTL() ? (
              <ChevronRight className="w-5 h-5 text-[#0F1111]" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-[#0F1111]" />
            )}
          </button>

          {/* Cards */}
          <div
            ref={scrollRef}
            className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 scroll-smooth"
            style={{ scrollbarWidth: 'thin' }}
          >
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <ProductCardSkeleton key={i} className="w-[160px] sm:w-[180px] shrink-0" />
              ))
            ) : products.length === 0 ? (
              <div className="flex items-center justify-center w-full py-12 text-[#565959] text-sm">
                {locale === 'ar' ? 'لا توجد عروض حالياً' : 'No deals available'}
              </div>
            ) : (
              products.map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  onClick={() => navigateTo('product-detail', product.id)}
                  className="w-[160px] sm:w-[180px] shrink-0"
                >
                  <ProductCard product={product} locale={locale} onClick={() => {}} t={t} />
                </motion.div>
              ))
            )}
          </div>

          {/* Right arrow */}
          <button
            onClick={() => scroll('right')}
            className="absolute end-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-[#DDD] rounded-full shadow-lg p-2 opacity-0 group-hover/deals:opacity-100 transition-all duration-200 hover:scale-110 hover:shadow-xl cursor-pointer hidden sm:block"
            aria-label="Scroll right"
          >
            {isRTL() ? (
              <ChevronLeft className="w-5 h-5 text-[#0F1111]" />
            ) : (
              <ChevronRight className="w-5 h-5 text-[#0F1111]" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// 4. Trending Products Section
// ============================================================
function TrendingSection({
  t,
  navigateTo,
  isRTL,
}: {
  t: (key: string, params?: Record<string, string | number>) => string;
  navigateTo: (page: PageView, productId?: string) => void;
  isRTL: () => boolean;
}) {
  const { locale } = useT();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [products, setProducts] = useState<DBProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        const all = data.products || [];
        setProducts(all.filter((p: DBProduct) => p.isActive));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = 400;
    const rtl = isRTL();
    if (direction === 'left') {
      scrollRef.current.scrollBy({ left: rtl ? scrollAmount : -scrollAmount, behavior: 'smooth' });
    } else {
      scrollRef.current.scrollBy({ left: rtl ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-[#F7F8F8] py-6 sm:py-10">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4 sm:mb-6">
          <TrendingUp className="w-6 h-6 sm:w-7 sm:h-7 text-[#0F1111]" />
          <div>
            <h2 className="text-[#0F1111] text-xl sm:text-2xl font-bold">
              {t('home.trending')}
            </h2>
            <p className="text-[#565959] text-xs sm:text-sm">{t('home.trending.subtitle')}</p>
          </div>
        </div>

        {/* Grid */}
        <div className="relative group/trend">
          {/* Left arrow */}
          <button
            onClick={() => scroll('left')}
            className="absolute start-0 top-[40%] -translate-y-1/2 z-10 bg-white border border-[#DDD] rounded-full shadow-lg p-2 opacity-0 group-hover/trend:opacity-100 transition-all duration-200 hover:scale-110 hover:shadow-xl cursor-pointer hidden lg:block"
            aria-label="Scroll left"
          >
            {isRTL() ? (
              <ChevronRight className="w-5 h-5 text-[#0F1111]" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-[#0F1111]" />
            )}
          </button>

          <div
            ref={scrollRef}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
            style={{ scrollbarWidth: 'thin' }}
          >
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} className="min-w-[150px] sm:min-w-[170px]" />
              ))
            ) : products.length === 0 ? (
              <div className="col-span-full flex items-center justify-center py-12 text-[#565959] text-sm">
                {locale === 'ar' ? 'لا توجد منتجات حالياً' : 'No products available'}
              </div>
            ) : (
              products.slice(0, 12).map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.4, delay: (idx % 4) * 0.08 }}
                  onClick={() => navigateTo('product-detail', product.id)}
                  className="min-w-[150px] sm:min-w-[170px]"
                >
                  <ProductCard product={product} locale={locale} onClick={() => {}} t={t} />
                </motion.div>
              ))
            )}
          </div>

          {/* Right arrow */}
          <button
            onClick={() => scroll('right')}
            className="absolute end-0 top-[40%] -translate-y-1/2 z-10 bg-white border border-[#DDD] rounded-full shadow-lg p-2 opacity-0 group-hover/trend:opacity-100 transition-all duration-200 hover:scale-110 hover:shadow-xl cursor-pointer hidden lg:block"
            aria-label="Scroll right"
          >
            {isRTL() ? (
              <ChevronLeft className="w-5 h-5 text-[#0F1111]" />
            ) : (
              <ChevronRight className="w-5 h-5 text-[#0F1111]" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// 5. Best Sellers Section
// ============================================================
function BestSellersSection({
  t,
  navigateTo,
  isRTL,
}: {
  t: (key: string, params?: Record<string, string | number>) => string;
  navigateTo: (page: PageView, productId?: string) => void;
  isRTL: () => boolean;
}) {
  const { locale } = useT();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [products, setProducts] = useState<DBProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        const all = data.products || [];
        setProducts(all.filter((p: DBProduct) => p.isActive));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = 400;
    const rtl = isRTL();
    if (direction === 'left') {
      scrollRef.current.scrollBy({ left: rtl ? scrollAmount : -scrollAmount, behavior: 'smooth' });
    } else {
      scrollRef.current.scrollBy({ left: rtl ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-white py-6 sm:py-10 border-t border-[#DDD]">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-[#232F3E] rounded-lg p-2">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFA41C]" />
            </div>
            <div>
              <h2 className="text-[#0F1111] text-xl sm:text-2xl font-bold">
                {t('home.best.sellers')}
              </h2>
              <p className="text-[#565959] text-xs sm:text-sm">{t('home.best.subtitle')}</p>
            </div>
          </div>
          <button className="text-[#007185] hover:text-[#C7511F] hover:underline text-sm flex items-center gap-1 cursor-pointer">
            {t('home.see.all')}
            {isRTL() ? (
              <ArrowLeft className="w-4 h-4" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Scrollable row */}
        <div className="relative group/best">
          {/* Left arrow */}
          <button
            onClick={() => scroll('left')}
            className="absolute start-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-[#DDD] rounded-full shadow-lg p-2 opacity-0 group-hover/best:opacity-100 transition-all duration-200 hover:scale-110 hover:shadow-xl cursor-pointer hidden sm:block"
            aria-label="Scroll left"
          >
            {isRTL() ? (
              <ChevronRight className="w-5 h-5 text-[#0F1111]" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-[#0F1111]" />
            )}
          </button>

          <div
            ref={scrollRef}
            className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 scroll-smooth"
            style={{ scrollbarWidth: 'thin' }}
          >
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} className="w-[160px] sm:w-[185px] shrink-0" />
              ))
            ) : products.length === 0 ? (
              <div className="flex items-center justify-center w-full py-12 text-[#565959] text-sm">
                {locale === 'ar' ? 'لا توجد منتجات حالياً' : 'No products available'}
              </div>
            ) : (
              products.slice(0, 10).map((product, idx) => (
                <motion.div
                  key={`best-${product.id}`}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  onClick={() => navigateTo('product-detail', product.id)}
                  className="w-[160px] sm:w-[185px] shrink-0"
                >
                  <ProductCard
                    product={product}
                    locale={locale}
                    onClick={() => {}}
                    showBadge
                    badgeIndex={idx}
                    t={t}
                  />
                </motion.div>
              ))
            )}
          </div>

          {/* Right arrow */}
          <button
            onClick={() => scroll('right')}
            className="absolute end-0 top-1/2 -translate-y-1/2 z-10 bg-white border border-[#DDD] rounded-full shadow-lg p-2 opacity-0 group-hover/best:opacity-100 transition-all duration-200 hover:scale-110 hover:shadow-xl cursor-pointer hidden sm:block"
            aria-label="Scroll right"
          >
            {isRTL() ? (
              <ChevronLeft className="w-5 h-5 text-[#0F1111]" />
            ) : (
              <ChevronRight className="w-5 h-5 text-[#0F1111]" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// 6. Sign-In Banner
// ============================================================
function SignInBanner() {
  const { t } = useT();

  return (
    <section className="bg-gradient-to-b from-[#232F3E] to-[#131921] py-8 sm:py-10">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 text-center sm:text-start">
          <p className="text-white text-sm sm:text-base md:text-lg">
            {t('home.signin.desc')}
          </p>
          <button className="bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] font-bold text-sm px-6 py-2.5 rounded-full shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer whitespace-nowrap">
            {t('home.signin.button')}
          </button>
          <p className="text-white/60 text-xs sm:text-sm">
            {t('home.signin.new')}
            <span className="text-[#5EA3D9] hover:text-[#79B8E8] cursor-pointer underline">
              {t('home.signin.start')}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
