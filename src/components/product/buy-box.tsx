'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Heart,
  Truck,
  Shield,
  RotateCcw,
  Minus,
  Plus,
  Check,
  MapPin,
  ShoppingCart,
} from 'lucide-react';
import { useProductStore } from '@/lib/product-store';
import { getDiscountPercent, formatPrice } from '@/lib/product-data';
import { useT, useLocaleStore } from '@/lib/i18n';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Format a Date to Amazon-style short date like "Tomorrow, Jan 18" */
function formatDeliveryDate(
  daysFromNow: number,
  locale: string,
  tomorrowText: string,
): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dateLocale = locale === 'ar' ? 'ar-SA' : 'en-US';

  if (date.toDateString() === tomorrow.toDateString()) {
    return `${tomorrowText}, ${date.toLocaleDateString(dateLocale, {
      month: 'short',
      day: 'numeric',
    })}`;
  }

  return date.toLocaleDateString(dateLocale, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

/** Calculate hours & minutes remaining until end of today (midnight) */
function getTimeUntilMidnight(): { hours: number; minutes: number } {
  const now = new Date();
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);
  const diffMs = endOfDay.getTime() - now.getTime();
  const totalMinutes = Math.floor(diffMs / 60000);
  return {
    hours: Math.floor(totalMinutes / 60),
    minutes: totalMinutes % 60,
  };
}

// ---------------------------------------------------------------------------
// BuyBox Component
// ---------------------------------------------------------------------------

export default function BuyBox() {
  const { t } = useT();
  const locale = useLocaleStore((s) => s.locale);
  const city = locale === 'ar' ? 'دمشق' : 'Damascus';

  const currentSKU = useProductStore((s) => s.currentSKU());
  const stockStatus = useProductStore((s) => s.stockStatus());
  const quantity = useProductStore((s) => s.quantity);
  const setQuantity = useProductStore((s) => s.setQuantity);
  const wishlistActive = useProductStore((s) => s.wishlistActive);
  const toggleWishlist = useProductStore((s) => s.toggleWishlist);
  const addToCart = useProductStore((s) => s.addToCart);
  const addToCartFeedback = useProductStore((s) => s.addToCartFeedback);
  const cartItemCount = useProductStore((s) => s.cartItemCount);

  // Countdown state — lazy initializer avoids setState in effect
  const [countdown, setCountdown] = useState(() => getTimeUntilMidnight());

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getTimeUntilMidnight());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Derived values
  const sku = currentSKU;
  const isOutOfStock = stockStatus === 'out_of_stock';
  const discount = sku ? getDiscountPercent(sku.price, sku.originalPrice) : 0;
  const deliveryDate = sku
    ? formatDeliveryDate(sku.deliveryDays, locale, t('buy.tomorrow'))
    : '';
  const isFreeShipping = sku ? sku.price >= 25 : true; // Amazon-style: free over $25

  const handleIncrement = useCallback(() => {
    if (sku) setQuantity(quantity + 1);
  }, [quantity, setQuantity, sku]);

  const handleDecrement = useCallback(() => {
    if (quantity > 1) setQuantity(quantity - 1);
  }, [quantity, setQuantity]);

  // Stock status rendering
  const stockDisplay = useMemo(() => {
    switch (stockStatus) {
      case 'in_stock':
        return (
          <span className="text-[#067D62] font-bold">{t('buy.in.stock')}</span>
        );
      case 'low_stock':
        return (
          <span className="text-[#B12704]">
            {t('buy.only.left', { count: sku?.stock })}
          </span>
        );
      case 'out_of_stock':
        return (
          <span className="text-[#CC0C39]">
            {t('buy.currently.unavailable')}
          </span>
        );
    }
  }, [stockStatus, sku?.stock, t]);

  if (!sku) return null;

  return (
    <div
      className={`md:relative md:top-0 sticky bottom-0 z-30
        bg-white border border-[#D5D9D9] rounded-lg shadow-sm
        p-4 md:p-6`}
      style={{ maxWidth: '100%' }}
    >
      {/* ---- Add to Cart Feedback Toast ---- */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-out ${
          addToCartFeedback ? 'max-h-12 opacity-100 mb-3' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="flex items-center gap-2 bg-[#067D62] text-white text-sm font-medium px-4 py-2 rounded-md">
          <Check className="w-4 h-4 shrink-0" />
          <span>
            {t('buy.added.to.cart')}{' '}
            <span className="opacity-80">
              (
              {t('buy.cart.items', {
                count: cartItemCount,
                plural: cartItemCount !== 1 ? 's' : '',
              })}
              )
            </span>
          </span>
        </div>
      </div>

      {/* ---- Price Section ---- */}
      <div className="flex flex-wrap items-baseline gap-2 mb-1">
        <span className="text-[#B12704] text-2xl font-medium">
          ${formatPrice(sku.price)}
        </span>
        {discount > 0 && (
          <>
            <span className="text-[#565959] text-sm line-through">
              ${formatPrice(sku.originalPrice)}
            </span>
            <span className="inline-flex items-center rounded px-1.5 py-0.5 bg-[#CC0C39] text-white text-xs font-medium">
              {discount}% off
            </span>
          </>
        )}
      </div>

      {sku.coupon && (
        <div className="flex items-center gap-1 text-sm text-[#CC0C39] mb-1">
          <span className="font-medium">{t('buy.coupon')}</span>
          <span>{sku.coupon.label}</span>
        </div>
      )}

      {/* ---- Delivery Address ---- */}
      <div className="mt-3 mb-1">
        <button className="flex items-center gap-1 text-[#007185] text-sm hover:underline cursor-pointer">
          <MapPin className="w-4 h-4" />
          <span>
            {t('buy.deliver.to')} {city}
          </span>
        </button>
      </div>

      {/* ---- Delivery Info ---- */}
      <div className="space-y-1 mb-2">
        <p className="text-sm">
          <strong className="text-[#067D62] font-bold">{deliveryDate}</strong>{' '}
          <span className="text-[#565959]">| {t('buy.free.delivery')}</span>
        </p>

        {/* Countdown */}
        <p className="text-[#CC0C39] text-sm font-medium">
          {t('buy.order.within', {
            hours: countdown.hours,
            minutes: countdown.minutes,
          })}
        </p>

        {/* Free Shipping line */}
        <div className="flex items-center gap-1.5 text-sm">
          {isFreeShipping ? (
            <>
              <Truck className="w-4 h-4 text-[#565959]" />
              <span className="text-[#565959]">{t('buy.free.shipping')}</span>
            </>
          ) : (
            <span className="text-[#565959]">Standard shipping applies</span>
          )}
        </div>

        {/* Prime Badge */}
        <div className="flex items-center gap-1 text-sm mt-0.5">
          <span className="inline-flex items-center gap-1 rounded bg-[#232F3E] text-white text-xs font-medium px-2 py-0.5">
            <Check className="w-3 h-3" />
            {t('promo.prime')}
          </span>
          <span className="text-[#565959] text-xs">{t('buy.free.delivery')}</span>
        </div>
      </div>

      {/* ---- Stock Status ---- */}
      <div className="text-sm mb-3">{stockDisplay}</div>

      {/* ---- Quantity Selector ---- */}
      {!isOutOfStock && (
        <div className="flex items-center gap-3 mb-4">
          <span className="text-sm font-medium">{t('buy.qty')}</span>
          <div className="flex items-center">
            <button
              onClick={handleDecrement}
              disabled={quantity <= 1}
              className="w-8 h-8 flex items-center justify-center border border-[#D5D9D9] rounded-l
                hover:bg-[#F7F8F8] active:bg-[#E3E6E6] transition-colors
                disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <div className="w-10 h-8 flex items-center justify-center text-sm font-medium border-y border-[#D5D9D9]">
              {quantity}
            </div>
            <button
              onClick={handleIncrement}
              disabled={quantity >= sku.stock}
              className="w-8 h-8 flex items-center justify-center border border-[#D5D9D9] rounded-r
                hover:bg-[#F7F8F8] active:bg-[#E3E6E6] transition-colors
                disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ---- Action Buttons ---- */}
      <div className="flex flex-col gap-2 mb-3">
        <button
          onClick={addToCart}
          disabled={isOutOfStock}
          className="w-full h-10 rounded-full text-[0.875rem] font-medium
            bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111]
            active:scale-[0.98] transition-transform duration-100
            disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
            flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          {t('buy.add.to.cart')}
        </button>

        <button
          disabled={isOutOfStock}
          className="w-full h-10 rounded-full text-[0.875rem] font-medium
            bg-[#FFA41C] hover:bg-[#FA8900] text-[#0F1111]
            active:scale-[0.98] transition-transform duration-100
            disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
            cursor-pointer"
        >
          {t('buy.buy.now')}
        </button>
      </div>

      {/* ---- Wishlist ---- */}
      <div className="mb-4">
        <button
          onClick={toggleWishlist}
          className="flex items-center gap-1.5 text-sm cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              wishlistActive
                ? 'fill-[#E74C3C] text-[#E74C3C]'
                : 'text-[#565959]'
            }`}
          />
          <span
            className={`${
              wishlistActive ? 'text-[#E74C3C]' : 'text-[#007185] hover:underline'
            }`}
          >
            {wishlistActive ? t('buy.added.to.list') : t('buy.add.to.list')}
          </span>
        </button>
      </div>

      {/* ---- Separator ---- */}
      <hr className="border-[#E7E7E7] mb-3" />

      {/* ---- Ships from / Sold by ---- */}
      <p className="text-xs text-[#565959] mb-3">
        {t('buy.ships.from')}{' '}
        <span className="text-[#007185]">SoundMax Official Store</span>
      </p>

      {/* ---- Assurance Icons ---- */}
      <div className="flex flex-wrap gap-3 text-xs text-[#565959]">
        <div className="flex items-center gap-1">
          <Shield className="w-3.5 h-3.5" />
          <span>{t('buy.secure.transaction')}</span>
        </div>
        <div className="flex items-center gap-1">
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('buy.easy.returns')}</span>
        </div>
        <div className="flex items-center gap-1">
          <Truck className="w-3.5 h-3.5" />
          <span>{t('buy.fast.shipping')}</span>
        </div>
      </div>
    </div>
  );
}
