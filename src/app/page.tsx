'use client';

import { useEffect } from 'react';
import {
  Search,
  ShoppingCart,
  Menu,
  MapPin,
  User,
  Globe,
  Settings,
} from 'lucide-react';
import { useProductStore } from '@/lib/product-store';
import { useT, useLocaleStore } from '@/lib/i18n';
import Homepage from '@/components/homepage';
import AdminLogin from '@/components/admin-login';
import AdminDashboard from '@/components/admin-dashboard';
import ImageGallery from '@/components/product/image-gallery';
import ProductInfo from '@/components/product/product-info';
import BuyBox from '@/components/product/buy-box';
import ProductTabs from '@/components/product/product-tabs';
import AfterSales from '@/components/product/after-sales';
import FooterSection from '@/components/product/footer-section';
import ProductDetailPage from '@/components/product-detail-page';

// ============================================================
// Amazon-Style Top Navigation Bar
// ============================================================
function TopNav() {
  const cartItemCount = useProductStore((s) => s.cartItemCount);
  const navigateTo = useProductStore((s) => s.navigateTo);
  const { t, locale, isRTL } = useT();
  const toggleLocale = useLocaleStore((s) => s.toggleLocale);

  const city = locale === 'ar' ? 'دمشق' : 'Damascus';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#131921]">
      {/* Top bar */}
      <div className="flex items-center gap-2 sm:gap-4 px-3 sm:px-6 py-2 max-w-[1500px] mx-auto">
        {/* Logo — clickable to go home */}
        <button
          onClick={() => navigateTo('home')}
          className="flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <div className="bg-[#FF9900] rounded-md p-1.5">
            <span className="text-white font-bold text-sm sm:text-lg leading-none block">SM</span>
          </div>
          <div className="hidden sm:block">
            <span className="text-white text-xs sm:text-sm font-medium">SoundMax</span>
            <span className="text-[#CCCCCC] text-[10px] sm:text-xs block">.store</span>
          </div>
        </button>

        {/* Deliver to */}
        <button className="hidden lg:flex items-center gap-1 text-white/80 hover:text-white shrink-0 cursor-pointer">
          <MapPin className="w-5 h-5 text-white" />
          <div className={isRTL() ? 'text-right' : 'text-left'}>
            <span className="text-[#CCCCCC] text-xs block">{t('nav.deliver.to')}</span>
            <span className="text-white text-sm font-bold">{city}</span>
          </div>
        </button>

        {/* Search Bar */}
        <div className="flex-1 flex items-center max-w-3xl">
          <div className="flex w-full h-10 rounded-md overflow-hidden border border-[#4a5568] focus-within:border-[#FF9900] transition-colors">
            <select className="hidden sm:block bg-[#E6E6E6] text-[#0F1111] text-xs px-2 border-e border-[#4a5568] cursor-pointer focus:outline-none">
              <option>{t('nav.search.all')}</option>
              <option>{t('nav.search.electronics')}</option>
              <option>{t('nav.search.headphones')}</option>
            </select>
            <input
              type="text"
              placeholder={t('nav.search.placeholder')}
              className="flex-1 px-3 text-sm text-[#0F1111] bg-white focus:outline-none placeholder:text-[#999]"
            />
            <button className="bg-[#FEBD69] hover:bg-[#F3A847] px-3 flex items-center justify-center transition-colors cursor-pointer">
              <Search className="w-5 h-5 text-[#0F1111]" />
            </button>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          {/* Language toggle — always visible */}
          <button
            onClick={toggleLocale}
            className="flex items-center gap-1 text-white/80 hover:text-white text-sm cursor-pointer rounded px-1.5 py-1 hover:bg-white/10 transition-colors"
            title={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
          >
            <Globe className="w-4 h-4" />
            <span className="text-xs font-bold">{locale === 'en' ? 'AR' : 'EN'}</span>
          </button>

          {/* Account / Admin Dashboard */}
          <button
            onClick={() => navigateTo('admin-login')}
            className="flex items-center gap-1 text-white/80 hover:text-white cursor-pointer"
            title={locale === 'ar' ? 'لوحة التحكم' : 'Admin Dashboard'}
          >
            <Settings className="w-5 h-5" />
            <span className="hidden sm:inline text-xs font-bold">{locale === 'ar' ? 'لوحة التحكم' : 'Dashboard'}</span>
          </button>

          {/* Orders */}
          <button className="hidden sm:block text-white/80 hover:text-white text-xs font-bold cursor-pointer">
            {t('nav.orders')}
          </button>

          {/* Cart */}
          <button className="relative flex items-center text-white/80 hover:text-white cursor-pointer">
            <div className="relative">
              <ShoppingCart className="w-7 h-7" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-[#FF9900] text-[#0F1111] text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </div>
            <span className="text-white text-sm font-bold ms-0.5 hidden sm:inline">{t('nav.cart')}</span>
          </button>
        </div>
      </div>

      {/* Bottom sub-nav */}
      <div className="bg-[#232F3E]">
        <div className="flex items-center gap-1 px-3 sm:px-6 py-1.5 max-w-[1500px] mx-auto overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          <button className="flex items-center gap-1 text-white/80 hover:text-white text-xs whitespace-nowrap cursor-pointer">
            <Menu className="w-4 h-4" />
            {t('nav.all')}
          </button>
          {[t('nav.todays.deals'), t('nav.electronics'), t('nav.audio'), t('nav.headphones'), t('nav.best.sellers'), t('nav.new.releases'), t('nav.prime')].map((item) => (
            <button key={item} className="text-white/80 hover:text-white text-xs whitespace-nowrap px-2 py-0.5 rounded hover:ring-1 hover:ring-white/30 transition-colors cursor-pointer">
              {item}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

// ============================================================
// Product Page (shown when currentPage === 'product')
// ============================================================
function ProductPage() {
  const { t } = useT();

  return (
    <main className="flex-1">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8 pb-0">
        {/* Three-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,40%)_minmax(0,35%)_280px] gap-0 lg:gap-4 pb-8">
          <div className="w-full lg:sticky lg:top-[104px] lg:self-start">
            <ImageGallery />
          </div>
          <div className="w-full mt-4 lg:mt-0">
            <ProductInfo />
          </div>
          <div className="w-full mt-4 lg:mt-0">
            <BuyBox />
          </div>
        </div>
      </div>

      {/* Tabs Section — Full Width */}
      <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8">
        <ProductTabs />
      </div>

      {/* After-Sales Section */}
      <div className="max-w-[1500px] mx-auto px-3 sm:px-4 lg:px-8 py-8">
        <AfterSales />
      </div>
    </main>
  );
}

// ============================================================
// Main Page Component
// ============================================================
export default function Home() {
  const currentPage = useProductStore((s) => s.currentPage);
  const locale = useLocaleStore((s) => s.locale);

  // Set document direction and lang attribute
  useEffect(() => {
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = locale;
  }, [locale]);

  // Admin pages render without top nav/footer
  if (currentPage === 'admin-login') return <AdminLogin />;
  if (currentPage === 'admin') return <AdminDashboard />;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top Navigation */}
      <TopNav />

      {/* Conditional Content */}
      {currentPage === 'home' ? <Homepage /> : currentPage === 'product-detail' ? <ProductDetailPage /> : <ProductPage />}

      {/* Footer */}
      <FooterSection />
    </div>
  );
}
