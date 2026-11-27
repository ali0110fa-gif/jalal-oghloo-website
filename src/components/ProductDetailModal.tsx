import React, { useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { ProductItem, ProductVariant } from '../data/products';
import { SafeImage } from './BrandMark';

interface ProductDetailModalProps {
  product: ProductItem | null;
  initialVariantId?: string;
  onClose: () => void;
  onAddToCart: (product: ProductItem, variant: ProductVariant, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialVariantId,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariantId ?? product?.variants[0]?.id ?? ''
  );
  const [qty, setQty] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const handleAdd = () => {
    onAddToCart(product, activeVariant, qty);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{product.cookingMethod}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="بستن جزئیات محصول"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <div className="md:col-span-5 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 min-h-[240px]">
            <SafeImage
              src={product.image}
              alt={product.name}
              contain={product.imageContain}
              className="w-full h-full max-h-[340px]"
            />
          </div>

          <div className="md:col-span-7 flex flex-col justify-between gap-5">
            <div>
              <h3
                id="product-modal-title"
                className="text-xl font-bold text-slate-900 leading-snug"
              >
                {product.name}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {product.fullDesc}
              </p>

              {/* Variant Selector */}
              <div className="mt-5">
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  انتخاب وزن و نوع بسته‌بندی:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`text-right px-3.5 py-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#EA580C] bg-[#EA580C]/8 text-[#1E3A8A] font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="truncate">{variant.label}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {variant.packagingType}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Specifications */}
              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5 pt-4 border-t border-slate-200/80 text-xs">
                {product.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-slate-500">{spec.label}</dt>
                    <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Purchase Module */}
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 inline-flex items-center justify-center text-slate-700 hover:text-[#EA580C] cursor-pointer"
                  aria-label="کاهش تعداد"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-slate-900 tabular-nums">
                  {qty.toLocaleString('fa-IR')}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-10 h-10 inline-flex items-center justify-center text-slate-700 hover:text-[#EA580C] cursor-pointer"
                  aria-label="افزایش تعداد"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>به سبد سفارش اضافه شد</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      افزودن ({(activeVariant.weightKg * qty).toLocaleString('fa-IR')} کیلوگرم)
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
