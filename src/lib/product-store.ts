// ============================================================
// Zustand Store for Product Page State Management
// Manages navigation, selected product, color, size, quantity, etc.
// ============================================================
import { create } from "zustand";
import { getSKU, type SKUVariant } from "./product-data";

export type PageView = "home" | "product" | "product-detail" | "admin-login" | "admin";

interface ProductState {
  // Navigation
  currentPage: PageView;
  selectedProductId: string | null;
  navigateTo: (page: PageView, productId?: string) => void;

  // Spec selection (for main product page only)
  selectedColorId: string;
  selectedSizeId: string;

  // Image state
  selectedImageIndex: number;
  lightboxOpen: boolean;
  lightboxIndex: number;

  // Quantity
  quantity: number;

  // UI state
  activeTab: string;
  wishlistActive: boolean;
  cartItemCount: number;
  addToCartFeedback: boolean;

  // Review state
  expandedReviews: Set<string>;
  reviewFilter: number | null;
  helpfulReviews: Set<string>;

  // Getters
  currentSKU: () => SKUVariant | undefined;
  stockStatus: () => "in_stock" | "low_stock" | "out_of_stock";

  // Actions
  setColor: (colorId: string) => void;
  setSize: (sizeId: string) => void;
  setSelectedImage: (index: number) => void;
  openLightbox: (index: number) => void;
  closeLightbox: () => void;
  setQuantity: (qty: number) => void;
  setActiveTab: (tab: string) => void;
  toggleWishlist: () => void;
  addToCart: () => void;
  toggleReviewExpanded: (reviewId: string) => void;
  setReviewFilter: (stars: number | null) => void;
  toggleHelpful: (reviewId: string) => void;
}

export const useProductStore = create<ProductState>((set, get) => ({
  // Navigation
  currentPage: "home",
  selectedProductId: null,
  navigateTo: (page, productId) => {
    set({
      currentPage: page,
      selectedProductId: productId || null,
      // Reset product-specific state when navigating
      selectedImageIndex: 0,
      quantity: 1,
      activeTab: "specifications",
      wishlistActive: false,
      expandedReviews: new Set(),
      reviewFilter: null,
      helpfulReviews: new Set(),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  // Default selections
  selectedColorId: "matte-black",
  selectedSizeId: "standard",
  selectedImageIndex: 0,
  lightboxOpen: false,
  lightboxIndex: 0,
  quantity: 1,
  activeTab: "specifications",
  wishlistActive: false,
  cartItemCount: 0,
  addToCartFeedback: false,
  expandedReviews: new Set(),
  reviewFilter: null,
  helpfulReviews: new Set(),

  // Getters
  currentSKU: () => {
    const state = get();
    return getSKU(state.selectedColorId, state.selectedSizeId);
  },

  stockStatus: () => {
    const sku = get().currentSKU();
    if (!sku || sku.stock === 0) return "out_of_stock";
    if (sku.stock <= 5) return "low_stock";
    return "in_stock";
  },

  // Actions
  setColor: (colorId) => {
    const state = get();
    const newSKU = getSKU(colorId, state.selectedSizeId);
    set({
      selectedColorId: colorId,
      selectedImageIndex: 0,
      quantity: Math.min(state.quantity, newSKU?.stock ?? 1) || 1,
    });
  },

  setSize: (sizeId) => {
    const state = get();
    const newSKU = getSKU(state.selectedColorId, sizeId);
    set({
      selectedSizeId: sizeId,
      selectedImageIndex: 0,
      quantity: Math.min(state.quantity, newSKU?.stock ?? 1) || 1,
    });
  },

  setSelectedImage: (index) => set({ selectedImageIndex: index }),

  openLightbox: (index) => set({ lightboxOpen: true, lightboxIndex: index }),
  closeLightbox: () => set({ lightboxOpen: false }),

  setQuantity: (qty) => {
    const sku = get().currentSKU();
    const max = sku?.stock ?? 1;
    const clamped = Math.max(1, Math.min(qty, max));
    set({ quantity: clamped });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  toggleWishlist: () => set((s) => ({ wishlistActive: !s.wishlistActive })),

  addToCart: () => {
    const state = get();
    set({
      cartItemCount: state.cartItemCount + state.quantity,
      addToCartFeedback: true,
    });
    setTimeout(() => set({ addToCartFeedback: false }), 2500);
  },

  toggleReviewExpanded: (reviewId) =>
    set((s) => {
      const next = new Set(s.expandedReviews);
      if (next.has(reviewId)) next.delete(reviewId);
      else next.add(reviewId);
      return { expandedReviews: next };
    }),

  setReviewFilter: (stars) => set({ reviewFilter: stars }),

  toggleHelpful: (reviewId) =>
    set((s) => {
      const next = new Set(s.helpfulReviews);
      if (next.has(reviewId)) next.delete(reviewId);
      else next.add(reviewId);
      return { helpfulReviews: next };
    }),
}));
