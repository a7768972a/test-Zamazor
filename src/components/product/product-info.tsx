'use client';

import { useMemo } from 'react';
import { Star, Store } from 'lucide-react';
import {
  productInfo,
  colorVariants,
  sizeVariants,
  promoTags,
  getSKU,
  getDiscountPercent,
  formatPrice,
  type PromoTag,
} from '@/lib/product-data';
import { useProductStore } from '@/lib/product-store';
import { useT } from '@/lib/i18n';

// ============================================================
// Star Rating Display Sub-component
// ============================================================
function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = rating - i;
        return (
          <div key={i} className="relative h-5 w-5">
            {/* Background star (empty) */}
            <Star className="h-5 w-5 text-[#DE7921]/20 fill-[#DE7921]/20" />

            {/* Filled portion via clip */}
            {fill > 0 && (
              <div
                className="absolute inset-0 overflow-hidden"
                style={{
                  clipPath:
                    fill >= 1
                      ? 'inset(0 0 0 0)'
                      : `inset(0 ${((1 - fill) * 100).toFixed(0)}% 0 0)`,
                }}
              >
                <Star className="h-5 w-5 text-[#FFA41C] fill-[#FFA41C]" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
// Promo Tag Badge (with i18n)
// ============================================================
function PromoBadge({ tag }: { tag: PromoTag }) {
  const { t } = useT();

  const colorMap: Record<PromoTag['type'], string> = {
    prime: 'bg-[#232F3E] text-white',
    shipping: 'bg-[#067D62]/10 text-[#067D62]',
    deal: 'bg-[#CC0C39]/10 text-[#CC0C39]',
    new: 'bg-[#007185]/10 text-[#007185]',
    bestseller: 'bg-[#FFA41C]/10 text-[#B4690E]',
  };

  const promoTextMap: Record<PromoTag['type'], string> = {
    prime: t('promo.prime'),
    shipping: t('promo.free.delivery'),
    deal: t('promo.limited.deal'),
    new: t('promo.new.arrival'),
    bestseller: t('promo.best.seller'),
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorMap[tag.type]}`}
    >
      {promoTextMap[tag.type]}
    </span>
  );
}

// ============================================================
// Main Product Info Component
// ============================================================
export default function ProductInfo() {
  const { t } = useT();

  const selectedColorId = useProductStore((s) => s.selectedColorId);
  const selectedSizeId = useProductStore((s) => s.selectedSizeId);
  const setColor = useProductStore((s) => s.setColor);
  const setSize = useProductStore((s) => s.setSize);

  // Current SKU data derived from store
  const sku = useProductStore((s) => s.currentSKU());
  const status = useProductStore((s) => s.stockStatus());

  // Memoize per-variant availability
  const colorAvailability = useMemo(() => {
    return colorVariants.map((c) => {
      const variantSKU = getSKU(c.id, selectedSizeId);
      return {
        ...c,
        inStock: !!variantSKU && variantSKU.stock > 0,
        stock: variantSKU?.stock ?? 0,
      };
    });
  }, [selectedSizeId]);

  const sizeAvailability = useMemo(() => {
    return sizeVariants.map((s) => {
      const variantSKU = getSKU(selectedColorId, s.id);
      return {
        ...s,
        inStock: !!variantSKU && variantSKU.stock > 0,
        stock: variantSKU?.stock ?? 0,
      };
    });
  }, [selectedColorId]);

  // Derived pricing
  const discountPercent = sku
    ? getDiscountPercent(sku.price, sku.originalPrice)
    : 0;
  const monthlyPayment = sku ? (sku.price / 12).toFixed(2) : '0.00';

  // Selected display names
  const selectedColor = colorVariants.find((c) => c.id === selectedColorId);
  const selectedSize = sizeVariants.find((s) => s.id === selectedSizeId);

  // Translation maps for color and size variant names
  const colorNames: Record<string, string> = {
    'matte-black': t('color.matte.black'),
    silver: t('color.silver'),
    'midnight-blue': t('color.midnight.blue'),
  };

  const sizeNames: Record<string, string> = {
    standard: t('size.standard'),
    xl: t('size.xl'),
  };

  return (
    <div className="flex flex-col">
      {/* ============ Title Area ============ */}
      <section className="pb-3 border-b border-[#E7E7E7]">
        {/* Brand link */}
        <a
          href={productInfo.brandHref}
          className="inline-flex items-center gap-1 text-[#007185] hover:text-[#C7511F] hover:underline text-sm mb-1"
        >
          <Store className="h-3.5 w-3.5" />
          {t('product.visit.store', { brand: productInfo.brand })}
        </a>

        {/* Product title */}
        <h1 className="text-[#0F1111] text-2xl sm:text-[1.5rem] leading-tight font-normal line-clamp-3">
          {productInfo.title}
        </h1>

        {/* Subtitle */}
        <p className="text-[#565959] text-sm mt-1">{productInfo.subtitle}</p>
      </section>

      {/* ============ Rating Area ============ */}
      <section className="py-3 border-b border-[#E7E7E7] flex flex-wrap items-center gap-x-2 gap-y-1">
        <StarRating rating={productInfo.ratingValue} />
        <span className="text-[#0F1111] text-sm font-medium">
          {productInfo.ratingValue}
        </span>
        <a
          href="#reviews"
          className="text-[#007185] hover:underline text-sm"
        >
          {t('product.ratings', { count: productInfo.ratingCount.toLocaleString() })}
        </a>
        <span className="text-[#565959] text-[0.8rem]">
          {t('product.bought', { count: productInfo.boughtPastMonth })}
        </span>
      </section>

      {/* ============ Price Area ============ */}
      {sku && (
        <section className="py-3 border-b border-[#E7E7E7]">
          {/* Price row */}
          <div className="flex flex-wrap items-baseline gap-2">
            {/* Discount badge */}
            {discountPercent > 0 && (
              <span className="inline-flex items-center rounded bg-[#CC0C39] px-2 py-0.5 text-sm font-bold text-white">
                -{discountPercent}%
              </span>
            )}

            {/* Current price */}
            <div className="flex items-baseline">
              <span className="text-lg text-[#B12704] align-top leading-none self-start mt-1">
                $
              </span>
              <span className="text-[1.75rem] leading-none text-[#B12704] font-normal">
                {formatPrice(sku.price).split('.')[0]}
              </span>
              <span className="text-[1.75rem] leading-none text-[#B12704] font-normal">
                {formatPrice(sku.price).includes('.')
                  ? formatPrice(sku.price).split('.')[1]
                  : '00'}
              </span>
            </div>

            {/* Original price */}
            <span className="text-[#565959] text-sm line-through">
              ${formatPrice(sku.originalPrice)}
            </span>
          </div>

          {/* Coupon */}
          {sku.coupon && (
            <p className="text-[#067D62] text-sm mt-1">
              {t('product.save.coupon', { amount: sku.coupon.amount })}
            </p>
          )}

          {/* Installment hint */}
          <p className="text-[#565959] text-xs mt-1">
            {t('product.monthly', { amount: monthlyPayment })}
          </p>
        </section>
      )}

      {/* ============ Promo Tag Bar ============ */}
      <section className="py-3 border-b border-[#E7E7E7]">
        <div className="flex flex-wrap gap-2">
          {promoTags.map((tag) => (
            <PromoBadge key={tag.type} tag={tag} />
          ))}
        </div>
      </section>

      {/* ============ Spec Selection Module ============ */}
      <section className="py-3 border-b border-[#E7E7E7] flex flex-col gap-4">
        {/* ---- Color Selection ---- */}
        <div>
          <div className="flex items-center gap-1 mb-2">
            <span className="text-[#0F1111] font-bold text-sm">{t('spec.color')}</span>
            <span className="text-[#565959] text-sm">
              {selectedColor ? colorNames[selectedColor.id] ?? selectedColor.name : ''}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {colorAvailability.map((color) => (
              <button
                key={color.id}
                onClick={() => {
                  if (color.inStock) setColor(color.id);
                }}
                disabled={!color.inStock}
                aria-label={colorNames[color.id] ?? color.name}
                className={`
                  relative w-8 h-8 rounded-full transition-all duration-150
                  ${
                    selectedColorId === color.id
                      ? 'ring-2 ring-[#C7511F] ring-offset-2'
                      : color.inStock
                        ? 'hover:ring-2 hover:ring-[#C7511F]/50'
                        : ''
                  }
                  ${!color.inStock ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
                style={{ backgroundColor: color.hex }}
              >
                {/* Checkmark overlay for selected state */}
                {selectedColorId === color.id && color.inStock && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="white"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                )}

                {/* Out-of-stock slash */}
                {!color.inStock && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="absolute w-[120%] h-[2px] bg-[#999] rotate-45 rounded-full" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ---- Size Selection ---- */}
        <div>
          <div className="flex items-center gap-1 mb-2">
            <span className="text-[#0F1111] font-bold text-sm">{t('spec.size')}</span>
            <span className="text-[#565959] text-sm">
              {selectedSize ? sizeNames[selectedSize.id] ?? selectedSize.name : ''}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {sizeAvailability.map((size) => (
              <button
                key={size.id}
                onClick={() => {
                  if (size.inStock) setSize(size.id);
                }}
                disabled={!size.inStock}
                className={`
                  px-4 py-2 rounded-lg text-sm transition-all duration-150 border
                  ${
                    selectedSizeId === size.id
                      ? 'border-2 border-[#C7511F] bg-[#C7511F]/5 text-[#0F1111]'
                      : size.inStock
                        ? 'border-[#D5D9D9] hover:border-[#C7511F] text-[#0F1111]'
                        : 'border-[#D5D9D9] text-[#999] cursor-not-allowed'
                  }
                  ${!size.inStock ? 'line-through' : 'cursor-pointer'}
                `}
              >
                {sizeNames[size.id] ?? size.name}
              </button>
            ))}
          </div>
        </div>

        {/* ---- Stock Warning ---- */}
        {sku && status === 'low_stock' && (
          <div className="text-[#CC0C39] text-sm font-medium">
            {t('spec.only.left', { count: sku.stock })}
          </div>
        )}
        {status === 'out_of_stock' && (
          <div className="text-[#CC0C39] text-sm font-medium">
            {t('spec.unavailable')}
          </div>
        )}
      </section>
    </div>
  );
}
