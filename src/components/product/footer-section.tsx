'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useT } from '@/lib/i18n';
import { useProductStore } from '@/lib/product-store';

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

// ============================================================
// Star Rating Display
// ============================================================
function StarRating({ rating, size = 12 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= Math.round(rating)
              ? 'fill-[#DE7921] text-[#DE7921]'
              : 'fill-transparent text-[#DE7921]'
          }
        />
      ))}
    </div>
  );
}

// ============================================================
// Product Card
// ============================================================
function ProductCard({
  product,
  locale,
  onClick,
}: {
  product: DBProduct;
  locale: string;
  onClick: () => void;
}) {
  const title = locale === 'ar' && product.titleAr ? product.titleAr : product.title;

  return (
    <div className="group cursor-pointer" onClick={onClick}>
      <div className="aspect-square rounded border border-[#DDD] bg-white overflow-hidden mb-2">
        <Image
          src={product.imageUrl || ''}
          alt={title}
          width={200}
          height={200}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = `https://placehold.co/200x200/f3f4f6/9ca3af?text=${encodeURIComponent('No Image')}`;
          }}
        />
      </div>
      <h4 className="text-xs text-[#0F1111] line-clamp-2 leading-tight group-hover:text-[#C7511F] transition-colors">
        {title}
      </h4>
      <div className="flex items-center gap-1.5 mt-1">
        <StarRating rating={product.rating} size={11} />
        <span className="text-xs text-[#007185]">
          {product.reviewCount.toLocaleString()}
        </span>
      </div>
      <p className="text-sm text-[#B12704] font-medium mt-0.5">
        ${product.price.toFixed(2)}
      </p>
      {product.originalPrice > product.price && (
        <p className="text-xs text-[#565959] line-through">
          ${product.originalPrice.toFixed(2)}
        </p>
      )}
    </div>
  );
}

// ============================================================
// Mini Product Card (for Recently Viewed)
// ============================================================
function MiniProductCard({
  product,
  locale,
  onClick,
}: {
  product: DBProduct;
  locale: string;
  onClick: () => void;
}) {
  const title = locale === 'ar' && product.titleAr ? product.titleAr : product.title;

  return (
    <div className="group cursor-pointer min-w-[100px]" onClick={onClick}>
      <div className="aspect-square rounded border border-[#DDD] bg-white overflow-hidden mb-1.5">
        <Image
          src={product.imageUrl || ''}
          alt={title}
          width={120}
          height={120}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = `https://placehold.co/120x120/f3f4f6/9ca3af?text=${encodeURIComponent('No Image')}`;
          }}
        />
      </div>
      <p className="text-[11px] text-[#0F1111] line-clamp-2 leading-tight group-hover:text-[#C7511F] transition-colors">
        {title}
      </p>
      <p className="text-xs text-[#B12704] font-medium mt-0.5">
        ${product.price.toFixed(2)}
      </p>
    </div>
  );
}

// ============================================================
// Footer Links (translation keys)
// ============================================================
const footerLinkKeys = [
  'footer.help',
  'footer.returns',
  'footer.shipping',
  'footer.privacy',
  'footer.terms',
  'footer.contact',
];

// ============================================================
// FooterSection Component
// ============================================================
export default function FooterSection() {
  const { t, locale } = useT();
  const navigateTo = useProductStore((s) => s.navigateTo);
  const [products, setProducts] = useState<DBProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch products from API
  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        const all: DBProduct[] = data.products || [];
        setProducts(all.filter((p) => p.isActive));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleClick = (productId: string) => {
    navigateTo('product-detail', productId);
  };

  const recentlyViewed = products.slice(0, 3);

  return (
    <footer className="mt-auto w-full">
      {/* ========== Related Product Recommendations ========== */}
      <div className="border-t border-[#DDD]">
        <div className="max-w-[1500px] mx-auto px-4 py-6">
          <h2 className="text-lg font-bold text-[#0F1111] mb-4">
            {t('footer.viewed')}
          </h2>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="aspect-square w-full rounded" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <p className="text-sm text-[#565959]">
              {locale === 'ar' ? 'لا توجد منتجات لعرضها' : 'No products to display'}
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {products.slice(0, 5).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  locale={locale}
                  onClick={() => handleClick(product.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ========== Recently Viewed ========== */}
      <div className="border-t border-[#DDD]">
        <div className="max-w-[1500px] mx-auto px-4 py-6">
          <h2 className="text-base font-bold text-[#0F1111] mb-4">
            {t('footer.browsing')}
          </h2>
          {loading ? (
            <div className="flex gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <Skeleton className="w-[100px] h-[100px] rounded" />
                  <Skeleton className="h-2.5 w-20" />
                </div>
              ))}
            </div>
          ) : recentlyViewed.length === 0 ? null : (
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
              {recentlyViewed.map((product) => (
                <MiniProductCard
                  key={`recent-${product.id}`}
                  product={product}
                  locale={locale}
                  onClick={() => handleClick(product.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ========== Platform Footer Links ========== */}
      <div className="border-t border-[#DDD] bg-[#F7F8F8]">
        <div className="max-w-[1500px] mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 justify-center">
            {footerLinkKeys.map((linkKey, index) => (
              <span key={linkKey} className="flex items-center gap-x-4">
                <a
                  href="#"
                  className="text-sm text-[#007185] hover:text-[#C7511F] hover:underline transition-colors"
                >
                  {t(linkKey)}
                </a>
                {index < footerLinkKeys.length - 1 && (
                  <span className="text-[#DDD]">|</span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ========== Copyright ========== */}
      <div className="bg-[#F7F8F8]">
        <div className="max-w-[1500px] mx-auto px-4 py-6 text-center">
          <p className="text-xs text-[#565959]">
            {t('footer.copyright')}
          </p>
        </div>
      </div>
    </footer>
  );
}
