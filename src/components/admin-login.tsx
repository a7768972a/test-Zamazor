'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  User,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  Shield,
  SkipForward,
} from 'lucide-react';
import { useProductStore } from '@/lib/product-store';
import { useT } from '@/lib/i18n';
import { toast } from 'sonner';

// ============================================================
// Admin Login Page — SoundMax Admin Panel
// ============================================================
export default function AdminLogin() {
  const { t, locale, isRTL } = useT();
  const navigateTo = useProductStore((s) => s.navigateTo);
  const isAr = locale === 'ar';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Labels (bilingual inline)
  const labels = {
    title: isAr ? 'تسجيل دخول لوحة التحكم' : 'Admin Login',
    subtitle: isAr ? 'مرحباً بك في لوحة تحكم ساوندماكس' : 'Welcome to SoundMax Admin Panel',
    username: isAr ? 'اسم المستخدم' : 'Username',
    password: isAr ? 'كلمة المرور' : 'Password',
    login: isAr ? 'تسجيل الدخول' : 'Sign In',
    loggingIn: isAr ? 'جاري تسجيل الدخول...' : 'Signing in...',
    backToStore: isAr ? 'العودة للمتجر' : 'Back to Store',
    errorTitle: isAr ? 'خطأ في تسجيل الدخول' : 'Login Error',
    hint: isAr ? 'بيانات تجريبية: admin / admin123' : 'Demo credentials: admin / admin123',
    admin: isAr ? 'المسؤول' : 'Admin',
    skipLogin: isAr ? 'تخطي تسجيل الدخول' : 'Skip Login',
    skipDesc: isAr ? 'الدخول كزائر' : 'Enter as guest',
  };

  // Auto-check if already logged in
  useEffect(() => {
    const adminData = localStorage.getItem('admin_data');
    if (adminData) {
      try {
        JSON.parse(adminData);
        navigateTo('admin');
      } catch {
        localStorage.removeItem('admin_data');
      }
    }
  }, [navigateTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError(isAr ? 'يرجى إدخال اسم المستخدم وكلمة المرور' : 'Please enter username and password');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || (isAr ? 'فشل تسجيل الدخول' : 'Login failed'));
        return;
      }

      if (data.success && data.admin) {
        localStorage.setItem('admin_data', JSON.stringify(data.admin));
        toast.success(isAr ? 'تم تسجيل الدخول بنجاح' : 'Login successful');
        navigateTo('admin');
      } else {
        setError(isAr ? 'فشل تسجيل الدخول' : 'Login failed');
      }
    } catch {
      setError(isAr ? 'حدث خطأ في الاتصال بالخادم' : 'Server connection error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F7F8F8] via-white to-[#f0f0f0] flex items-center justify-center p-4">
      <AnimatePresence mode="wait">
        <motion.div
          key="login-card"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          {/* Card */}
          <div className="bg-white rounded-2xl shadow-xl shadow-black/5 border border-gray-100 overflow-hidden">
            {/* Top gradient bar */}
            <div className="h-2 bg-gradient-to-r from-[#FF9900] via-[#E68A00] to-[#FF9900]" />

            {/* Content */}
            <div className="p-8">
              {/* Logo + Title */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center mb-8"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#131921] mb-4 shadow-lg shadow-[#131921]/20">
                  <Settings className="w-8 h-8 text-[#FF9900]" />
                </div>
                <h1 className="text-2xl font-bold text-[#0F1111]">{labels.title}</h1>
                <p className="text-sm text-gray-500 mt-1">{labels.subtitle}</p>
              </motion.div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Username Field */}
                <motion.div
                  initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {labels.username}
                  </label>
                  <div className="relative">
                    <User className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 ${isRTL ? 'right-3' : 'left-3'}`} />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => { setUsername(e.target.value); setError(''); }}
                      placeholder={labels.username}
                      className={`w-full h-11 rounded-lg border border-gray-200 bg-gray-50/50 ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} text-sm text-[#0F1111] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF9900]/30 focus:border-[#FF9900] transition-all`}
                      autoComplete="username"
                      autoFocus
                    />
                  </div>
                </motion.div>

                {/* Password Field */}
                <motion.div
                  initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {labels.password}
                  </label>
                  <div className="relative">
                    <Lock className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 ${isRTL ? 'right-3' : 'left-3'}`} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(''); }}
                      placeholder={labels.password}
                      className={`w-full h-11 rounded-lg border border-gray-200 bg-gray-50/50 ${isRTL ? 'pr-10 pl-10' : 'pl-10 pr-10'} text-sm text-[#0F1111] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF9900]/30 focus:border-[#FF9900] transition-all`}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer ${isRTL ? 'left-3' : 'right-3'}`}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </motion.div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                        <Shield className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Login Button */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 rounded-lg bg-[#FF9900] hover:bg-[#E68A00] active:bg-[#CC7A00] text-white font-semibold text-sm transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#FF9900]/20 hover:shadow-lg hover:shadow-[#FF9900]/30"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{labels.loggingIn}</span>
                      </>
                    ) : (
                      <span>{labels.login}</span>
                    )}
                  </button>
                </motion.div>

                {/* Skip Login Button */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.55 }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.setItem('admin_data', JSON.stringify({
                        id: 'guest',
                        username: 'guest',
                        name: isAr ? 'زائر' : 'Guest',
                      }));
                      toast.success(isAr ? 'تم الدخول كزائر' : 'Entered as guest');
                      navigateTo('admin');
                    }}
                    className="w-full h-11 rounded-lg border-2 border-dashed border-gray-300 hover:border-[#FF9900] text-gray-500 hover:text-[#FF9900] font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer bg-transparent hover:bg-[#FF9900]/5"
                  >
                    <SkipForward className="w-4 h-4" />
                    <span>{labels.skipLogin}</span>
                  </button>
                </motion.div>

                {/* Hint */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="text-center text-xs text-gray-400"
                >
                  {labels.hint}
                </motion.p>
              </form>
            </div>

            {/* Back to Store */}
            <div className="px-8 py-4 bg-gray-50/80 border-t border-gray-100">
              <button
                onClick={() => navigateTo('home')}
                className="flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-[#FF9900] transition-colors w-full cursor-pointer"
              >
                <ArrowLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                <span>{labels.backToStore}</span>
              </button>
            </div>
          </div>

          {/* Branding Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-center text-xs text-gray-400 mt-6"
          >
            {isAr ? '© 2024 متجر ساوندماكس' : '© 2024 SoundMax Store'} — {labels.admin}
          </motion.p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
