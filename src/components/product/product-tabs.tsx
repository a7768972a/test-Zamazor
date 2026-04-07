'use client';

import { useRef, useCallback, useState } from 'react';
import Image from 'next/image';
import { Star, ThumbsUp, ChevronDown, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useProductStore } from '@/lib/product-store';
import { useT } from '@/lib/i18n';
import {
  specifications,
  ratingDistribution,
  reviews,
  relatedProducts,
  productInfo,
  formatDate,
  formatPrice,
  type Review,
} from '@/lib/product-data';

// ============================================================
// Types
// ============================================================
type TabId = 'specifications' | 'detail-images' | 'customer-reviews' | 'related-products';

interface TabDef {
  id: TabId;
  labelKey: string;
}

const TABS: TabDef[] = [
  { id: 'specifications', labelKey: 'tab.specifications' },
  { id: 'detail-images', labelKey: 'tab.detail.images' },
  { id: 'customer-reviews', labelKey: 'tab.customer.reviews' },
  { id: 'related-products', labelKey: 'tab.related.products' },
];

// ============================================================
// Spec label → i18n key mapping
// ============================================================
const SPEC_LABEL_KEYS: Record<string, string> = {
  'Brand': 'spec.brand',
  'Model': 'spec.model',
  'Color': 'spec.color',
  'Connectivity': 'spec.connectivity',
  'Driver Size': 'spec.driver.size',
  'Frequency Response': 'spec.frequency',
  'Impedance': 'spec.impedance',
  'Active Noise Cancellation': 'spec.anc',
  'Battery Life': 'spec.battery',
  'Charging Time': 'spec.charging',
  'Weight': 'spec.weight',
  'Microphone': 'spec.microphone',
  'Multipoint': 'spec.multipoint',
  'Codec Support': 'spec.codec',
  'Water Resistance': 'spec.water',
  'Foldable': 'spec.foldable',
  'App Support': 'spec.app',
  'In The Box': 'spec.in.box',
  'Warranty': 'spec.warranty',
};

// ============================================================
// Star helper
// ============================================================
function StarDisplay({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = rating >= i;
        const half = !filled && rating >= i - 0.5;
        return (
          <Star
            key={i}
            size={size}
            className={filled || half ? 'fill-[#FFA41C] text-[#FFA41C]' : 'fill-[#D5D9D9] text-[#D5D9D9]'}
            style={half ? { clipPath: 'inset(0 50% 0 0)' } : undefined}
          />
        );
      })}
    </span>
  );
}

// ============================================================
// Tab 1: Specifications
// ============================================================
function SpecificationsTab() {
  const { t } = useT();

  return (
    <div className="py-6">
      <h3 className="text-lg font-bold text-[#0F1111] mb-4">{t('spec.title')}</h3>
      <div className="border border-[#E7E7E7] rounded-lg overflow-hidden">
        {specifications.map((spec, idx) => {
          const labelKey = SPEC_LABEL_KEYS[spec.label] || spec.label;
          return (
            <div
              key={spec.label}
              className={`grid grid-cols-1 sm:grid-cols-[120px_1fr] border-b border-[#E7E7E7] last:border-b-0 ${
                idx % 2 === 0 ? 'bg-[#F7F8F8]' : 'bg-white'
              }`}
            >
              <div className="px-4 py-3 text-[#565959] text-[0.875rem] sm:border-r border-[#E7E7E7]">
                {t(labelKey)}
              </div>
              <div className="px-4 py-3 text-[#0F1111] text-[0.875rem] font-medium">
                {spec.value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// Tab 2: Detail Images (A+ Content Style)
// ============================================================
function DetailImagesTab() {
  const { t } = useT();

  return (
    <div className="py-6 space-y-0">
      {/* Module 1: Full-width lifestyle with overlay text */}
      <div className="relative bg-[#F7F8F8] py-10 px-4">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-xl font-bold text-[#0F1111] mb-2">{t('detail.immersive.title')}</h3>
          <p className="text-sm text-[#565959] mb-6">
            {t('detail.immersive.desc')}
          </p>
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-white">
            <Image
              src="/product-images/headphone-lifestyle.png"
              alt="SoundMax Pro X1 Lifestyle"
              fill
              className="object-contain p-4"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* Module 2: Split layout — text left, image right */}
      <div className="bg-white py-10 px-4">
        <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="text-xl font-bold text-[#0F1111] mb-4">{t('detail.choose.title')}</h3>
            <ul className="space-y-3">
              {[
                'Industry-leading Adaptive Active Noise Cancellation',
                'Hi-Res Audio Certified with LDAC & aptX Adaptive',
                '40-hour battery life with USB-C fast charging',
                'Premium memory foam ear cushions for all-day comfort',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" />
                  <span className="text-sm text-[#0F1111]">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-square rounded-xl overflow-hidden bg-[#F7F8F8]">
            <Image
              src="/product-images/headphone-black-1.png"
              alt="SoundMax Pro X1 Front View"
              fill
              className="object-contain p-4"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* Module 3: Feature highlight with cushion detail */}
      <div className="bg-[#F7F8F8] py-10 px-4">
        <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="relative aspect-square rounded-xl overflow-hidden bg-white order-2 md:order-1">
            <Image
              src="/product-images/headphone-detail-cushion.png"
              alt="Premium Ear Cushions Detail"
              fill
              className="object-contain p-4"
              loading="lazy"
            />
          </div>
          <div className="order-1 md:order-2">
            <h3 className="text-xl font-bold text-[#0F1111] mb-4">{t('detail.comfort.title')}</h3>
            <ul className="space-y-3">
              {[
                '6-microphone array with AI noise reduction',
                'Multipoint Bluetooth 5.3 — connect 2 devices simultaneously',
                'Intuitive touch controls on the ear cup',
                'IPX4 water resistance for everyday use',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#067D62] mt-0.5 shrink-0" />
                  <span className="text-sm text-[#0F1111]">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Module 4: Full-width detail controls image */}
      <div className="bg-white py-10 px-4">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-xl font-bold text-[#0F1111] mb-2">{t('detail.controls.title')}</h3>
          <p className="text-sm text-[#565959] mb-6">
            {t('detail.controls.desc')}
          </p>
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#F7F8F8]">
            <Image
              src="/product-images/headphone-detail-controls.png"
              alt="Touch Controls Detail"
              fill
              className="object-contain p-4"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Tab 3: Customer Reviews
// ============================================================
function ReviewsTab() {
  const { t, isRTL } = useT();
  const {
    reviewFilter,
    setReviewFilter,
    expandedReviews,
    toggleReviewExpanded,
    helpfulReviews,
    toggleHelpful,
  } = useProductStore();

  const filteredReviews =
    reviewFilter === null
      ? reviews
      : reviews.filter((r: Review) => r.rating === reviewFilter);

  const filterButtons: { labelKey: string; value: number | null }[] = [
    { labelKey: 'reviews.all', value: null },
    { labelKey: 'reviews.star', value: 5 },
    { labelKey: 'reviews.star', value: 4 },
    { labelKey: 'reviews.star', value: 3 },
    { labelKey: 'reviews.star', value: 2 },
    { labelKey: 'reviews.star', value: 1 },
  ];

  // Avatar color palette
  const avatarColors = [
    'bg-[#FF9900]',
    'bg-[#007185]',
    'bg-[#C7511F]',
    'bg-[#B12704]',
    'bg-[#067D62]',
    'bg-[#37475A]',
  ];

  const rtl = isRTL();

  return (
    <div className="py-6">
      {/* Rating Summary */}
      <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 mb-8 pb-6 border-b border-[#E7E7E7]">
        {/* Left: Big rating */}
        <div className="flex flex-col items-center md:items-start gap-1">
          <span className="text-4xl font-bold text-[#0F1111]">{productInfo.ratingValue}</span>
          <StarDisplay rating={productInfo.ratingValue} size={20} />
          <span className="text-sm text-[#565959]">
            {t('product.ratings', { count: productInfo.ratingCount.toLocaleString() })}
          </span>
        </div>

        {/* Right: Distribution bars */}
        <div className="space-y-1.5">
          {ratingDistribution.map((row) => (
            <button
              key={row.stars}
              onClick={() =>
                setReviewFilter(reviewFilter === row.stars ? null : row.stars)
              }
              className={`w-full flex items-center gap-2 rounded px-1 py-0.5 transition-colors ${
                reviewFilter === row.stars
                  ? 'ring-2 ring-[#007185] bg-[#EBF5FB]'
                  : 'hover:bg-[#F7F8F8]'
              }`}
            >
              <span className={`text-sm text-[#0F1111] w-10 shrink-0 ${rtl ? 'text-left' : 'text-right'}`}>
                {row.stars} <Star size={12} className="inline fill-[#FFA41C] text-[#FFA41C]" />
              </span>
              <div className="flex-1 h-3 bg-[#F7F8F8] rounded-full overflow-hidden" dir={rtl ? 'rtl' : 'ltr'}>
                <div
                  className="h-full bg-[#FFA41C] rounded-full transition-all duration-500"
                  style={{ width: `${row.percentage}%` }}
                />
              </div>
              <span className={`text-sm text-[#565959] w-16 shrink-0 ${rtl ? 'text-left' : 'text-right'}`}>
                {row.percentage}%
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2 mb-6">
        {filterButtons.map((btn) => {
          const label = btn.value === null
            ? t(btn.labelKey)
            : t(btn.labelKey, { count: btn.value });
          return (
            <button
              key={`${btn.labelKey}-${btn.value}`}
              onClick={() => setReviewFilter(btn.value)}
              className={`rounded-full px-3 py-1 text-xs transition-colors ${
                reviewFilter === btn.value
                  ? 'bg-[#007185] text-white'
                  : 'border border-[#D5D9D9] text-[#0F1111] hover:bg-[#F7F8F8]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Review List */}
      <div className="space-y-6">
        {filteredReviews.length === 0 && (
          <div className="py-10 text-center text-sm text-[#565959]">
            {t('reviews.no.reviews')}
          </div>
        )}
        {filteredReviews.map((review: Review, idx: number) => {
          const isExpanded = expandedReviews.has(review.id);
          const isHelpful = helpfulReviews.has(review.id);
          const initials = review.author.slice(0, 2).toUpperCase();
          const colorIdx = idx % avatarColors.length;

          return (
            <div
              key={review.id}
              className="border-b border-[#E7E7E7] pb-6 last:border-b-0"
            >
              {/* User info */}
              <div className="flex items-center gap-2 mb-2">
                <div
                  className={`w-8 h-8 rounded-full ${avatarColors[colorIdx]} flex items-center justify-center text-white text-xs font-bold shrink-0`}
                >
                  {initials}
                </div>
                <span className="text-sm font-medium text-[#0F1111]">{review.author}</span>
                {review.verified && (
                  <span className="text-xs text-[#067D62]">{t('reviews.verified')}</span>
                )}
              </div>

              {/* Rating + Title */}
              <div className="flex items-center gap-2 mb-1">
                <StarDisplay rating={review.rating} size={14} />
                <span className="text-[#0F1111] font-medium text-sm">{review.title}</span>
              </div>

              {/* Date */}
              <div className="text-xs text-[#565959] mb-2">{formatDate(review.date)}</div>

              {/* Body */}
              <div className="relative text-sm text-[#0F1111] mb-3">
                <p
                  className={`${isExpanded ? '' : 'line-clamp-3'}`}
                >
                  {review.body}
                </p>
                {review.body.length > 150 && (
                  <button
                    onClick={() => toggleReviewExpanded(review.id)}
                    className="text-[#007185] hover:text-[#C7511F] hover:underline text-sm mt-1 inline-flex items-center gap-1"
                  >
                    {isExpanded ? t('reviews.see.less') : t('reviews.see.more')}
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                )}
              </div>

              {/* Photos */}
              {review.photos && review.photos.length > 0 && (
                <div className="flex gap-2 mb-3">
                  {review.photos.map((photo) => (
                    <div
                      key={photo}
                      className="h-16 w-16 rounded border border-[#D5D9D9] overflow-hidden bg-[#F7F8F8] relative shrink-0"
                    >
                      <Image
                        src={photo}
                        alt="Review photo"
                        fill
                        className="object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Helpful */}
              <button
                onClick={() => toggleHelpful(review.id)}
                className={`inline-flex items-center gap-1.5 text-sm transition-colors ${
                  isHelpful ? 'text-[#007185]' : 'text-[#565959] hover:text-[#007185]'
                }`}
              >
                <ThumbsUp size={14} className={isHelpful ? 'fill-current' : ''} />
                {t('reviews.helpful')} ({isHelpful ? review.helpful + 1 : review.helpful})
              </button>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="mt-8 pt-4 border-t border-[#E7E7E7] flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-sm text-[#565959]">
          {t('reviews.showing', {
            shown: filteredReviews.length,
            total: productInfo.ratingCount.toLocaleString(),
          })}
        </span>
        <button className="bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] rounded-full px-6 py-2 text-sm font-medium transition-colors">
          {t('reviews.show.more')}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// Tab 4: Related Products
// ============================================================
function RelatedProductsTab() {
  const { t, isRTL } = useT();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const rtl = isRTL();

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const scroll = useCallback((direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = 240;
    // In RTL, visual "left" is actually scrollRight and vice-versa
    const scrollDir = rtl
      ? (direction === 'left' ? amount : -amount)
      : (direction === 'left' ? -amount : amount);
    el.scrollBy({
      left: scrollDir,
      behavior: 'smooth',
    });
    // Check after scroll animation
    setTimeout(checkScroll, 350);
  }, [checkScroll, rtl]);

  return (
    <div className="py-6">
      <h3 className="text-lg font-bold text-[#0F1111] mb-4">{t('reviews.customers.also.viewed')}</h3>

      <div className="relative group">
        {/* Left Arrow */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className={`absolute top-1/2 -translate-y-1/2 z-10 bg-white border border-[#D5D9D9] rounded-full p-2 shadow-lg hover:bg-[#F7F8F8] transition-colors hidden group-hover:flex ${rtl ? 'right-0' : 'left-0'}`}
          >
            {rtl
              ? <ChevronRight size={20} className="text-[#0F1111]" />
              : <ChevronLeft size={20} className="text-[#0F1111]" />
            }
          </button>
        )}

        {/* Scrollable row */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex flex-nowrap gap-4 overflow-x-auto scroll-smooth pb-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {relatedProducts.map((product) => (
            <div
              key={product.id}
              className="shrink-0 w-[200px] group/card cursor-pointer"
            >
              {/* Image */}
              <div className="relative aspect-square rounded-lg overflow-hidden bg-[#F7F8F8] border border-[#E7E7E7] mb-2">
                <Image
                  src={product.image}
                  alt={product.title}
                  fill
                  className="object-contain p-3 group-hover/card:scale-105 transition-transform duration-200"
                  loading="lazy"
                />
              </div>

              {/* Title */}
              <h4 className="text-sm text-[#0F1111] line-clamp-2 mb-1 group-hover/card:text-[#C7511F] transition-colors leading-tight">
                {product.title}
              </h4>

              {/* Rating */}
              <div className="flex items-center gap-1.5 mb-1">
                <StarDisplay rating={product.rating} size={12} />
                <span className="text-xs text-[#007185]">
                  {product.reviewCount.toLocaleString()}
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-2">
                <span className="text-[#B12704] font-medium text-sm">
                  ${formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-[#565959] line-through text-xs">
                    ${formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className={`absolute top-1/2 -translate-y-1/2 z-10 bg-white border border-[#D5D9D9] rounded-full p-2 shadow-lg hover:bg-[#F7F8F8] transition-colors hidden group-hover:flex ${rtl ? 'left-0' : 'right-0'}`}
          >
            {rtl
              ? <ChevronLeft size={20} className="text-[#0F1111]" />
              : <ChevronRight size={20} className="text-[#0F1111]" />
            }
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================
// Main ProductTabs Component
// ============================================================
export default function ProductTabs() {
  const { activeTab, setActiveTab } = useProductStore();
  const { t } = useT();

  return (
    <div className="w-full max-w-[1500px]">
      {/* Tab Bar */}
      <div className="border-b border-[#E7E7E7] overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        <div className="flex gap-0 min-w-max">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 sm:px-6 py-3 text-base sm:text-[1rem] whitespace-nowrap transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-[#C7511F] text-[#0F1111] font-bold'
                  : 'border-transparent text-[#565959] hover:text-[#0F1111]'
              }`}
            >
              {t(tab.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content with Animation */}
      <div
        className={`transition-all duration-300 ease-out ${
          activeTab === 'specifications'
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-2 pointer-events-none absolute'
        }`}
        style={{ display: activeTab === 'specifications' ? 'block' : 'none' }}
      >
        <SpecificationsTab />
      </div>

      <div
        className={`transition-all duration-300 ease-out ${
          activeTab === 'detail-images'
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-2 pointer-events-none absolute'
        }`}
        style={{ display: activeTab === 'detail-images' ? 'block' : 'none' }}
      >
        <DetailImagesTab />
      </div>

      <div
        className={`transition-all duration-300 ease-out ${
          activeTab === 'customer-reviews'
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-2 pointer-events-none absolute'
        }`}
        style={{ display: activeTab === 'customer-reviews' ? 'block' : 'none' }}
      >
        <ReviewsTab />
      </div>

      <div
        className={`transition-all duration-300 ease-out ${
          activeTab === 'related-products'
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-2 pointer-events-none absolute'
        }`}
        style={{ display: activeTab === 'related-products' ? 'block' : 'none' }}
      >
        <RelatedProductsTab />
      </div>
    </div>
  );
}
