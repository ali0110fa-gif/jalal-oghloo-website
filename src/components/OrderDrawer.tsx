import React, { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Phone, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  FactorySettings,
  IRAN_PROVINCES,
  OrderRecord,
  ProductItem,
  ProductVariant,
} from '../data/products';
import { SafeImage } from './BrandMark';

export interface CartEntry {
  product: ProductItem;
  variant: ProductVariant;
  quantity: number;
}

interface OrderDrawerProps {
  isOpen: boolean;
  items: CartEntry[];
  factoryInfo: FactorySettings;
  onClose: () => void;
  onUpdateQty: (variantId: string, delta: number) => void;
  onRemoveItem: (variantId: string) => void;
  onSubmitOrder: (order: OrderRecord) => void;
}

function normalizeDigits(input: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return input
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)));
}

export const OrderDrawer: React.FC<OrderDrawerProps> = ({
  isOpen,
  items,
  factoryInfo,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onSubmitOrder,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('آذربایجان غربی');
  const [city, setCity] = useState('ارومیه');
  const [street, setStreet] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [orderType, setOrderType] = useState<'retail' | 'wholesale'>('wholesale');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);

  // If user adds new items to cart after submitting an order, show the active cart instead of stale receipt
  useEffect(() => {
    if (items.length > 0 && submittedOrder) {
      setSubmittedOrder(null);
    }
  }, [items.length, submittedOrder]);

  if (!isOpen) return null;

  const totalWeightKg = items.reduce(
    (sum, item) => sum + item.variant.weightKg * item.quantity,
    0
  );
  const roundedTotalWeight = Math.round(totalWeightKg * 10) / 10;
  const totalPackages = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('ابتدا حداقل یک محصول به سبد سفارش اضافه کنید.');
      return;
    }

    if (customerName.trim().length < 2) {
      setErrorMsg('لطفاً نام و نام خانوادگی یا نام فروشگاه را وارد کنید.');
      return;
    }

    const cleanPhone = normalizeDigits(phone).replace(/[\s\-()]/g, '');
    if (!/^0\d{9,10}$/.test(cleanPhone) && !/^9\d{9}$/.test(cleanPhone)) {
      setErrorMsg('لطفاً شماره تماس معتبر (همراه یا ثابت با پیش‌شماره) وارد کنید.');
      return;
    }

    if (city.trim().length < 2) {
      setErrorMsg('لطفاً نام شهر را وارد کنید.');
      return;
    }

    if (street.trim().length < 5) {
      setErrorMsg('لطفاً آدرس خیابان و پلاک را به صورت کامل وارد کنید.');
      return;
    }

    const cleanPostal = normalizeDigits(postalCode).replace(/[\s-]/g, '');
    if (cleanPostal.length > 0 && !/^\d{10}$/.test(cleanPostal)) {
      setErrorMsg('کد پستی باید دقیقاً ۱۰ رقم باشد.');
      return;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const dateStr = now.toLocaleDateString('fa-IR');

    const record: OrderRecord = {
      id: `ord-${Date.now()}`,
      trackingCode: `JO-${Math.floor(100000 + Math.random() * 900000)}`,
      source: 'cart',
      orderType,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: {
        province,
        city: city.trim(),
        street: street.trim(),
        postalCode: cleanPostal || 'ثبت نشده',
      },
      items: items.map((entry) => ({
        productId: entry.product.id,
        productName: entry.product.name,
        variantId: entry.variant.id,
        variantLabel: entry.variant.label,
        weightKg: entry.variant.weightKg,
        quantity: entry.quantity,
      })),
      totalWeightKg: roundedTotalWeight,
      notes: notes.trim() || undefined,
      status: 'pending',
      createdAt: `${dateStr} - ${timeStr}`,
      createdAtIso: now.toISOString(),
    };

    onSubmitOrder(record);
    setSubmittedOrder(record);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full flex flex-col border-r border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
            <h2 id="order-drawer-title" className="text-base font-bold text-slate-900">
              سبد سفارش و ثبت پیش‌فاکتور
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="بستن سبد سفارش"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {submittedOrder ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
              <div className="text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">
                  سفارش شما با موفقیت ثبت شد
                </h3>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {submittedOrder.customerName} گرامی، درخواست شما برای{' '}
                  <strong className="tabular-nums">
                    {submittedOrder.totalWeightKg.toLocaleString('fa-IR')} کیلوگرم
                  </strong>{' '}
                  در سیستم کارخانه ثبت گردید. کارشناسان فروش جهت اعلام نرخ روز و هماهنگی ارسال با{' '}
                  <span className="font-semibold tabular-nums" dir="ltr">
                    {submittedOrder.phone}
                  </span>{' '}
                  تماس می‌گیرند.
                </p>
              </div>

              <div className="mt-4 rounded-lg bg-white border border-emerald-200 p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">کد پیگیری سفارش:</span>
                  <span className="font-bold text-[#1E3A8A] tabular-nums" dir="ltr">
                    {submittedOrder.trackingCode}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100 text-slate-700 leading-relaxed">
                  <span className="text-slate-500 block mb-0.5">آدرس تحویل:</span>
                  <span>
                    استان {submittedOrder.address.province}، شهر {submittedOrder.address.city}،{' '}
                    {submittedOrder.address.street}
                    {submittedOrder.address.postalCode !== 'ثبت نشده'
                      ? ` · کد پستی: ${submittedOrder.address.postalCode}`
                      : ''}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <a
                  href={`tel:${factoryInfo.salesPhoneTel}`}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3A8A] transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>تماس مستقیم با واحد فروش ({factoryInfo.salesPhoneDisplay})</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedOrder(null);
                    onClose();
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  بازگشت به صفحه محصولات
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                سبد سفارش شما در حال حاضر خالی است
              </p>
              <p className="mt-1.5 text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                بسته‌بندی‌های ۷۰۰ گرمی، ۳ و ۵ کیلوگرمی، قند تک‌نفره، کله‌قند یا قند کلوخه پخت در
                خلاء را برای استعلام نرخ کارخانه و ارسال انتخاب کنید.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-lg bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C2410C] cursor-pointer"
              >
                مشاهده محصولات کارخانه
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((entry) => (
                <div
                  key={entry.variant.id}
                  className="flex gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50"
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-white">
                    <SafeImage
                      src={entry.product.image}
                      alt={entry.product.name}
                      contain={entry.product.imageContain}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs font-bold text-slate-900 truncate">
                      {entry.product.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {entry.variant.label}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center border border-slate-200 rounded-md bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(entry.variant.id, -1)}
                          className="w-7 h-7 inline-flex items-center justify-center text-slate-600 hover:text-[#EA580C] cursor-pointer"
                          aria-label="کاهش تعداد"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {entry.quantity.toLocaleString('fa-IR')}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(entry.variant.id, 1)}
                          className="w-7 h-7 inline-flex items-center justify-center text-slate-600 hover:text-[#EA580C] cursor-pointer"
                          aria-label="افزایش تعداد"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#1E3A8A] tabular-nums">
                          {(
                            Math.round(entry.variant.weightKg * entry.quantity * 10) / 10
                          ).toLocaleString('fa-IR')}{' '}
                          ک‌گ
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(entry.variant.id)}
                          className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                          aria-label="حذف از سبد"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Summary Strip */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between text-slate-600">
                  <span>تعداد اقلام / بسته‌ها:</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {totalPackages.toLocaleString('fa-IR')} بسته
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="font-semibold text-slate-800">مجموع وزن سفارش:</span>
                  <span className="text-sm font-bold text-[#EA580C] tabular-nums">
                    {roundedTotalWeight.toLocaleString('fa-IR')} کیلوگرم
                  </span>
                </div>
              </div>

              {/* Order Contact & Full Address Form */}
              <form
                onSubmit={handleSubmitOrder}
                className="pt-3 border-t border-slate-200 space-y-3.5"
              >
                <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100">
                  <button
                    type="button"
                    onClick={() => setOrderType('wholesale')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      orderType === 'wholesale'
                        ? 'bg-white text-[#1E3A8A] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    سفارش عمده / پخش
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType('retail')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      orderType === 'retail'
                        ? 'bg-white text-[#1E3A8A] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    سفارش خرده / خانگی
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="drawer-name"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      نام و نام خانوادگی / فروشگاه
                    </label>
                    <input
                      id="drawer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="مثلاً: فروشگاه آذربایجان"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="drawer-phone"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      شماره تماس
                    </label>
                    <input
                      id="drawer-phone"
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0914xxxxxxx"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 text-left tabular-nums focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Detailed Address Block (Province, City, Street, Postal Code) */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                  <div className="text-xs font-bold text-[#1E3A8A]">
                    آدرس تحویل سفارش
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="drawer-province"
                        className="block text-[11px] font-medium text-slate-700 mb-1"
                      >
                        استان
                      </label>
                      <select
                        id="drawer-province"
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                      >
                        {IRAN_PROVINCES.map((prov) => (
                          <option key={prov} value={prov}>
                            {prov}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="drawer-city"
                        className="block text-[11px] font-medium text-slate-700 mb-1"
                      >
                        شهر
                      </label>
                      <input
                        id="drawer-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="مثلاً: ارومیه"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="drawer-street"
                      className="block text-[11px] font-medium text-slate-700 mb-1"
                    >
                      خیابان، کوچه، پلاک و نشانی دقیق
                    </label>
                    <input
                      id="drawer-street"
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="خیابان، کوچه، پلاک / نام انبار یا فروشگاه"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="drawer-postal"
                      className="block text-[11px] font-medium text-slate-700 mb-1"
                    >
                      کد پستی (۱۰ رقمی)
                    </label>
                    <input
                      id="drawer-postal"
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      maxLength={10}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="5715934811"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 text-left tabular-nums focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="drawer-notes"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    توضیحات سفارش (اختیاری)
                  </label>
                  <input
                    id="drawer-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="ساعت مناسب تماس یا نحوه ارسال..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-red-600" role="alert">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
                >
                  ثبت نهایی سفارش و استعلام نرخ کارخانه
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
