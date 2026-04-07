'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  Plus,
  Pencil,
  Trash2,
  Search,
  LogOut,
  Store,
  X,
  ChevronLeft,
  ChevronRight,
  Menu,
  Loader2,
  CheckCircle,
  AlertTriangle,
  DollarSign,
  Image as ImageIcon,
  Star,
  Filter,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useProductStore } from '@/lib/product-store';
import { useT } from '@/lib/i18n';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// ============================================================
// Types
// ============================================================
interface Product {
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
  rating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AdminUser {
  id: string;
  username: string;
  name: string;
}

type AdminView = 'dashboard' | 'products' | 'add-product' | 'edit-product';

interface ProductFormData {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  brand: string;
  price: string;
  originalPrice: string;
  stock: string;
  category: string;
  imageUrl: string;
  rating: string;
  reviewCount: string;
  isActive: boolean;
}

const CATEGORIES = [
  { value: 'electronics', en: 'Electronics', ar: 'إلكترونيات' },
  { value: 'fashion', en: 'Fashion', ar: 'أزياء' },
  { value: 'home', en: 'Home & Kitchen', ar: 'المنزل والمطبخ' },
  { value: 'beauty', en: 'Beauty', ar: 'الجمال' },
  { value: 'sports', en: 'Sports', ar: 'رياضة' },
  { value: 'toys', en: 'Toys & Games', ar: 'ألعاب' },
  { value: 'audio', en: 'Audio', ar: 'صوتيات' },
];

const emptyFormData: ProductFormData = {
  title: '',
  titleAr: '',
  description: '',
  descriptionAr: '',
  brand: '',
  price: '',
  originalPrice: '',
  stock: '',
  category: 'electronics',
  imageUrl: '',
  rating: '4.5',
  reviewCount: '0',
  isActive: true,
};

// ============================================================
// Main Admin Dashboard Component
// ============================================================
export default function AdminDashboard() {
  const { t, locale, isRTL } = useT();
  const navigateTo = useProductStore((s) => s.navigateTo);
  const isAr = locale === 'ar';

  // State
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [currentView, setCurrentView] = useState<AdminView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Product form
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(emptyFormData);
  const [formLoading, setFormLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Labels
  const labels = useMemo(() => ({
    // Nav
    dashboard: isAr ? 'لوحة التحكم' : 'Dashboard',
    products: isAr ? 'المنتجات' : 'Products',
    addProduct: isAr ? 'إضافة منتج' : 'Add Product',
    logout: isAr ? 'تسجيل خروج' : 'Logout',
    store: isAr ? 'المتجر' : 'Store',
    adminPanel: isAr ? 'لوحة تحكم ساوندماكس' : 'SoundMax Admin',
    welcome: isAr ? 'مرحباً' : 'Welcome',
    // Stats
    totalProducts: isAr ? 'إجمالي المنتجات' : 'Total Products',
    activeProducts: isAr ? 'المنتجات النشطة' : 'Active Products',
    lowStock: isAr ? 'مخزون منخفض' : 'Low Stock',
    totalValue: isAr ? 'قيمة المخزون' : 'Inventory Value',
    lowStockDesc: isAr ? 'أقل من 5 قطع' : 'Less than 5 items',
    // Table
    image: isAr ? 'الصورة' : 'Image',
    title: isAr ? 'العنوان' : 'Title',
    category: isAr ? 'الفئة' : 'Category',
    price: isAr ? 'السعر' : 'Price',
    stock: isAr ? 'المخزون' : 'Stock',
    status: isAr ? 'الحالة' : 'Status',
    actions: isAr ? 'الإجراءات' : 'Actions',
    active: isAr ? 'نشط' : 'Active',
    inactive: isAr ? 'غير نشط' : 'Inactive',
    noProducts: isAr ? 'لا توجد منتجات' : 'No products found',
    searchPlaceholder: isAr ? 'ابحث عن منتج...' : 'Search products...',
    allCategories: isAr ? 'جميع الفئات' : 'All Categories',
    // Form
    editProduct: isAr ? 'تعديل منتج' : 'Edit Product',
    newProduct: isAr ? 'منتج جديد' : 'New Product',
    titleEn: isAr ? 'العنوان (إنجليزي)' : 'Title (English)',
    titleAr: isAr ? 'العنوان (عربي)' : 'Title (Arabic)',
    descEn: isAr ? 'الوصف (إنجليزي)' : 'Description (English)',
    descAr: isAr ? 'الوصف (عربي)' : 'Description (Arabic)',
    brand: isAr ? 'العلامة التجارية' : 'Brand',
    priceField: isAr ? 'السعر' : 'Price',
    originalPrice: isAr ? 'السعر الأصلي' : 'Original Price',
    stockField: isAr ? 'المخزون' : 'Stock',
    categoryField: isAr ? 'الفئة' : 'Category',
    imageUrl: isAr ? 'رابط الصورة' : 'Image URL',
    rating: isAr ? 'التقييم (1-5)' : 'Rating (1-5)',
    reviewCount: isAr ? 'عدد التقييمات' : 'Review Count',
    isActive: isAr ? 'منتج نشط' : 'Product Active',
    save: isAr ? 'حفظ' : 'Save',
    cancel: isAr ? 'إلغاء' : 'Cancel',
    required: isAr ? 'مطلوب' : 'Required',
    // Delete
    deleteConfirm: isAr ? 'تأكيد الحذف' : 'Confirm Delete',
    deleteMsg: isAr ? 'هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء.' : 'Are you sure you want to delete this product? This action cannot be undone.',
    delete: isAr ? 'حذف' : 'Delete',
    // Toasts
    productCreated: isAr ? 'تم إنشاء المنتج بنجاح' : 'Product created successfully',
    productUpdated: isAr ? 'تم تحديث المنتج بنجاح' : 'Product updated successfully',
    productDeleted: isAr ? 'تم حذف المنتج بنجاح' : 'Product deleted successfully',
    error: isAr ? 'حدث خطأ' : 'An error occurred',
  }), [isAr]);

  // Load admin data
  useEffect(() => {
    try {
      const data = localStorage.getItem('admin_data');
      if (data) {
        setAdmin(JSON.parse(data));
      } else {
        navigateTo('admin-login');
      }
    } catch {
      navigateTo('admin-login');
    }
  }, [navigateTo]);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
      }
    } catch {
      toast.error(labels.error);
    } finally {
      setLoading(false);
    }
  }, [labels.error]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Stats
  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter(p => p.isActive).length;
    const low = products.filter(p => p.stock < 5).length;
    const value = products.reduce((sum, p) => sum + p.price * p.stock, 0);
    return { total, active, low, value };
  }, [products]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    let result = products;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.titleAr.includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'all') {
      result = result.filter(p => p.category === categoryFilter);
    }
    return result;
  }, [products, searchQuery, categoryFilter]);

  // Handlers
  const handleLogout = async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
    } catch { /* ignore */ }
    localStorage.removeItem('admin_data');
    toast.success(isAr ? 'تم تسجيل الخروج' : 'Logged out');
    navigateTo('admin-login');
  };

  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setFormData(emptyFormData);
    setFormOpen(true);
  };

  const handleOpenEditForm = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      titleAr: product.titleAr,
      description: product.description,
      descriptionAr: product.descriptionAr,
      brand: product.brand,
      price: String(product.price),
      originalPrice: String(product.originalPrice),
      stock: String(product.stock),
      category: product.category,
      imageUrl: product.imageUrl,
      rating: String(product.rating),
      reviewCount: String(product.reviewCount),
      isActive: product.isActive,
    });
    setFormOpen(true);
  };

  const handleFormSubmit = async () => {
    if (!formData.title.trim() || !formData.price.trim()) {
      toast.error(isAr ? 'العنوان والسعر مطلوبان' : 'Title and price are required');
      return;
    }

    setFormLoading(true);
    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const body: Record<string, unknown> = {
        title: formData.title.trim(),
        titleAr: formData.titleAr.trim(),
        description: formData.description.trim(),
        descriptionAr: formData.descriptionAr.trim(),
        brand: formData.brand.trim(),
        price: formData.price,
        originalPrice: formData.originalPrice || '0',
        stock: formData.stock || '0',
        category: formData.category,
        imageUrl: formData.imageUrl.trim(),
        rating: formData.rating || '4.5',
        reviewCount: formData.reviewCount || '0',
        isActive: formData.isActive,
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || labels.error);
        return;
      }

      toast.success(editingProduct ? labels.productUpdated : labels.productCreated);
      setFormOpen(false);
      await fetchProducts();
      setCurrentView('products');
    } catch {
      toast.error(labels.error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success(labels.productDeleted);
        await fetchProducts();
      } else {
        toast.error(labels.error);
      }
    } catch {
      toast.error(labels.error);
    } finally {
      setDeleteLoading(false);
      setDeleteTarget(null);
    }
  };

  const getCategoryLabel = (cat: string) => {
    const found = CATEGORIES.find(c => c.value === cat);
    return found ? (isAr ? found.ar : found.en) : cat;
  };

  const updateForm = (field: keyof ProductFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8F8]">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF9900]" />
      </div>
    );
  }

  // ============================================================
  // Sidebar Navigation Items
  // ============================================================
  const navItems = [
    { id: 'dashboard' as AdminView, icon: LayoutDashboard, label: labels.dashboard },
    { id: 'products' as AdminView, icon: Package, label: labels.products },
    { id: 'add-product' as AdminView, icon: Plus, label: labels.addProduct },
  ];

  // ============================================================
  // Render
  // ============================================================
  return (
    <div className="min-h-screen flex bg-[#F7F8F8]" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 h-screen w-64 bg-[#131921] z-50 flex flex-col transition-transform duration-300 ${
          sidebarOpen
            ? 'translate-x-0'
            : isRTL
              ? 'translate-x-full'
              : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="p-4 flex items-center gap-3">
          <div className="bg-[#FF9900] rounded-lg p-1.5 shrink-0">
            <span className="text-white font-bold text-sm block">SM</span>
          </div>
          <div>
            <h2 className="text-white font-bold text-sm">SoundMax</h2>
            <p className="text-gray-400 text-xs">Admin Panel</p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white cursor-pointer ms-auto"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <Separator className="bg-white/10" />

        {/* Nav Items */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id || (item.id === 'add-product' && currentView === 'edit-product');
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'add-product') handleOpenAddForm();
                  else setCurrentView(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 space-y-1 border-t border-white/10">
          <button
            onClick={() => { navigateTo('home'); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            <Store className="w-5 h-5 shrink-0" />
            <span>{labels.store}</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>{labels.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-6 h-16">
            <div className="flex items-center gap-3">
              {/* Mobile menu */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-gray-900 cursor-pointer"
              >
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-lg font-bold text-[#0F1111]">
                {currentView === 'dashboard' && labels.dashboard}
                {currentView === 'products' && labels.products}
                {(currentView === 'edit-product') && labels.editProduct}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#FF9900] flex items-center justify-center text-white font-bold text-sm">
                  {admin.name.charAt(0).toUpperCase()}
                </div>
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-[#0F1111]">{admin.name}</p>
                  <p className="text-xs text-gray-500">@{admin.username}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-gray-500 hover:text-red-600 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6">
          <AnimatePresence mode="wait">
            {/* Dashboard Stats */}
            {currentView === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {/* Total Products */}
                  <Card className="p-5 border-0 shadow-md">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500 font-medium">{labels.totalProducts}</p>
                        <p className="text-3xl font-bold text-[#0F1111] mt-1">{stats.total}</p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                        <Package className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                  </Card>

                  {/* Active Products */}
                  <Card className="p-5 border-0 shadow-md">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500 font-medium">{labels.activeProducts}</p>
                        <p className="text-3xl font-bold text-[#0F1111] mt-1">{stats.active}</p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                  </Card>

                  {/* Low Stock */}
                  <Card className="p-5 border-0 shadow-md">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500 font-medium">{labels.lowStock}</p>
                        <p className="text-3xl font-bold text-[#0F1111] mt-1">{stats.low}</p>
                        <p className="text-xs text-orange-500 mt-1">{labels.lowStockDesc}</p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-orange-600" />
                      </div>
                    </div>
                  </Card>

                  {/* Total Inventory Value */}
                  <Card className="p-5 border-0 shadow-md">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500 font-medium">{labels.totalValue}</p>
                        <p className="text-3xl font-bold text-[#0F1111] mt-1">
                          ${stats.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                        <DollarSign className="w-6 h-6 text-purple-600" />
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={() => setCurrentView('products')}
                    className="bg-[#131921] hover:bg-[#1a2430] cursor-pointer"
                  >
                    <Package className="w-4 h-4 me-2" />
                    {labels.products}
                  </Button>
                  <Button
                    onClick={handleOpenAddForm}
                    className="bg-[#067D62] hover:bg-[#057355] text-white cursor-pointer"
                  >
                    <Plus className="w-4 h-4 me-2" />
                    {labels.addProduct}
                  </Button>
                </div>

                {/* Recent Products Preview */}
                <Card className="border-0 shadow-md overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="font-semibold text-[#0F1111]">{isAr ? 'أحدث المنتجات' : 'Recent Products'}</h2>
                    <Button variant="ghost" size="sm" onClick={() => setCurrentView('products')} className="text-[#FF9900] hover:text-[#E68A00] cursor-pointer">
                      {isAr ? 'عرض الكل' : 'View All'}
                      {isRTL ? <ChevronLeft className="w-4 h-4 ms-1" /> : <ChevronRight className="w-4 h-4 ms-1" />}
                    </Button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50/80">
                          <TableHead className="font-semibold">{labels.title}</TableHead>
                          <TableHead className="font-semibold">{labels.price}</TableHead>
                          <TableHead className="font-semibold">{labels.stock}</TableHead>
                          <TableHead className="font-semibold">{labels.status}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products.slice(0, 5).map((product) => (
                          <TableRow key={product.id}>
                            <TableCell className="font-medium text-[#0F1111]">
                              {isAr ? product.titleAr || product.title : product.title}
                            </TableCell>
                            <TableCell className="font-semibold">${product.price.toFixed(2)}</TableCell>
                            <TableCell>
                              <span className={product.stock < 5 ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                                {product.stock}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge className={product.isActive ? 'bg-green-100 text-green-700 border-0' : 'bg-red-100 text-red-700 border-0'}>
                                {product.isActive ? labels.active : labels.inactive}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                        {products.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center py-8 text-gray-400">
                              {labels.noProducts}
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </Card>
              </motion.div>
            )}

            {/* Products Table View */}
            {currentView === 'products' && (
              <motion.div
                key="products"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                {/* Search & Filter Bar */}
                <Card className="p-4 border-0 shadow-md">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 ${isRTL ? 'right-3' : 'left-3'}`} />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={labels.searchPlaceholder}
                        className={`w-full h-10 rounded-lg border border-gray-200 bg-gray-50/50 ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} text-sm focus:outline-none focus:ring-2 focus:ring-[#FF9900]/30 focus:border-[#FF9900] transition-all`}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger className="w-[180px]">
                          <Filter className="w-4 h-4 me-1.5 text-gray-400" />
                          <SelectValue placeholder={labels.allCategories} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{labels.allCategories}</SelectItem>
                          {CATEGORIES.map(cat => (
                            <SelectItem key={cat.value} value={cat.value}>
                              {isAr ? cat.ar : cat.en}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        onClick={handleOpenAddForm}
                        className="bg-[#067D62] hover:bg-[#057355] text-white cursor-pointer shrink-0"
                      >
                        <Plus className="w-4 h-4 me-1.5" />
                        <span className="hidden sm:inline">{labels.addProduct}</span>
                      </Button>
                    </div>
                  </div>
                </Card>

                {/* Products Table */}
                <Card className="border-0 shadow-md overflow-hidden">
                  {loading ? (
                    <div className="flex items-center justify-center py-16">
                      <Loader2 className="w-8 h-8 animate-spin text-[#FF9900]" />
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                              <TableHead className="font-semibold">{labels.image}</TableHead>
                              <TableHead className="font-semibold">{labels.title}</TableHead>
                              <TableHead className="font-semibold">{labels.category}</TableHead>
                              <TableHead className="font-semibold">{labels.price}</TableHead>
                              <TableHead className="font-semibold">{labels.stock}</TableHead>
                              <TableHead className="font-semibold">{labels.status}</TableHead>
                              <TableHead className="font-semibold">{labels.actions}</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredProducts.map((product) => (
                              <TableRow key={product.id}>
                                {/* Image */}
                                <TableCell>
                                  {product.imageUrl ? (
                                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100">
                                      <img
                                        src={product.imageUrl}
                                        alt={product.title}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).style.display = 'none';
                                          (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-300"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div>';
                                        }}
                                      />
                                    </div>
                                  ) : (
                                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                                      <ImageIcon className="w-5 h-5 text-gray-300" />
                                    </div>
                                  )}
                                </TableCell>
                                {/* Title */}
                                <TableCell>
                                  <div>
                                    <p className="font-medium text-[#0F1111] text-sm line-clamp-1">
                                      {isAr ? product.titleAr || product.title : product.title}
                                    </p>
                                    {product.brand && (
                                      <p className="text-xs text-gray-400">{product.brand}</p>
                                    )}
                                  </div>
                                </TableCell>
                                {/* Category */}
                                <TableCell>
                                  <Badge variant="secondary" className="text-xs">
                                    {getCategoryLabel(product.category)}
                                  </Badge>
                                </TableCell>
                                {/* Price */}
                                <TableCell>
                                  <div>
                                    <span className="font-semibold text-[#0F1111]">${product.price.toFixed(2)}</span>
                                    {product.originalPrice > product.price && (
                                      <p className="text-xs text-gray-400 line-through">${product.originalPrice.toFixed(2)}</p>
                                    )}
                                  </div>
                                </TableCell>
                                {/* Stock */}
                                <TableCell>
                                  <span className={`font-semibold ${product.stock < 5 ? 'text-red-600' : 'text-gray-700'}`}>
                                    {product.stock}
                                  </span>
                                </TableCell>
                                {/* Status */}
                                <TableCell>
                                  <Badge className={`${product.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} border-0 text-xs`}>
                                    {product.isActive ? labels.active : labels.inactive}
                                  </Badge>
                                </TableCell>
                                {/* Actions */}
                                <TableCell>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 cursor-pointer">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" />
                                        </svg>
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align={isRTL ? 'start' : 'end'}>
                                      <DropdownMenuItem onClick={() => navigateTo('product-detail', product.id)} className="cursor-pointer">
                                        <Eye className="w-4 h-4 me-2" />
                                        {isAr ? 'عرض على الموقع' : 'View on Site'}
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => handleOpenEditForm(product)} className="cursor-pointer">
                                        <Pencil className="w-4 h-4 me-2" />
                                        {isAr ? 'تعديل' : 'Edit'}
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        onClick={() => setDeleteTarget(product)}
                                        className="text-red-600 focus:text-red-600 cursor-pointer"
                                      >
                                        <Trash2 className="w-4 h-4 me-2" />
                                        {isAr ? 'حذف' : 'Delete'}
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </TableCell>
                              </TableRow>
                            ))}
                            {filteredProducts.length === 0 && (
                              <TableRow>
                                <TableCell colSpan={7} className="text-center py-12 text-gray-400">
                                  <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                  <p className="text-sm">{labels.noProducts}</p>
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                      {/* Count */}
                      <div className="p-3 border-t border-gray-100 bg-gray-50/50 text-sm text-gray-500">
                        {isAr
                          ? `عرض ${filteredProducts.length} من ${products.length} منتج`
                          : `Showing ${filteredProducts.length} of ${products.length} products`}
                      </div>
                    </>
                  )}
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* ============================================================ */}
      {/* Product Form Dialog */}
      {/* ============================================================ */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="p-6 pb-0 sticky top-0 bg-white z-10 border-b border-gray-100 rounded-t-lg">
            <DialogTitle className="text-lg font-bold">
              {editingProduct ? labels.editProduct : labels.newProduct}
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-500">
              {editingProduct
                ? (isAr ? 'تعديل بيانات المنتج' : 'Update product information')
                : (isAr ? 'أدخل بيانات المنتج الجديد' : 'Enter new product details')}
            </DialogDescription>
          </DialogHeader>

          <div className="p-6 space-y-4">
            {/* Title EN + AR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title-en">{labels.titleEn} <span className="text-red-500">*</span></Label>
                <Input
                  id="title-en"
                  value={formData.title}
                  onChange={(e) => updateForm('title', e.target.value)}
                  placeholder={isAr ? 'Product Title' : 'Product Title'}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title-ar">{labels.titleAr}</Label>
                <Input
                  id="title-ar"
                  value={formData.titleAr}
                  onChange={(e) => updateForm('titleAr', e.target.value)}
                  placeholder={isAr ? 'عنوان المنتج' : 'عنوان المنتج'}
                  dir="rtl"
                />
              </div>
            </div>

            {/* Description EN + AR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="desc-en">{labels.descEn}</Label>
                <Textarea
                  id="desc-en"
                  value={formData.description}
                  onChange={(e) => updateForm('description', e.target.value)}
                  placeholder="Product description..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc-ar">{labels.descAr}</Label>
                <Textarea
                  id="desc-ar"
                  value={formData.descriptionAr}
                  onChange={(e) => updateForm('descriptionAr', e.target.value)}
                  placeholder="وصف المنتج..."
                  rows={3}
                  dir="rtl"
                />
              </div>
            </div>

            {/* Brand + Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="brand">{labels.brand}</Label>
                <Input
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => updateForm('brand', e.target.value)}
                  placeholder={isAr ? 'Brand Name' : 'Brand Name'}
                />
              </div>
              <div className="space-y-2">
                <Label>{labels.categoryField}</Label>
                <Select value={formData.category} onValueChange={(v) => updateForm('category', v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {isAr ? cat.ar : cat.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Price + Original Price + Stock */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">{labels.priceField} <span className="text-red-500">*</span></Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => updateForm('price', e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="original-price">{labels.originalPrice}</Label>
                <Input
                  id="original-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.originalPrice}
                  onChange={(e) => updateForm('originalPrice', e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">{labels.stockField}</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => updateForm('stock', e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            {/* Image URL */}
            <div className="space-y-2">
              <Label htmlFor="image-url">{labels.imageUrl}</Label>
              <div className="flex gap-2">
                <Input
                  id="image-url"
                  value={formData.imageUrl}
                  onChange={(e) => updateForm('imageUrl', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="flex-1"
                />
                {formData.imageUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setImagePreview(!imagePreview)}
                    className="shrink-0 cursor-pointer"
                  >
                    {imagePreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                )}
              </div>
              {/* Image Preview */}
              <AnimatePresence>
                {imagePreview && formData.imageUrl && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="mt-2 rounded-lg overflow-hidden border border-gray-200 max-w-xs">
                      <img
                        src={formData.imageUrl}
                        alt="Preview"
                        className="w-full h-40 object-cover bg-gray-100"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Rating + Review Count */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rating" className="flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-yellow-500" />
                  {labels.rating}
                </Label>
                <Input
                  id="rating"
                  type="number"
                  min="1"
                  max="5"
                  step="0.1"
                  value={formData.rating}
                  onChange={(e) => updateForm('rating', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="review-count">{labels.reviewCount}</Label>
                <Input
                  id="review-count"
                  type="number"
                  min="0"
                  value={formData.reviewCount}
                  onChange={(e) => updateForm('reviewCount', e.target.value)}
                />
              </div>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => updateForm('isActive', checked)}
              />
              <Label className="cursor-pointer">{labels.isActive}</Label>
            </div>
          </div>

          <DialogFooter className="p-6 pt-0 sticky bottom-0 bg-white border-t border-gray-100">
            <Button
              variant="outline"
              onClick={() => setFormOpen(false)}
              disabled={formLoading}
              className="cursor-pointer"
            >
              {labels.cancel}
            </Button>
            <Button
              onClick={handleFormSubmit}
              disabled={formLoading}
              className="bg-[#067D62] hover:bg-[#057355] text-white cursor-pointer min-w-[100px]"
            >
              {formLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                labels.save
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============================================================ */}
      {/* Delete Confirmation Dialog */}
      {/* ============================================================ */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              {labels.deleteConfirm}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget && (
                <span className="block mb-2 font-medium text-[#0F1111]">
                  &ldquo;{isAr ? deleteTarget.titleAr || deleteTarget.title : deleteTarget.title}&rdquo;
                </span>
              )}
              {labels.deleteMsg}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteLoading} className="cursor-pointer">
              {labels.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteLoading}
              className="bg-red-600 hover:bg-red-700 text-white cursor-pointer"
            >
              {deleteLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                labels.delete
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
