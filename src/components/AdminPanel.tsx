import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  MapPin,
  Package,
  Phone,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CATEGORY_TABS,
  FactorySettings,
  MEDIA_ASSETS,
  MEDIA_LIBRARY_OPTIONS,
  OrderRecord,
  OrderStatus,
  ProductCategory,
  ProductItem,
  ProductVariant,
} from '../data/products';
import { BrandBadge, SafeImage } from './BrandMark';

interface AdminPanelProps {
  products: ProductItem[];
  orders: OrderRecord[];
  factoryInfo: FactorySettings;
  onExitAdmin: () => void;
  onAddProduct: (product: ProductItem) => void;
  onToggleProductStock: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onResetProducts: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onUpdateFactoryInfo: (next: FactorySettings) => void;
}

type AdminTab = 'orders' | 'products' | 'settings';
type TimeRangeFilter = 'all' | 'today' | 'weekly' | 'monthly';

const TIME_RANGE_LABELS: Record<TimeRangeFilter, string> = {
  all: 'همه زمان‌ها',
  today: 'امروز (۲۴ ساعت اخیر)',
  weekly: 'هفتگی (۷ روز اخیر)',
  monthly: 'ماهانه (۳۰ روز اخیر)',
};

const STATUS_META: Record<OrderStatus, { label: string; style: string }> = {
  pending: {
    label: 'در انتظار بررسی',
    style: 'text-amber-800 bg-amber-50 border-amber-200',
  },
  contacted: {
    label: 'تماس گرفته شد / پیش‌فاکتور',
    style: 'text-blue-800 bg-blue-50 border-blue-200',
  },
  confirmed: {
    label: 'تایید و در حال بارگیری',
    style: 'text-indigo-800 bg-indigo-50 border-indigo-200',
  },
  shipped: {
    label: 'ارسال شده',
    style: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  },
  cancelled: {
    label: 'لغو شده',
    style: 'text-slate-600 bg-slate-100 border-slate-200',
  },
};

function getOrderTimestampMs(order: OrderRecord): number {
  if (order.createdAtIso) {
    const parsed = Date.parse(order.createdAtIso);
    if (!Number.isNaN(parsed)) return parsed;
  }
  const match = /^(?:ord|inq)-(\d{13})$/.exec(order.id);
  if (match) {
    return Number(match[1]);
  }
  return Date.now();
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  orders,
  factoryInfo,
  onExitAdmin,
  onAddProduct,
  onToggleProductStock,
  onDeleteProduct,
  onResetProducts,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateFactoryInfo,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');

  // Orders filter state
  const [timeRange, setTimeRange] = useState<TimeRangeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [orderTypeFilter, setOrderTypeFilter] = useState<'all' | 'wholesale' | 'retail'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'cart' | 'wholesale_form'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportSuccessMsg, setExportSuccessMsg] = useState('');
  const [printPreviewData, setPrintPreviewData] = useState<{
    title: string;
    records: OrderRecord[];
  } | null>(null);

  // Add Product form state
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] =
    useState<Exclude<ProductCategory, 'all'>>('shekasteh');
  const [prodCooking, setProdCooking] = useState('پختی استاندارد');
  const [prodShortDesc, setProdShortDesc] = useState('');
  const [prodFullDesc, setProdFullDesc] = useState('');
  const [prodImage, setProdImage] = useState<string>(MEDIA_ASSETS.realBagPhoto);
  const [prodContain, setProdContain] = useState<boolean>(true);
  const [variantsDraft, setVariantsDraft] = useState<
    { label: string; weightKg: string; packagingType: string }[]
  >([
    { label: 'بسته ۵ کیلوگرمی', weightKg: '5', packagingType: 'نایلون چاپ‌دار کارخانه' },
  ]);
  const [prodError, setProdError] = useState('');
  const [prodSuccess, setProdSuccess] = useState(false);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<FactorySettings>(factoryInfo);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const totalOrdersWeight = orders.reduce((sum, o) => sum + o.totalWeightKg, 0);
  const cartOrdersCount = orders.filter((o) => o.source === 'cart').length;

  const nowMs = Date.now();

  const filteredOrders = orders.filter((order) => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    if (orderTypeFilter !== 'all' && order.orderType !== orderTypeFilter) return false;
    if (sourceFilter !== 'all' && order.source !== sourceFilter) return false;

    if (timeRange !== 'all') {
      const orderTs = getOrderTimestampMs(order);
      const ageMs = nowMs - orderTs;
      const dayMs = 24 * 60 * 60 * 1000;
      if (timeRange === 'today' && ageMs > dayMs) return false;
      if (timeRange === 'weekly' && ageMs > 7 * dayMs) return false;
      if (timeRange === 'monthly' && ageMs > 30 * dayMs) return false;
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      order.trackingCode.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      (order.companyName ?? '').toLowerCase().includes(q) ||
      order.phone.includes(q) ||
      order.address.city.toLowerCase().includes(q) ||
      order.address.province.toLowerCase().includes(q)
    );
  });

  const filteredWeightSum =
    Math.round(filteredOrders.reduce((sum, o) => sum + o.totalWeightKg, 0) * 10) / 10;

  const buildReportTitle = (): string => {
    const parts: string[] = [];
    if (timeRange === 'today') parts.push('امروز');
    else if (timeRange === 'weekly') parts.push('هفتگی');
    else if (timeRange === 'monthly') parts.push('ماهانه');
    else parts.push('کلی');

    if (statusFilter !== 'all') {
      parts.push(STATUS_META[statusFilter].label);
    }
    if (orderTypeFilter === 'wholesale') parts.push('عمده');
    if (orderTypeFilter === 'retail') parts.push('خرده');
    return `گزارش فاکتورهای ${parts.join(' — ')}`;
  };

  const handleExportCsv = (records: OrderRecord[], filenameSlug: string) => {
    if (records.length === 0) return;

    const headers = [
      'کد پیگیری',
      'تاریخ ثبت',
      'منبع ثبت',
      'نوع سفارش',
      'وضعیت',
      'نام مشتری / مجموعه',
      'نام شرکت / فروشگاه',
      'شماره تماس',
      'استان',
      'شهر',
      'خیابان و نشانی دقیق',
      'کد پستی',
      'اقلام سفارش',
      'مجموع وزن (کیلوگرم)',
      'توضیحات',
    ];

    const rows = records.map((order) => {
      const itemsText = order.items
        .map(
          (i) =>
            `${i.productName} (${i.variantLabel}) × ${i.quantity} عدد [${
              Math.round(i.weightKg * i.quantity * 10) / 10
            } ک‌گ]`
        )
        .join(' | ');

      return [
        order.trackingCode,
        order.createdAt,
        order.source === 'cart' ? 'سبد سفارش' : 'استعلام عمده',
        order.orderType === 'wholesale' ? 'عمده / پخش' : 'خرده / خانگی',
        STATUS_META[order.status].label,
        order.customerName,
        order.companyName ?? '-',
        order.phone,
        order.address.province,
        order.address.city,
        order.address.street,
        order.address.postalCode,
        itemsText,
        order.totalWeightKg,
        order.notes ?? '-',
      ];
    });

    const totalKg =
      Math.round(records.reduce((sum, o) => sum + o.totalWeightKg, 0) * 10) / 10;
    rows.push([
      'جمع کل',
      `${records.length} فاکتور`,
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      'مجموع وزن فاکتورهای خروجی',
      totalKg,
      '',
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
        .join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filenameSlug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportSuccessMsg(
      `فایل اکسل/CSV شامل ${records.length.toLocaleString('fa-IR')} فاکتور دانلود شد.`
    );
    setTimeout(() => setExportSuccessMsg(''), 3000);
  };

  const handleOpenFilteredPrint = () => {
    if (filteredOrders.length === 0) return;
    setPrintPreviewData({
      title: buildReportTitle(),
      records: filteredOrders,
    });
  };

  const handleOpenSingleInvoicePrint = (order: OrderRecord) => {
    setPrintPreviewData({
      title: `پیش‌فاکتور / صورت‌حساب رسمی — ${order.trackingCode}`,
      records: [order],
    });
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProdImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddVariantRow = () => {
    setVariantsDraft((prev) => [
      ...prev,
      { label: '', weightKg: '10', packagingType: 'کارتن تجاری' },
    ]);
  };

  const handleRemoveVariantRow = (idx: number) => {
    setVariantsDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setProdError('');

    if (prodName.trim().length < 3) {
      setProdError('لطفاً نام محصول را وارد کنید (حداقل ۳ کاراکتر).');
      return;
    }

    if (prodShortDesc.trim().length < 8) {
      setProdError('لطفاً توضیح کوتاه محصول را وارد کنید.');
      return;
    }

    const parsedVariants: ProductVariant[] = variantsDraft
      .map((v, idx) => ({
        id: `var-${Date.now()}-${idx}`,
        label: v.label.trim() || `بسته ${v.weightKg} کیلوگرمی`,
        weightKg: Math.max(0.1, parseFloat(v.weightKg) || 1),
        packagingType: v.packagingType.trim() || 'بسته‌بندی کارخانه',
        minQty: 1,
      }))
      .filter((v) => v.weightKg > 0);

    if (parsedVariants.length === 0) {
      setProdError('حداقل یک نوع بسته‌بندی و وزن معتبر اضافه کنید.');
      return;
    }

    const categoryMeta = CATEGORY_TABS.find((t) => t.id === prodCategory);

    const newProduct: ProductItem = {
      id: `prod-${Date.now()}`,
      category: prodCategory,
      categoryLabel: categoryMeta?.label ?? 'محصولات کارخانه',
      name: prodName.trim(),
      shortDesc: prodShortDesc.trim(),
      fullDesc: prodFullDesc.trim() || prodShortDesc.trim(),
      image: prodImage,
      imageContain: prodContain,
      cookingMethod: prodCooking.trim() || 'تولید استاندارد کارخانه',
      highlightNote: `${parsedVariants[0].label} · ${factoryInfo.brandName}`,
      inStock: true,
      variants: parsedVariants,
      specs: [
        { label: 'وزن پایه', value: `${parsedVariants[0].weightKg} کیلوگرم` },
        { label: 'روش تولید', value: prodCooking.trim() || 'استاندارد' },
        { label: 'پروانه غذا و دارو', value: factoryInfo.fdaLicense },
        { label: 'عرضه', value: 'مستقیم از کارخانه ارومیه' },
      ],
    };

    onAddProduct(newProduct);
    setProdName('');
    setProdShortDesc('');
    setProdFullDesc('');
    setVariantsDraft([
      { label: 'بسته ۵ کیلوگرمی', weightKg: '5', packagingType: 'نایلون چاپ‌دار کارخانه' },
    ]);
    setProdSuccess(true);
    setTimeout(() => setProdSuccess(false), 2500);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateFactoryInfo(settingsDraft);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const exportSlug = `jalal-oghlu-invoices-${timeRange}-${statusFilter}`;

  return (
    <div className="bg-[#FAF9F7] min-h-[calc(100vh-64px)] py-8">
      <div
        className={`mx-auto max-w-[1200px] px-4 sm:px-6 space-y-6 ${
          printPreviewData ? 'print:hidden' : ''
        }`}
      >
        {/* Admin Top Header Bar */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <BrandBadge size="sm" />
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                پنل مدیریت کارخانه قند جلال اوغلو
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                بررسی سفارش‌ها، خروجی فاکتورهای هفتگی و ماهانه، مدیریت محصولات و تنظیمات کارخانه
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:border-[#EA580C] hover:text-[#EA580C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به فروشگاه</span>
          </button>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-[#EA580C] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>سفارش‌ها و فاکتورها</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] tabular-nums ${
                activeTab === 'orders'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {orders.length.toLocaleString('fa-IR')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'products'
                ? 'bg-[#EA580C] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>مدیریت و افزودن محصولات</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] tabular-nums ${
                activeTab === 'products'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {products.length.toLocaleString('fa-IR')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-[#EA580C] text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>اطلاعات کارخانه و تنظیمات</span>
          </button>
        </div>

        {/* TAB 1: ORDERS & INVOICE EXPORTS */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            {/* 4 KPI Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl bg-white border border-slate-200 p-4">
                <div className="text-xs text-slate-500">کل درخواست‌های ثبت‌شده</div>
                <div className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">
                  {orders.length.toLocaleString('fa-IR')}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-4">
                <div className="text-xs text-slate-500">در انتظار بررسی فروش</div>
                <div className="mt-1.5 text-2xl font-extrabold text-[#EA580C] tabular-nums">
                  {pendingCount.toLocaleString('fa-IR')}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-4">
                <div className="text-xs text-slate-500">سفارش‌های سبد خرید</div>
                <div className="mt-1.5 text-2xl font-extrabold text-[#1D4ED8] tabular-nums">
                  {cartOrdersCount.toLocaleString('fa-IR')}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-4">
                <div className="text-xs text-slate-500">مجموع وزن ثبت‌شده</div>
                <div className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">
                  {(Math.round(totalOrdersWeight * 10) / 10).toLocaleString('fa-IR')}{' '}
                  <span className="text-xs font-medium text-slate-500">ک‌گ</span>
                </div>
              </div>
            </div>

            {/* Advanced Filter & Invoice Export Panel */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#EA580C]" />
                    <span>فیلتر بازه زمانی و خروجی فاکتورها</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    نمایش{' '}
                    <strong className="text-slate-900">
                      {filteredOrders.length.toLocaleString('fa-IR')} فاکتور
                    </strong>{' '}
                    · مجموع وزن انتخاب‌شده:{' '}
                    <strong className="text-[#EA580C]">
                      {filteredWeightSum.toLocaleString('fa-IR')} کیلوگرم
                    </strong>
                  </p>
                </div>

                {/* Export Actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={filteredOrders.length === 0}
                    onClick={() => handleExportCsv(filteredOrders, exportSlug)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3A8A] disabled:bg-slate-200 disabled:text-slate-500 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>خروجی اکسل / CSV ({filteredOrders.length.toLocaleString('fa-IR')})</span>
                  </button>

                  <button
                    type="button"
                    disabled={filteredOrders.length === 0}
                    onClick={handleOpenFilteredPrint}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#C2410C] disabled:bg-slate-200 disabled:text-slate-500 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Printer className="w-4 h-4" />
                    <span>چاپ / ذخیره PDF فاکتورها</span>
                  </button>
                </div>
              </div>

              {exportSuccessMsg && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-700 flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{exportSuccessMsg}</span>
                </div>
              )}

              {/* Row 1: Time Range Segmented Filter + Order Type + Source + Search */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                <div className="lg:col-span-5 flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {(Object.keys(TIME_RANGE_LABELS) as TimeRangeFilter[]).map((range) => {
                    const active = timeRange === range;
                    return (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setTimeRange(range)}
                        className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#1E3A8A] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {range === 'all'
                          ? 'همه زمان‌ها'
                          : range === 'today'
                            ? 'امروز'
                            : range === 'weekly'
                              ? 'هفتگی'
                              : 'ماهانه'}
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-2">
                  <select
                    value={orderTypeFilter}
                    onChange={(e) =>
                      setOrderTypeFilter(e.target.value as 'all' | 'wholesale' | 'retail')
                    }
                    aria-label="فیلتر نوع خرید"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#1D4ED8] focus:outline-none"
                  >
                    <option value="all">نوع خرید: همه</option>
                    <option value="wholesale">عمده / پخش</option>
                    <option value="retail">خرده / خانگی</option>
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    value={sourceFilter}
                    onChange={(e) =>
                      setSourceFilter(e.target.value as 'all' | 'cart' | 'wholesale_form')
                    }
                    aria-label="فیلتر منبع ثبت"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#1D4ED8] focus:outline-none"
                  >
                    <option value="all">منبع: همه</option>
                    <option value="cart">سبد سفارش</option>
                    <option value="wholesale_form">فرم استعلام عمده</option>
                  </select>
                </div>

                <div className="lg:col-span-3 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="جستجو با کد، نام، تلفن یا شهر..."
                    className="w-full rounded-lg border border-slate-300 pr-9 pl-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 2: Status Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    statusFilter === 'all'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  همه وضعیت‌ها ({orders.length.toLocaleString('fa-IR')})
                </button>
                {(Object.keys(STATUS_META) as OrderStatus[]).map((st) => {
                  const countForStatus = orders.filter((o) => o.status === st).length;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors tabular-nums ${
                        statusFilter === st
                          ? 'bg-[#EA580C] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {STATUS_META[st].label} ({countForStatus.toLocaleString('fa-IR')})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
                فاکتوری با این فیلترها یافت نشد.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className="font-bold text-[#1E3A8A] tabular-nums"
                          dir="ltr"
                        >
                          {order.trackingCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-800">
                          {order.source === 'cart' ? 'سبد سفارش' : 'استعلام عمده'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-600">
                          {order.orderType === 'wholesale' ? 'عمده / پخش' : 'خرده / خانگی'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500 tabular-nums">{order.createdAt}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenSingleInvoicePrint(order)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-[#1D4ED8] hover:text-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>فاکتور تکی</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleExportCsv([order], `jalal-oghlu-${order.trackingCode}`)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-[#EA580C] hover:text-[#EA580C] px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                          title="دانلود اکسل این فاکتور"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>CSV</span>
                        </button>

                        <select
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          aria-label={`تغییر وضعیت سفارش ${order.trackingCode}`}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer focus:outline-none ${STATUS_META[order.status].style}`}
                        >
                          {(Object.keys(STATUS_META) as OrderStatus[]).map((st) => (
                            <option key={st} value={st}>
                              {STATUS_META[st].label}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => onDeleteOrder(order.id)}
                          className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 cursor-pointer"
                          aria-label="حذف درخواست"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
                      <div className="lg:col-span-5 space-y-2">
                        <div>
                          <span className="text-slate-500">مشتری / مجموعه: </span>
                          <span className="font-bold text-slate-900">
                            {order.customerName}
                            {order.companyName ? ` (${order.companyName})` : ''}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-[#1D4ED8]" />
                          <a
                            href={`tel:${order.phone}`}
                            className="font-semibold text-[#1D4ED8] hover:underline tabular-nums"
                            dir="ltr"
                          >
                            {order.phone}
                          </a>
                        </div>
                        <div className="flex items-start gap-1.5 text-slate-700 leading-relaxed pt-1">
                          <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" />
                          <span>
                            استان {order.address.province}، شهر {order.address.city}،{' '}
                            {order.address.street}
                            {order.address.postalCode &&
                            order.address.postalCode !== 'ثبت نشده'
                              ? ` · کد پستی: ${order.address.postalCode}`
                              : ''}
                          </span>
                        </div>
                        {order.notes && (
                          <div className="text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                            توضیحات: {order.notes}
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-7 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
                        <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-200/80">
                          <span className="font-bold text-slate-800">اقلام درخواستی</span>
                          <span className="font-bold text-[#EA580C] tabular-nums">
                            مجموع وزن: {order.totalWeightKg.toLocaleString('fa-IR')} کیلوگرم
                          </span>
                        </div>
                        <ul className="space-y-1.5">
                          {order.items.map((item, idx) => (
                            <li
                              key={`${item.variantId}-${idx}`}
                              className="flex items-center justify-between gap-3 text-slate-700"
                            >
                              <span className="truncate">
                                {item.productName}{' '}
                                <span className="text-slate-500">({item.variantLabel})</span>
                              </span>
                              <span className="font-semibold shrink-0 tabular-nums">
                                {item.quantity.toLocaleString('fa-IR')} عدد (
                                {(
                                  Math.round(item.weightKg * item.quantity * 10) / 10
                                ).toLocaleString('fa-IR')}{' '}
                                ک‌گ)
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRODUCT MANAGEMENT & ADD PRODUCT */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Add New Product Form */}
            <form
              onSubmit={handleCreateProduct}
              className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4"
            >
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  افزودن محصول جدید به فروشگاه
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  محصول جدید بلافاصله در کاتالوگ فروشگاه و سبد سفارش نمایش داده می‌شود.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  نام محصول
                </label>
                <input
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="مثلاً: قند حبه طعم‌دار هل ۵۰۰ گرمی"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    دسته‌بندی
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) =>
                      setProdCategory(e.target.value as Exclude<ProductCategory, 'all'>)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {CATEGORY_TABS.filter((c) => c.id !== 'all').map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    روش تولید / پخت
                  </label>
                  <input
                    type="text"
                    value={prodCooking}
                    onChange={(e) => setProdCooking(e.target.value)}
                    placeholder="پخت در خلاء / پختی"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  توضیح کوتاه (نمایش روی کارت)
                </label>
                <input
                  type="text"
                  value={prodShortDesc}
                  onChange={(e) => setProdShortDesc(e.target.value)}
                  placeholder="توضیح مختصر درباره کیفیت، بسته‌بندی و کاربرد..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  توضیحات کامل (صفحه مشخصات)
                </label>
                <textarea
                  rows={2}
                  value={prodFullDesc}
                  onChange={(e) => setProdFullDesc(e.target.value)}
                  placeholder="جزئیات فنی و شرایط عرضه..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              {/* Variants Builder */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    اوزان و بسته‌بندی‌ها
                  </span>
                  <button
                    type="button"
                    onClick={handleAddVariantRow}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:text-[#EA580C] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>افزودن وزن جدید</span>
                  </button>
                </div>

                {variantsDraft.map((variant, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                    <input
                      type="text"
                      value={variant.label}
                      onChange={(e) =>
                        setVariantsDraft((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, label: e.target.value } : item
                          )
                        )
                      }
                      placeholder="عنوان بسته"
                      className="col-span-5 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[11px]"
                    />
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={variant.weightKg}
                      onChange={(e) =>
                        setVariantsDraft((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, weightKg: e.target.value } : item
                          )
                        )
                      }
                      placeholder="وزن ک‌گ"
                      className="col-span-3 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[11px] tabular-nums"
                    />
                    <input
                      type="text"
                      value={variant.packagingType}
                      onChange={(e) =>
                        setVariantsDraft((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, packagingType: e.target.value } : item
                          )
                        )
                      }
                      placeholder="نوع بسته"
                      className="col-span-3 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[11px]"
                    />
                    {variantsDraft.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVariantRow(idx)}
                        className="col-span-1 text-slate-400 hover:text-red-600 flex justify-center cursor-pointer"
                        aria-label="حذف وزن"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Image Picker & Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  تصویر محصول (انتخاب از گالری یا آپلود عکس)
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-lg border border-slate-200 overflow-hidden shrink-0 bg-slate-50">
                    <SafeImage
                      src={prodImage}
                      alt="پیش‌نمایش محصول"
                      contain={prodContain}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <select
                      value={
                        MEDIA_LIBRARY_OPTIONS.some((m) => m.path === prodImage)
                          ? prodImage
                          : ''
                      }
                      onChange={(e) => {
                        if (e.target.value) setProdImage(e.target.value);
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      <option value="">انتخاب از تصاویر آماده کارخانه...</option>
                      {MEDIA_LIBRARY_OPTIONS.map((opt) => (
                        <option key={opt.path} value={opt.path}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#EA580C]" />
                      <span>آپلود تصویر از سیستم</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadImage}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={prodContain}
                    onChange={(e) => setProdContain(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>نمایش کامل بسته‌بندی بدون برش (پس‌زمینه سفید)</span>
                </label>
              </div>

              {prodError && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {prodError}
                </p>
              )}

              {prodSuccess && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>محصول جدید با موفقیت به کاتالوگ فروشگاه اضافه شد!</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن محصول به فروشگاه</span>
              </button>
            </form>

            {/* Existing Products Catalog Manager */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    محصولات فعال در کاتالوگ ({products.length.toLocaleString('fa-IR')})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    مدیریت موجودی یا حذف محصولات از صفحه اصلی فروشگاه
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onResetProducts}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>بازنشانی پیش‌فرض</span>
                </button>
              </div>

              <div className="divide-y divide-slate-100 border-t border-slate-100">
                {products.map((prod) => {
                  const available = prod.inStock !== false;
                  return (
                    <div
                      key={prod.id}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 rounded-lg border border-slate-200 overflow-hidden shrink-0 bg-slate-50">
                          <SafeImage
                            src={prod.image}
                            alt={prod.name}
                            contain={prod.imageContain}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {prod.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {prod.categoryLabel} · {prod.variants.length.toLocaleString('fa-IR')}{' '}
                            نوع بسته
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleProductStock(prod.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            available
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {available ? 'موجود' : 'ناموجود'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteProduct(prod.id)}
                          className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 cursor-pointer"
                          aria-label={`حذف ${prod.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FACTORY SETTINGS & NOTICE */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-white border border-slate-200 p-6 max-w-3xl space-y-5"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">
                تنظیمات اطلاعات کارخانه و اطلاعیه صفحه اصلی
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                تغییرات مستقیماً در هدر، کارت تماس و فوتر سایت اعمال می‌شود.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  نام حقوقی شرکت
                </label>
                <input
                  type="text"
                  value={settingsDraft.legalName}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, legalName: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  تلفن واحد فروش (نمایش)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={settingsDraft.salesPhoneDisplay}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({
                      ...prev,
                      salesPhoneDisplay: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 text-left tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                نشانی کامل کارخانه
              </label>
              <input
                type="text"
                value={settingsDraft.address}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, address: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  پروانه سازمان غذا و دارو
                </label>
                <input
                  type="text"
                  value={settingsDraft.fdaLicense}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, fdaLicense: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  کد استاندارد ملی
                </label>
                <input
                  type="text"
                  value={settingsDraft.isiriCode}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({ ...prev, isiriCode: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                متن اطلاعیه نوار بالای سایت (در صورت خالی بودن نمایش داده نمی‌شود)
              </label>
              <input
                type="text"
                value={settingsDraft.noticeText}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({ ...prev, noticeText: e.target.value }))
                }
                placeholder="مثلاً: ثبت سفارش عمده با بارگیری روزانه مستقیم از کارخانه ارومیه"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            {settingsSaved && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>تنظیمات کارخانه ذخیره و در سایت اعمال شد.</span>
              </div>
            )}

            <button
              type="submit"
              className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3A8A] transition-colors cursor-pointer"
            >
              ذخیره تنظیمات کارخانه
            </button>
          </form>
        )}
      </div>

      {/* PRINTABLE / PDF INVOICE PREVIEW MODAL */}
      {printPreviewData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4 print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
          aria-label="پیش‌نمایش چاپی فاکتور"
          onClick={() => setPrintPreviewData(null)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl bg-white border border-slate-200 shadow-2xl max-h-[90vh] flex flex-col print-only-sheet print:max-h-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Toolbar (hidden during print) */}
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="text-sm font-bold text-slate-900">
                {printPreviewData.title}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleExportCsv(printPreviewData.records, 'jalal-oghlu-invoice-export')
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>دانلود اکسل (CSV)</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C2410C] cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>چاپ / ذخیره PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintPreviewData(null)}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="بستن پیش‌نمایش"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Invoice Sheet */}
            <div className="overflow-y-auto p-6 sm:p-8 space-y-6 text-slate-900 print:overflow-visible">
              {/* Official Factory Invoice Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-[#EA580C]">
                <div className="flex items-center gap-3.5">
                  <BrandBadge size="md" />
                  <div>
                    <div className="text-base font-extrabold text-slate-900">
                      {factoryInfo.legalName}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {factoryInfo.shortAddress} · تلفن: {factoryInfo.salesPhoneDisplay}
                    </div>
                  </div>
                </div>
                <div className="text-left text-xs space-y-1 tabular-nums">
                  <div className="font-bold text-[#1E3A8A]">{printPreviewData.title}</div>
                  <div className="text-slate-500">
                    تاریخ صدور گزارش: {new Date().toLocaleDateString('fa-IR')}
                  </div>
                </div>
              </div>

              {/* Invoice Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-y border-slate-300">
                      <th className="py-2.5 px-3 font-bold">کد پیگیری</th>
                      <th className="py-2.5 px-3 font-bold">تاریخ</th>
                      <th className="py-2.5 px-3 font-bold">مشتری و نشانی</th>
                      <th className="py-2.5 px-3 font-bold">اقلام و تعداد</th>
                      <th className="py-2.5 px-3 font-bold">وزن (ک‌گ)</th>
                      <th className="py-2.5 px-3 font-bold">وضعیت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {printPreviewData.records.map((rec) => (
                      <tr key={rec.id} className="align-top">
                        <td className="py-3 px-3 font-bold text-[#1E3A8A] tabular-nums" dir="ltr">
                          {rec.trackingCode}
                        </td>
                        <td className="py-3 px-3 text-slate-600 tabular-nums whitespace-nowrap">
                          {rec.createdAt}
                        </td>
                        <td className="py-3 px-3 space-y-0.5">
                          <div className="font-bold text-slate-900">{rec.customerName}</div>
                          <div className="text-slate-600 tabular-nums" dir="ltr">
                            {rec.phone}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {rec.address.province}، {rec.address.city}، {rec.address.street}
                            {rec.address.postalCode &&
                            rec.address.postalCode !== 'ثبت نشده'
                              ? ` (کد پستی: ${rec.address.postalCode})`
                              : ''}
                          </div>
                        </td>
                        <td className="py-3 px-3 space-y-1">
                          {rec.items.map((item, idx) => (
                            <div key={idx}>
                              {item.productName} ({item.variantLabel}) ×{' '}
                              <strong className="tabular-nums">
                                {item.quantity.toLocaleString('fa-IR')}
                              </strong>
                            </div>
                          ))}
                        </td>
                        <td className="py-3 px-3 font-bold text-[#EA580C] tabular-nums whitespace-nowrap">
                          {rec.totalWeightKg.toLocaleString('fa-IR')}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800 whitespace-nowrap">
                          {STATUS_META[rec.status].label}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Invoice Totals & Signature Footer */}
              <div className="pt-4 border-t border-slate-300 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="text-slate-600">
                  شماره پروانه غذا و دارو: <span className="tabular-nums">{factoryInfo.fdaLicense}</span>{' '}
                  · کد استاندارد: <span className="tabular-nums">{factoryInfo.isiriCode}</span>
                </div>
                <div className="flex items-center gap-6 font-bold text-sm">
                  <span className="text-slate-700 tabular-nums">
                    تعداد کل فاکتورها:{' '}
                    {printPreviewData.records.length.toLocaleString('fa-IR')}
                  </span>
                  <span className="text-[#EA580C] tabular-nums">
                    مجموع وزن:{' '}
                    {(
                      Math.round(
                        printPreviewData.records.reduce((s, r) => s + r.totalWeightKg, 0) * 10
                      ) / 10
                    ).toLocaleString('fa-IR')}{' '}
                    کیلوگرم
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
