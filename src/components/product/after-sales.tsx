'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  Award,
  Zap,
  Package,
  Headphones,
  ChevronDown,
  ArrowRight,
  Store,
} from 'lucide-react';
import { useT } from '@/lib/i18n';

// ============================================================
// Service Guarantee Items (translation keys)
// ============================================================
const serviceItems = [
  {
    icon: CheckCircle2,
    titleKey: 'after.returns',
    subtitleKey: 'after.returns.subtitle',
    color: '#15803d',
    bgClass: 'bg-green-600/10',
  },
  {
    icon: ShieldCheck,
    titleKey: 'after.authentic',
    subtitleKey: 'after.authentic.subtitle',
    color: '#2563eb',
    bgClass: 'bg-blue-600/10',
  },
  {
    icon: Award,
    titleKey: 'after.compensation',
    subtitleKey: 'after.compensation.subtitle',
    color: '#ea580c',
    bgClass: 'bg-orange-600/10',
  },
  {
    icon: Zap,
    titleKey: 'after.express',
    subtitleKey: 'after.express.subtitle',
    color: '#9333ea',
    bgClass: 'bg-purple-600/10',
  },
  {
    icon: Package,
    titleKey: 'after.insurance',
    subtitleKey: 'after.insurance.subtitle',
    color: '#0d9488',
    bgClass: 'bg-teal-600/10',
  },
  {
    icon: Headphones,
    titleKey: 'after.support',
    subtitleKey: 'after.support.subtitle',
    color: '#4f46e5',
    bgClass: 'bg-indigo-600/10',
  },
];

// ============================================================
// Return/Exchange Steps (translation keys)
// ============================================================
const returnSteps = [
  {
    step: 1,
    titleKey: 'after.return.step1.title',
    descriptionKey: 'after.return.step1.desc',
  },
  {
    step: 2,
    titleKey: 'after.return.step2.title',
    descriptionKey: 'after.return.step2.desc',
  },
  {
    step: 3,
    titleKey: 'after.return.step3.title',
    descriptionKey: 'after.return.step3.desc',
  },
  {
    step: 4,
    titleKey: 'after.return.step4.title',
    descriptionKey: 'after.return.step4.desc',
  },
];

// ============================================================
// AfterSales Component
// ============================================================
export default function AfterSales() {
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const { t } = useT();

  return (
    <div className="space-y-4">
      {/* ========== Service Guarantee Icon Bar ========== */}
      <div className="bg-[#F7F8F8] rounded-lg p-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1">
          {serviceItems.map((item) => (
            <div
              key={item.titleKey}
              className="flex items-center gap-2 p-3"
            >
              <div
                className={`w-8 h-8 rounded-full ${item.bgClass} flex items-center justify-center shrink-0`}
              >
                <item.icon
                  size={16}
                  style={{ color: item.color }}
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#0F1111] leading-tight">
                  {t(item.titleKey)}
                </p>
                <p className="text-xs text-[#565959] leading-tight mt-0.5 truncate">
                  {t(item.subtitleKey)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========== Return/Exchange Process ========== */}
      <div className="border border-[#DDD] rounded-lg overflow-hidden">
        <button
          onClick={() => setIsReturnOpen(!isReturnOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-[#F7F8F8] hover:bg-[#EBEBEB] transition-colors cursor-pointer"
          aria-expanded={isReturnOpen}
        >
          <span className="text-sm font-medium text-[#0F1111]">
            {t('after.return.process')}
          </span>
          <ChevronDown
            size={18}
            className={`text-[#565959] transition-transform duration-300 ${
              isReturnOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            isReturnOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="p-4 pt-5 pb-6">
            {/* Desktop horizontal layout */}
            <div className="hidden md:flex items-center justify-between">
              {returnSteps.map((step, index) => (
                <div key={step.step} className="flex items-center">
                  <div className="flex flex-col items-center text-center w-32">
                    <div className="w-9 h-9 rounded-full bg-[#007185] text-white flex items-center justify-center text-sm font-bold mb-2">
                      {step.step}
                    </div>
                    <p className="text-sm font-medium text-[#0F1111]">
                      {t(step.titleKey)}
                    </p>
                    <p className="text-xs text-[#565959] mt-0.5 leading-tight">
                      {t(step.descriptionKey)}
                    </p>
                  </div>
                  {index < returnSteps.length - 1 && (
                    <ArrowRight
                      size={16}
                      className="text-[#565959] mx-3 shrink-0"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Mobile vertical layout */}
            <div className="flex flex-col gap-4 md:hidden">
              {returnSteps.map((step, index) => (
                <div key={step.step} className="flex items-start gap-3">
                  <div className="flex flex-col items-center shrink-0">
                    <div className="w-8 h-8 rounded-full bg-[#007185] text-white flex items-center justify-center text-sm font-bold">
                      {step.step}
                    </div>
                    {index < returnSteps.length - 1 && (
                      <div className="w-0.5 h-6 bg-[#DDD] mt-1" />
                    )}
                  </div>
                  <div className="pb-2">
                    <p className="text-sm font-medium text-[#0F1111]">
                      {t(step.titleKey)}
                    </p>
                    <p className="text-xs text-[#565959] mt-0.5">
                      {t(step.descriptionKey)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ========== Brand Story Section ========== */}
      <div className="border border-[#DDD] rounded-lg p-4 bg-[#F7F8F8]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-[#007185]/10 flex items-center justify-center shrink-0">
            <Store size={24} className="text-[#007185]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#0F1111]">
              {t('after.about')}
            </h3>
            <p className="text-xs text-[#565959] mt-1 leading-relaxed">
              {t('after.about.desc')}
            </p>
            <a
              href="#"
              className="inline-flex items-center gap-1 text-xs text-[#007185] hover:text-[#C7511F] hover:underline mt-2 transition-colors"
            >
              {t('after.visit.store')}
              <ArrowRight size={12} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
