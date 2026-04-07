// ============================================================
// i18n System — Complete Arabic & English Translations
// Zustand-based locale management with RTL support
// ============================================================

type Locale = "en" | "ar";

// ============================================================
// Translation Dictionaries
// ============================================================
const translations: Record<Locale, Record<string, string>> = {
  en: {
    // Navigation
    "nav.search.placeholder": "Search SoundMax Store",
    "nav.search.all": "All",
    "nav.search.electronics": "Electronics",
    "nav.search.headphones": "Headphones",
    "nav.deliver.to": "Deliver to",
    "nav.hello.signin": "Hello, Sign in",
    "nav.account": "Account",
    "nav.orders": "Orders",
    "nav.cart": "Cart",
    "nav.all": "All",
    "nav.todays.deals": "Today's Deals",
    "nav.electronics": "Electronics",
    "nav.audio": "Audio",
    "nav.headphones": "Headphones",
    "nav.best.sellers": "Best Sellers",
    "nav.new.releases": "New Releases",
    "nav.prime": "Prime",

    // Language
    "lang.en": "English",
    "lang.ar": "العربية",

    // Breadcrumb
    "breadcrumb.home": "Home",
    "breadcrumb.electronics": "Electronics",
    "breadcrumb.headphones": "Headphones",
    "breadcrumb.overear": "Over-Ear Headphones",

    // Product Info
    "product.visit.store": "Visit the {brand} Store",
    "product.bought": "{count} bought in past month",
    "product.ratings": "{count} ratings",
    "product.out.of": "out of",
    "product.stars": "stars",
    "product.save.coupon": "Save ${amount} with coupon",
    "product.monthly": "or ${amount}/month with 12-month financing",

    // Promo Tags
    "promo.prime": "Prime",
    "promo.free.delivery": "FREE Delivery",
    "promo.limited.deal": "Limited Deal",
    "promo.new.arrival": "New Arrival",
    "promo.best.seller": "Best Seller",

    // Specs
    "spec.color": "Color:",
    "spec.size": "Size:",
    "spec.only.left": "Only {count} left - order soon",
    "spec.unavailable": "Currently unavailable",

    // Color names
    "color.matte.black": "Matte Black",
    "color.silver": "Silver",
    "color.midnight.blue": "Midnight Blue",

    // Size names
    "size.standard": "Standard",
    "size.xl": "Extra Large (XL)",

    // Buy Box
    "buy.deliver.to": "Deliver to",
    "buy.tomorrow": "Tomorrow",
    "buy.free.delivery": "FREE Delivery",
    "buy.order.within": "Order within {hours}h {minutes}m for fastest delivery",
    "buy.free.shipping": "FREE Shipping",
    "buy.prime.free": "Prime FREE Delivery",
    "buy.in.stock": "In Stock",
    "buy.only.left": "Only {count} left in stock — order soon",
    "buy.currently.unavailable": "Currently unavailable",
    "buy.qty": "Qty:",
    "buy.add.to.cart": "Add to Cart",
    "buy.buy.now": "Buy Now",
    "buy.added.to.cart": "Added to cart",
    "buy.cart.items": "Cart {count} item{plural}",
    "buy.add.to.list": "Add to List",
    "buy.added.to.list": "Added to List",
    "buy.ships.from": "Ships from and sold by",
    "buy.secure.transaction": "Secure transaction",
    "buy.easy.returns": "Easy returns",
    "buy.fast.shipping": "Fast shipping",
    "buy.coupon": "Coupon:",

    // Tabs
    "tab.specifications": "Specifications",
    "tab.detail.images": "Detail Images",
    "tab.customer.reviews": "Customer Reviews",
    "tab.related.products": "Related Products",

    // Specifications
    "spec.title": "Product Specifications",
    "spec.brand": "Brand",
    "spec.model": "Model",
    "spec.connectivity": "Connectivity",
    "spec.driver.size": "Driver Size",
    "spec.frequency": "Frequency Response",
    "spec.impedance": "Impedance",
    "spec.anc": "Active Noise Cancellation",
    "spec.battery": "Battery Life",
    "spec.charging": "Charging Time",
    "spec.weight": "Weight",
    "spec.microphone": "Microphone",
    "spec.multipoint": "Multipoint",
    "spec.codec": "Codec Support",
    "spec.water": "Water Resistance",
    "spec.foldable": "Foldable",
    "spec.app": "App Support",
    "spec.in.box": "In The Box",
    "spec.warranty": "Warranty",

    // Detail Images
    "detail.immersive.title": "Immersive Sound, Redefined",
    "detail.immersive.desc": "Experience audio like never before with the SoundMax Pro X1. Built for audiophiles who demand the very best in sound quality, comfort, and noise cancellation.",
    "detail.choose.title": "Why Choose Pro X1?",
    "detail.comfort.title": "Premium Comfort",
    "detail.controls.title": "Intuitive Touch Controls",
    "detail.controls.desc": "Control your music, calls, and noise cancellation with a simple tap or swipe on the ear cup. No need to reach for your phone.",

    // Reviews
    "reviews.verified": "✓ Verified Purchase",
    "reviews.see.more": "See more",
    "reviews.see.less": "See less",
    "reviews.helpful": "Helpful",
    "reviews.showing": "Showing 1–{shown} of {total} reviews",
    "reviews.show.more": "Show more reviews",
    "reviews.all": "All",
    "reviews.star": "{count} star",
    "reviews.no.reviews": "No reviews found for this filter.",
    "reviews.customers.also.viewed": "Customers also viewed",

    // After Sales
    "after.returns": "7-Day Returns",
    "after.returns.subtitle": "No reason return & exchange",
    "after.authentic": "Authenticity Guarantee",
    "after.authentic.subtitle": "100% genuine products",
    "after.compensation": "10x Compensation",
    "after.compensation.subtitle": "For counterfeit goods",
    "after.express": "Express Refund",
    "after.express.subtitle": "Fast refund processing",
    "after.insurance": "Shipping Insurance",
    "after.insurance.subtitle": "Free transit insurance",
    "after.support": "24/7 Support",
    "after.support.subtitle": "Customer service hotline",
    "after.return.process": "Return & Exchange Process",
    "after.return.step1.title": "Submit Request",
    "after.return.step1.desc": "Initiate return in your account",
    "after.return.step2.title": "Ship Item",
    "after.return.step2.desc": "Use provided return label",
    "after.return.step3.title": "Processing",
    "after.return.step3.desc": "We inspect within 2 business days",
    "after.return.step4.title": "Refund",
    "after.return.step4.desc": "Refund issued to original payment",
    "after.about": "About SoundMax",
    "after.about.desc": "Founded in 2015, SoundMax has been dedicated to delivering premium audio experiences. With cutting-edge noise cancellation technology and Hi-Res Audio certification, we bring studio-quality sound to your everyday life.",
    "after.visit.store": "Visit the store",

    // Footer
    "footer.viewed": "Customers who viewed this item also viewed",
    "footer.browsing": "Your Browsing History",
    "footer.help": "Help Center",
    "footer.returns": "Returns & Refunds",
    "footer.shipping": "Shipping Info",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms of Use",
    "footer.contact": "Contact Us",
    "footer.copyright": "© 2024 SoundMax Store. All rights reserved.",

    // Homepage
    "home.hero.subtitle": "Explore our latest collection of premium audio products",
    "home.shop.now": "Shop Now",
    "home.categories": "Shop by Category",
    "home.deals.title": "Today's Deals",
    "home.deals.subtitle": "Limited time offers on top products",
    "home.deals.ends": "Ends in",
    "home.trending": "Trending Products",
    "home.trending.subtitle": "Most popular items this week",
    "home.best.sellers": "Best Sellers",
    "home.best.subtitle": "Top rated products by customers",
    "home.new.arrivals": "New Arrivals",
    "home.new.subtitle": "Fresh products just landed",
    "home.cat.electronics": "Electronics",
    "home.cat.fashion": "Fashion",
    "home.cat.home": "Home & Kitchen",
    "home.cat.beauty": "Beauty",
    "home.cat.sports": "Sports",
    "home.cat.toys": "Toys & Games",
    "home.cat.headphones": "Headphones",
    "home.cat.phones": "Phones",
    "home.cat.laptops": "Laptops",
    "home.cat.cameras": "Cameras",
    "home.cat.gaming": "Gaming",
    "home.cat.books": "Books",
    "home.see.all": "See all",
    "home.view.deal": "View Deal",
    "home.signin.desc": "See personalized recommendations",
    "home.signin.button": "Sign in",
    "home.signin.new": "New customer? ",
    "home.signin.start": "Start here.",

    // General
    "general.loading": "Loading...",
    "general.error": "Something went wrong",
  },
  ar: {
    // Navigation
    "nav.search.placeholder": "ابحث في متجر ساوندماكس",
    "nav.search.all": "الكل",
    "nav.search.electronics": "إلكترونيات",
    "nav.search.headphones": "سماعات",
    "nav.deliver.to": "التوصيل إلى",
    "nav.hello.signin": "مرحباً، سجّل الدخول",
    "nav.account": "الحساب",
    "nav.orders": "الطلبات",
    "nav.cart": "السلة",
    "nav.all": "الكل",
    "nav.todays.deals": "عروض اليوم",
    "nav.electronics": "إلكترونيات",
    "nav.audio": "صوتيات",
    "nav.headphones": "سماعات",
    "nav.best.sellers": "الأكثر مبيعاً",
    "nav.new.releases": "أحدث المنتجات",
    "nav.prime": "برايم",

    // Language
    "lang.en": "English",
    "lang.ar": "العربية",

    // Breadcrumb
    "breadcrumb.home": "الرئيسية",
    "breadcrumb.electronics": "إلكترونيات",
    "breadcrumb.headphones": "سماعات",
    "breadcrumb.overear": "سماعات أذن",

    // Product Info
    "product.visit.store": "زيارة متجر {brand}",
    "product.bought": "{count} تم شراؤها الشهر الماضي",
    "product.ratings": "{count} تقييم",
    "product.out.of": "من",
    "product.stars": "نجوم",
    "product.save.coupon": "وفّر {amount}$ مع القسيمة",
    "product.monthly": "أو {amount}$/شهر بتقسيط 12 شهر",

    // Promo Tags
    "promo.prime": "برايم",
    "promo.free.delivery": "توصيل مجاني",
    "promo.limited.deal": "عرض محدود",
    "promo.new.arrival": "وصل حديثاً",
    "promo.best.seller": "الأكثر مبيعاً",

    // Specs
    "spec.color": "اللون:",
    "spec.size": "المقاس:",
    "spec.only.left": "باقي {count} فقط - اطلب الآن",
    "spec.unavailable": "غير متوفر حالياً",

    // Color names
    "color.matte.black": "أسود مطفي",
    "color.silver": "فضي",
    "color.midnight.blue": "أزرق منتصف الليل",

    // Size names
    "size.standard": "قياسي",
    "size.xl": "كبير جداً (XL)",

    // Buy Box
    "buy.deliver.to": "التوصيل إلى",
    "buy.tomorrow": "غداً",
    "buy.free.delivery": "توصيل مجاني",
    "buy.order.within": "اطلب خلال {hours}س {minutes}د للحصول على أسرع توصيل",
    "buy.free.shipping": "شحن مجاني",
    "buy.prime.free": "توصيل مجاني برايم",
    "buy.in.stock": "متوفر",
    "buy.only.left": "باقي {count} فقط في المخزون — اطلب الآن",
    "buy.currently.unavailable": "غير متوفر حالياً",
    "buy.qty": "الكمية:",
    "buy.add.to.cart": "أضف إلى السلة",
    "buy.buy.now": "اشترِ الآن",
    "buy.added.to.cart": "تمت الإضافة إلى السلة ✓",
    "buy.cart.items": "السلة ({count} منتج{plural})",
    "buy.add.to.list": "أضف إلى القائمة",
    "buy.added.to.list": "تمت الإضافة إلى القائمة",
    "buy.ships.from": "يشحن ويُباع بواسطة",
    "buy.secure.transaction": "معاملة آمنة",
    "buy.easy.returns": "إرجاع سهل",
    "buy.fast.shipping": "شحن سريع",
    "buy.coupon": "قسيمة:",

    // Tabs
    "tab.specifications": "المواصفات",
    "tab.detail.images": "صور المنتج",
    "tab.customer.reviews": "تقييمات العملاء",
    "tab.related.products": "منتجات ذات صلة",

    // Specifications
    "spec.title": "مواصفات المنتج",
    "spec.brand": "العلامة التجارية",
    "spec.model": "الموديل",
    "spec.connectivity": "الاتصال",
    "spec.driver.size": "حجم المكبر",
    "spec.frequency": "استجابة التردد",
    "spec.impedance": "الممانعة",
    "spec.anc": "عزل الضوضاء النشط",
    "spec.battery": "عمر البطارية",
    "spec.charging": "وقت الشحن",
    "spec.weight": "الوزن",
    "spec.microphone": "الميكروفون",
    "spec.multipoint": "تعدد النقاط",
    "spec.codec": "دعم الترميز",
    "spec.water": "مقاومة الماء",
    "spec.foldable": "قابل للطي",
    "spec.app": "دعم التطبيق",
    "spec.in.box": "محتويات العلبة",
    "spec.warranty": "الضمان",

    // Detail Images
    "detail.immersive.title": "صوت غامر، معاد تعريفه",
    "detail.immersive.desc": "اختبر الصوت كما لم تعرفه من قبل مع ساوندماكس برو X1. صُممت لعشاق الصوت الذين يطالبون بأفضل جودة صوت وراحة وعزل ضوضاء.",
    "detail.choose.title": "لماذا تختار برو X1؟",
    "detail.comfort.title": "راحة فاخرة",
    "detail.controls.title": "تحكم لمسي بديهي",
    "detail.controls.desc": "تحكم في الموسيقى والمكالمات وعزل الضوضاء بنقرة أو سحبة بسيطة على الأذن. لا حاجة للوصول إلى هاتفك.",

    // Reviews
    "reviews.verified": "✓ عملية شراء موثقة",
    "reviews.see.more": "عرض المزيد",
    "reviews.see.less": "عرض أقل",
    "reviews.helpful": "مفيد",
    "reviews.showing": "عرض 1–{shown} من {total} تقييم",
    "reviews.show.more": "عرض المزيد من التقييمات",
    "reviews.all": "الكل",
    "reviews.star": "{count} نجوم",
    "reviews.no.reviews": "لا توجد تقييمات لهذا الفلتر.",
    "reviews.customers.also.viewed": "عملاء آخرون شاهدوا أيضاً",

    // After Sales
    "after.returns": "إرجاع 7 أيام",
    "after.returns.subtitle": "إرجاع واستبدال بدون سبب",
    "after.authentic": "ضمان الأصالة",
    "after.authentic.subtitle": "منتجات أصلية 100%",
    "after.compensation": "تعويض 10 أضعاف",
    "after.compensation.subtitle": "عن المنتجات المقلدة",
    "after.express": "استرداد سريع",
    "after.express.subtitle": "معالجة استرداد سريعة",
    "after.insurance": "تأمين الشحن",
    "after.insurance.subtitle": "تأمين مجاني للشحن",
    "after.support": "دعم 24/7",
    "after.support.subtitle": "خط خدمة العملاء",
    "after.return.process": "عملية الإرجاع والاستبدال",
    "after.return.step1.title": "تقديم الطلب",
    "after.return.step1.desc": "ابدأ الإرجاع من حسابك",
    "after.return.step2.title": "شحن المنتج",
    "after.return.step2.desc": "استخدم ملصق الإرجاع المرفق",
    "after.return.step3.title": "المعالجة",
    "after.return.step3.desc": "نفتح خلال يومي عمل",
    "after.return.step4.title": "الاسترداد",
    "after.return.step4.desc": "يُصرف الاسترداد لطريقة الدفع الأصلية",
    "after.about": "عن ساوندماكس",
    "after.about.desc": "تأسست ساوندماكس في 2015، مكرسة لتقديم تجارب صوتية فاخرة. مع تقنية عزل الضوضاء المتطورة وشهادة Hi-Res Audio، نقدم جودة صوت الاستوديو لحياتك اليومية.",
    "after.visit.store": "زيارة المتجر",

    // Footer
    "footer.viewed": "العملاء الذين شاهدوا هذا المنتج شاهدوا أيضاً",
    "footer.browsing": "سجل التصفح",
    "footer.help": "مركز المساعدة",
    "footer.returns": "الإرجاع والاسترداد",
    "footer.shipping": "معلومات الشحن",
    "footer.privacy": "سياسة الخصوصية",
    "footer.terms": "شروط الاستخدام",
    "footer.contact": "اتصل بنا",
    "footer.copyright": "© 2024 متجر ساوندماكس. جميع الحقوق محفوظة.",

    // Homepage
    "home.hero.subtitle": "اكتشف أحدث مجموعتنا من منتجات الصوت الفاخرة",
    "home.shop.now": "تسوّق الآن",
    "home.categories": "تسوّق حسب الفئة",
    "home.deals.title": "عروض اليوم",
    "home.deals.subtitle": "عروض محدودة على أفضل المنتجات",
    "home.deals.ends": "تنتهي خلال",
    "home.trending": "المنتجات الرائجة",
    "home.trending.subtitle": "الأكثر شعبية هذا الأسبوع",
    "home.best.sellers": "الأكثر مبيعاً",
    "home.best.subtitle": "أعلى المنتجات تقييماً",
    "home.new.arrivals": "وصل حديثاً",
    "home.new.subtitle": "منتجات جديدة وصلت للتو",
    "home.cat.electronics": "إلكترونيات",
    "home.cat.fashion": "أزياء",
    "home.cat.home": "المنزل والمطبخ",
    "home.cat.beauty": "الجمال",
    "home.cat.sports": "رياضة",
    "home.cat.toys": "ألعاب",
    "home.cat.headphones": "سماعات",
    "home.cat.phones": "هواتف",
    "home.cat.laptops": "لابتوب",
    "home.cat.cameras": "كاميرات",
    "home.cat.gaming": "ألعاب فيديو",
    "home.cat.books": "كتب",
    "home.see.all": "عرض الكل",
    "home.view.deal": "عرض العرض",
    "home.signin.desc": "شاهد التوصيات المخصصة لك",
    "home.signin.button": "تسجيل الدخول",
    "home.signin.new": "عميل جديد؟ ",
    "home.signin.start": "ابدأ من هنا.",

    // General
    "general.loading": "جاري التحميل...",
    "general.error": "حدث خطأ ما",
  },
};

// ============================================================
// Locale Store
// ============================================================
import { create } from "zustand";

interface LocaleState {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  isRTL: () => boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
}

export const useLocaleStore = create<LocaleState>((set, get) => ({
  locale: "en",

  setLocale: (locale) => {
    set({ locale });
    // Update document direction and lang
    if (typeof document !== "undefined") {
      document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
      document.documentElement.lang = locale;
    }
  },

  toggleLocale: () => {
    const next = get().locale === "en" ? "ar" : "en";
    get().setLocale(next);
  },

  isRTL: () => get().locale === "ar",

  t: (key, params) => {
    const { locale } = get();
    let value = translations[locale][key] || translations["en"][key] || key;

    // Replace parameters like {count}, {brand}, etc.
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      });
    }

    return value;
  },
}));

// ============================================================
// Convenience hook
// ============================================================
export function useT() {
  const t = useLocaleStore((s) => s.t);
  const locale = useLocaleStore((s) => s.locale);
  const isRTL = useLocaleStore((s) => s.isRTL);
  return { t, locale, isRTL };
}

export type { Locale };
