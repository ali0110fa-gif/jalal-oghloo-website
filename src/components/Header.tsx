import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandBadge } from './BrandMark';

interface HeaderProps {
  cartCount: number;
  isAdminView: boolean;
  onOpenCart: () => void;
  onToggleAdmin: (open: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  isAdminView,
  onOpenCart,
  onToggleAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavAnchor = () => {
    if (isAdminView) {
      onToggleAdmin(false);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 no-print print:hidden">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          onClick={handleNavAnchor}
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] rounded-md"
          aria-label="صفحه اصلی قند جلال اوغلو"
        >
          <BrandBadge size="sm" />
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700"
          aria-label="منوی اصلی"
        >
          <a
            href="#products"
            onClick={handleNavAnchor}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#EA580C] hover:underline underline-offset-8 decoration-2 transition-colors"
          >
            محصولات
          </a>
          <a
            href="#production"
            onClick={handleNavAnchor}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#EA580C] hover:underline underline-offset-8 decoration-2 transition-colors"
          >
            فرآیند تولید
          </a>
          <a
            href="#wholesale"
            onClick={handleNavAnchor}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#EA580C] hover:underline underline-offset-8 decoration-2 transition-colors"
          >
            سفارش عمده
          </a>
          <a
            href="#contact"
            onClick={handleNavAnchor}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#EA580C] hover:underline underline-offset-8 decoration-2 transition-colors"
          >
            نشانی و تماس
          </a>
          <button
            type="button"
            onClick={() => onToggleAdmin(!isAdminView)}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer underline-offset-8 decoration-2 ${
              isAdminView
                ? 'text-[#1D4ED8] font-bold underline'
                : 'text-slate-700 hover:text-[#1D4ED8] hover:underline'
            }`}
          >
            {isAdminView ? 'بازگشت به فروشگاه' : 'پنل مدیریت'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>سبد سفارش</span>
            {cartCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded bg-white text-[#1D4ED8] text-xs font-bold tabular-nums">
                {cartCount.toLocaleString('fa-IR')}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label={mobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-2 text-sm font-medium text-slate-800"
          aria-label="منوی موبایل"
        >
          <a
            href="#products"
            onClick={handleNavAnchor}
            className="py-2 px-2 rounded-md hover:bg-slate-50"
          >
            محصولات
          </a>
          <a
            href="#production"
            onClick={handleNavAnchor}
            className="py-2 px-2 rounded-md hover:bg-slate-50"
          >
            فرآیند تولید
          </a>
          <a
            href="#wholesale"
            onClick={handleNavAnchor}
            className="py-2 px-2 rounded-md hover:bg-slate-50"
          >
            سفارش عمده
          </a>
          <a
            href="#contact"
            onClick={handleNavAnchor}
            className="py-2 px-2 rounded-md hover:bg-slate-50"
          >
            نشانی و تماس
          </a>
          <button
            type="button"
            onClick={() => {
              onToggleAdmin(!isAdminView);
              setMobileMenuOpen(false);
            }}
            className="text-right py-2 px-2 rounded-md text-[#1D4ED8] font-semibold hover:bg-slate-50 cursor-pointer"
          >
            {isAdminView ? 'بازگشت به فروشگاه' : 'پنل مدیریت'}
          </button>
        </nav>
      )}
    </header>
  );
};
