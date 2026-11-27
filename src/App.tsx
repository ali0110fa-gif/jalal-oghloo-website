import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { BrandBadge, SafeImage } from './components/BrandMark';
import { Header } from './components/Header';
import { CartEntry, OrderDrawer } from './components/OrderDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';
import {
  CATEGORY_TABS,
  FACTORY_INFO,
  FactorySettings,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  IRAN_PROVINCES,
  MEDIA_ASSETS,
  OrderRecord,
  OrderStatus,
  ProductCategory,
  ProductItem,
  ProductVariant,
} from './data/products';

function normalizeDigits(input: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return input
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)));
}

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

type BuyerProfileId = 'household' | 'hospitality' | 'wholesale';

const BUYER_PROFILES: {
  id: BuyerProfileId;
  label: string;
  productId: string;
  variantId: string;
  unitLabel: string;
  defaultQty: number;
  note: string;
}[] = [
  {
    id: 'household',
    label: 'مصرف خانوار',
    productId: 'shekasteh-5kg',
    variantId: '5kg-single',
    unitLabel: 'بسته ۵ کیلویی',
    defaultQty: 2,
    note: 'مناسب مصرف ماهانه خانواده با ماندگاری و صرفه اقتصادی بالا.',
  },
  {
    id: 'hospitality',
    label: 'چای‌خانه و تالار',
    productId: 'kolookheh-vacuum',
    variantId: 'kolookheh-5kg',
    unitLabel: 'کارتن ۵ کیلویی کلوخه خلاء',
    defaultQty: 4,
    note: 'قند کلوخه پخت در خلاء با بلور درخشان و سرعت حل بالا کنار چای داغ.',
  },
  {
    id: 'wholesale',
    label: 'بنکداری و پخش',
    productId: 'carton-lineup-10kg',
    variantId: 'bulk-250kg',
    unitLabel: 'محموله ۲۵۰ کیلویی',
    defaultQty: 2,
    note: 'بارگیری مستقیم از کارخانه ارومیه در کارتن‌های ۳، ۵ و ۱۰ کیلویی.',
  },
];

export default function App() {
  const [products, setProducts] = useState<ProductItem[]>(() =>
    loadStored('jalal_products_v3', INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadStored('jalal_orders_v4', INITIAL_ORDERS)
  );
  const [factoryInfo, setFactoryInfo] = useState<FactorySettings>(() =>
    loadStored('jalal_factory_v3', FACTORY_INFO)
  );
  const [cart, setCart] = useState<CartEntry[]>(() =>
    loadStored('jalal_cart_v3', [])
  );

  const [isAdminView, setIsAdminView] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  // Interactive Estimator state
  const [buyerProfileId, setBuyerProfileId] = useState<BuyerProfileId>('household');
  const [bundleQty, setBundleQty] = useState<number>(2);
  const [bundleAdded, setBundleAdded] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState<ProductItem | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  // Copy states
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  // Wholesale Inquiry Form state (with complete Iranian address)
  const [b2bName, setB2bName] = useState('');
  const [b2bCompany, setB2bCompany] = useState('');
  const [b2bPhone, setB2bPhone] = useState('');
  const [b2bProvince, setB2bProvince] = useState('آذربایجان غربی');
  const [b2bCity, setB2bCity] = useState('ارومیه');
  const [b2bStreet, setB2bStreet] = useState('');
  const [b2bPostal, setB2bPostal] = useState('');
  const [b2bProductType, setB2bProductType] = useState('قند شکسته پختی ۵ کیلوگرمی');
  const [b2bTonnage, setB2bTonnage] = useState('۵۰۰ کیلوگرم تا ۱ تن');
  const [b2bNotes, setB2bNotes] = useState('');
  const [b2bError, setB2bError] = useState('');
  const [b2bReceipt, setB2bReceipt] = useState<string | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('jalal_products_v3', JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('jalal_orders_v4', JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('jalal_factory_v3', JSON.stringify(factoryInfo));
    } catch {
      // Ignore storage quota errors
    }
  }, [factoryInfo]);

  useEffect(() => {
    try {
      localStorage.setItem('jalal_cart_v3', JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const filteredProducts =
    activeCategory === 'all'
      ? products
      : products.filter((product) => product.category === activeCategory);

  const totalCartItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  const activeBuyerProfile =
    BUYER_PROFILES.find((p) => p.id === buyerProfileId) ?? BUYER_PROFILES[0];
  const estimatorProduct =
    products.find((p) => p.id === activeBuyerProfile.productId) ?? products[0];
  const estimatorVariant =
    estimatorProduct?.variants.find((v) => v.id === activeBuyerProfile.variantId) ??
    estimatorProduct?.variants[0];

  const handleSelectProfile = (profile: (typeof BUYER_PROFILES)[number]) => {
    setBuyerProfileId(profile.id);
    setBundleQty(profile.defaultQty);
  };

  const handleAddEstimatorBundle = () => {
    if (!estimatorProduct || !estimatorVariant) return;
    handleAddToCart(estimatorProduct, estimatorVariant, bundleQty);
    setBundleAdded(true);
    setTimeout(() => setBundleAdded(false), 1200);
  };

  const handleAddToCart = (product: ProductItem, variant: ProductVariant, quantity = 1) => {
    if (product.inStock === false) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.variant.id === variant.id);
      if (existing) {
        return prev.map((item) =>
          item.variant.id === variant.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, variant, quantity }];
    });

    setRecentlyAddedId(product.id);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  const handleUpdateQty = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.variant.id === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (variantId: string) => {
    setCart((prev) => prev.filter((item) => item.variant.id !== variantId));
  };

  const handleCartOrderSubmit = (newOrder: OrderRecord) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
  };

  const handleCopyText = async (text: string, type: 'phone' | 'address') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'phone') {
        setCopiedPhone(true);
        setTimeout(() => setCopiedPhone(false), 1800);
      } else {
        setCopiedAddress(true);
        setTimeout(() => setCopiedAddress(false), 1800);
      }
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  };

  const handleWholesaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setB2bError('');

    if (b2bName.trim().length < 2) {
      setB2bError('لطفاً نام و نام خانوادگی خود را وارد نمایید.');
      return;
    }

    const cleanPhone = normalizeDigits(b2bPhone).replace(/[\s\-()]/g, '');
    if (!/^0\d{9,10}$/.test(cleanPhone) && !/^9\d{9}$/.test(cleanPhone)) {
      setB2bError('شماره تماس معتبر وارد نمایید (مثلاً ۰۹۱۴xxxxxxx یا ۰۴۴xxxxxxxx).');
      return;
    }

    if (b2bCity.trim().length < 2 || b2bStreet.trim().length < 4) {
      setB2bError('لطفاً شهر و نشانی دقیق تحویل (خیابان و پلاک) را وارد نمایید.');
      return;
    }

    const cleanPostal = normalizeDigits(b2bPostal).replace(/[\s-]/g, '');
    if (cleanPostal.length > 0 && !/^\d{10}$/.test(cleanPostal)) {
      setB2bError('کد پستی باید دقیقاً ۱۰ رقم باشد.');
      return;
    }

    const refCode = `INQ-${Math.floor(10000 + Math.random() * 90000)}`;
    const approxKg =
      b2bTonnage.includes('۵ تن')
        ? 5000
        : b2bTonnage.includes('۱ تا ۵')
          ? 2000
          : b2bTonnage.includes('۵۰۰')
            ? 500
            : 250;

    const now = new Date();
    const newInquiry: OrderRecord = {
      id: `inq-${Date.now()}`,
      trackingCode: refCode,
      source: 'wholesale_form',
      orderType: 'wholesale',
      customerName: b2bName.trim(),
      companyName: b2bCompany.trim() || undefined,
      phone: b2bPhone.trim(),
      address: {
        province: b2bProvince,
        city: b2bCity.trim(),
        street: b2bStreet.trim(),
        postalCode: cleanPostal || 'ثبت نشده',
      },
      items: [
        {
          productId: 'wholesale-inquiry',
          productName: b2bProductType,
          variantId: 'inquiry-tonnage',
          variantLabel: b2bTonnage,
          weightKg: approxKg,
          quantity: 1,
        },
      ],
      totalWeightKg: approxKg,
      notes: b2bNotes.trim() || undefined,
      status: 'pending',
      createdAt: `${now.toLocaleDateString('fa-IR')} - ${now.toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      createdAtIso: now.toISOString(),
    };

    setOrders((prev) => [newInquiry, ...prev]);
    setB2bReceipt(refCode);
  };

  // Admin handlers
  const handleAddProduct = (newProduct: ProductItem) => {
    setProducts((prev) => [newProduct, ...prev]);
  };

  const handleToggleProductStock = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, inStock: p.inStock === false } : p))
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleResetProducts = () => {
    setProducts(INITIAL_PRODUCTS);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  const flagshipProduct = products[0] ?? INITIAL_PRODUCTS[0];

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF9F7] text-slate-900">
      {/* Optional slim notice set by Admin */}
      {factoryInfo.noticeText.trim().length > 0 && (
        <div className="bg-[#1E3A8A] text-white text-xs font-medium text-center py-2 px-4 no-print print:hidden">
          {factoryInfo.noticeText}
        </div>
      )}

      <Header
        cartCount={totalCartItems}
        isAdminView={isAdminView}
        onOpenCart={() => setDrawerOpen(true)}
        onToggleAdmin={(open) => setIsAdminView(open)}
      />

      {isAdminView ? (
        <AdminPanel
          products={products}
          orders={orders}
          factoryInfo={factoryInfo}
          onExitAdmin={() => setIsAdminView(false)}
          onAddProduct={handleAddProduct}
          onToggleProductStock={handleToggleProductStock}
          onDeleteProduct={handleDeleteProduct}
          onResetProducts={handleResetProducts}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onDeleteOrder={handleDeleteOrder}
          onUpdateFactoryInfo={(next) => setFactoryInfo(next)}
        />
      ) : (
        <main className="flex-1">
          {/* LUMINOUS ARCHITECTURAL HERO */}
          <section className="bg-white border-b border-slate-200/80">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 pb-10 lg:pt-12 lg:pb-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Right side (RTL Start): Headline & Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6 flex flex-col justify-between py-2"
                >
                  <div>
                    <div className="h-1.5 w-24 packaging-stripes rounded-xs mb-4" aria-hidden="true" />
                    <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-600 mb-4">
                      <span className="text-[#1D4ED8] font-bold">{factoryInfo.legalName}</span>
                      <span aria-hidden="true">·</span>
                      <span>ارومیه، جاده طلاتپه</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">تاسیس {factoryInfo.establishedYear}</span>
                    </div>

                    <h1 className="text-[clamp(2.1rem,3.8vw,3.3rem)] font-extrabold leading-[1.24] tracking-tight text-slate-900">
                      عطر چای ایرانی با شیرینی اصیل{' '}
                      <span className="text-[#EA580C]">قند جلال اوغلو</span>
                    </h1>

                    <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-slate-600 max-w-xl">
                      تولید تخصصی و پخش عمده و خرده انواع <strong>قند شکسته پختی</strong>،{' '}
                      <strong>کله‌قند</strong>، <strong>قند کلوخه پخت در خلاء</strong> و{' '}
                      <strong>قند حبه تک‌نفره</strong> در بسته‌های ۷۰۰ گرمی تا کارتن‌های ۱۰ کیلویی
                      مستقیم از خط تولید ارومیه.
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <a
                      href="#products"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#EA580C] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors whitespace-nowrap shrink-0 shadow-xs"
                    >
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>مشاهده محصولات و ثبت سفارش</span>
                    </a>

                    <a
                      href={`tel:${factoryInfo.salesPhoneTel}`}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#1E3A8A] hover:border-[#1D4ED8] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 tabular-nums"
                    >
                      <Phone className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                      <span>واحد فروش: {factoryInfo.salesPhoneDisplay}</span>
                    </a>
                  </div>
                </motion.div>

                {/* Left side (RTL End): Samovar & Tea Hero Visual */}
                <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[280px] lg:min-h-[390px] shadow-xs">
                  <SafeImage
                    src={MEDIA_ASSETS.heroSamovarTea}
                    alt="سماور سنتی ایرانی و استکان چای داغ در کنار قند سفید جلال اوغلو"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>

              {/* Anchored 4-Column Factory Credentials Strip */}
              <div className="mt-8 pt-7 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <div className="text-xs text-slate-500">تنوع تولید کارخانه</div>
                  <div className="mt-1 text-sm sm:text-base font-bold text-slate-900">
                    شکسته، کله‌قند، کلوخه و تک‌نفره
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">اوزان بسته‌بندی و کارتن</div>
                  <div className="mt-1 text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                    ۷۰۰ گرم، ۳، ۵ و ۱۰ کیلوگرم
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">پروانه‌های استاندارد و بهداشت</div>
                  <div className="mt-1 text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                    غذا و دارو {factoryInfo.fdaLicense} · ISIRI
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">پاسخگویی مستقیم کارخانه</div>
                  <a
                    href={`tel:${factoryInfo.salesPhoneTel}`}
                    className="mt-1 inline-block text-sm sm:text-base font-bold text-[#1D4ED8] hover:text-[#EA580C] transition-colors tabular-nums"
                  >
                    {factoryInfo.salesPhoneDisplay}
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* ASYMMETRIC FLAGSHIP SPOTLIGHT & INTERACTIVE ORDER MIX BENTO */}
          <section className="py-12 lg:py-16">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* 7-Col Flagship Product & Complete Real Lineup Photo */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
                >
                  <div className="sm:col-span-6 bg-[#FAF9F7] border-b sm:border-b-0 sm:border-l border-slate-200 p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-center py-1">
                      <BrandBadge size="md" />
                    </div>
                    <div className="w-full aspect-[4/3] rounded-xl bg-white border border-slate-200/80 overflow-hidden my-3">
                      <SafeImage
                        src={MEDIA_ASSETS.fullProductLineup}
                        alt="مجموعه کامل محصولات جلال اوغلو شامل کارتن‌های ۳، ۵ و ۱۰ کیلویی، کله‌قند و کیسه ۵ کیلویی"
                        className="w-full h-full"
                      />
                    </div>
                    <div className="text-center text-[11px] font-semibold text-[#1E3A8A] tabular-nums">
                      نمایش واقعی بسته‌بندی‌های کارخانه جلال اوغلو
                    </div>
                  </div>

                  <div className="sm:col-span-6 p-6 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-semibold text-[#EA580C]">
                        سبد کامل بسته‌بندی کارخانه ارومیه
                      </div>
                      <h2 className="mt-1.5 text-xl font-bold text-slate-900 leading-snug">
                        از بسته ۷۰۰ گرمی تا کارتن ۱۰ کیلویی صادراتی
                      </h2>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                        تولیدات جلال اوغلو در بسته نایلونی ۵ کیلویی، کارتن ۳ کیلویی خلاء، کارتن‌های
                        ۵ و ۱۰ کیلویی شکسته درجه یک، کله‌قند و ساشه‌های تک‌نفره عرضه می‌شوند.
                      </p>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-3.5">
                        <div>
                          <span className="text-slate-500 block">پروانه غذا و دارو</span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            {factoryInfo.fdaLicense}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">کد استاندارد ملی</span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            {factoryInfo.isiriCode}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleAddToCart(flagshipProduct, flagshipProduct.variants[0], 1)
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#EA580C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>افزودن بسته شاخص</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalProduct(flagshipProduct)}
                        className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-[#1E3A8A] hover:border-[#1D4ED8] transition-colors cursor-pointer"
                      >
                        مشخصات فنی
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* 5-Col Interactive Buyer-Profile Order Calculator (Soft Blue-Porcelain Unified Theme) */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-5 rounded-2xl bg-[#F0F5FF] border border-[#BFDBFE] text-slate-900 p-6 sm:p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#EA580C]">
                      انتخاب هوشمند بسته متناسب با نیاز شما
                    </div>
                    <h2 className="mt-1.5 text-xl font-bold text-[#1E3A8A]">
                      محاسبه‌گر سریع وزن و سفارش
                    </h2>

                    {/* Buyer Profile Selector */}
                    <div className="mt-4 grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white border border-blue-100">
                      {BUYER_PROFILES.map((profile) => {
                        const active = profile.id === buyerProfileId;
                        return (
                          <button
                            key={profile.id}
                            type="button"
                            onClick={() => handleSelectProfile(profile)}
                            className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#EA580C] text-white'
                                : 'text-slate-600 hover:text-[#1E3A8A] hover:bg-slate-50'
                            }`}
                          >
                            {profile.label}
                          </button>
                        );
                      })}
                    </div>

                    <p className="mt-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {activeBuyerProfile.note}
                    </p>

                    {/* Quantity & Weight Preview */}
                    <div className="mt-5 rounded-xl bg-white border border-blue-100 p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-[11px] text-slate-500">بسته پیشنهادی</div>
                        <div className="text-sm font-bold text-slate-900 mt-0.5">
                          {activeBuyerProfile.unitLabel}
                        </div>
                      </div>

                      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-900">
                        <button
                          type="button"
                          onClick={() => setBundleQty((q) => Math.max(1, q - 1))}
                          className="w-9 h-9 inline-flex items-center justify-center hover:text-[#EA580C] cursor-pointer"
                          aria-label="کاهش تعداد"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-9 text-center text-sm font-bold tabular-nums">
                          {bundleQty.toLocaleString('fa-IR')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setBundleQty((q) => q + 1)}
                          className="w-9 h-9 inline-flex items-center justify-center hover:text-[#EA580C] cursor-pointer"
                          aria-label="افزایش تعداد"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-blue-200/70 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-[11px] text-slate-600">مجموع وزن انتخابی</div>
                      <div className="text-lg font-extrabold text-[#EA580C] tabular-nums">
                        {estimatorVariant
                          ? (estimatorVariant.weightKg * bundleQty).toLocaleString('fa-IR')
                          : '۰'}{' '}
                        کیلوگرم
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddEstimatorBundle}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        bundleAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#1D4ED8] text-white hover:bg-[#1E3A8A]'
                      }`}
                    >
                      {bundleAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>اضافه شد</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          <span>افزودن به سبد</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* SECTION 2: PRODUCTS & PACKAGING CATALOG */}
          <section id="products" className="pb-14 lg:pb-16">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div>
                  <div className="text-xs font-semibold text-[#EA580C]">
                    سبد کامل محصولات و بسته‌بندی‌ها
                  </div>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900">
                    انواع قند شکسته، کله‌قند، کلوخه و تک‌نفره
                  </h2>
                </div>

                {/* Interactive Segmented Category Tabs */}
                <div
                  className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl"
                  role="tablist"
                  aria-label="فیلتر دسته‌بندی محصولات"
                >
                  {CATEGORY_TABS.map((tab) => {
                    const isActive = activeCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveCategory(tab.id)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#EA580C] text-white'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3-Column Product Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => {
                  const selectedVariantId =
                    selectedVariants[product.id] ?? product.variants[0]?.id;
                  const activeVariant =
                    product.variants.find((v) => v.id === selectedVariantId) ??
                    product.variants[0];
                  const isJustAdded = recentlyAddedId === product.id;
                  const isAvailable = product.inStock !== false;

                  return (
                    <article
                      key={product.id}
                      className="group rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => setModalProduct(product)}
                          className="block w-full aspect-[4/3] overflow-hidden border-b border-slate-200/80 bg-slate-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                          aria-label={`مشاهده مشخصات ${product.name}`}
                        >
                          <SafeImage
                            src={product.image}
                            alt={product.name}
                            contain={product.imageContain}
                            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>

                        <div className="p-5">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-[#1D4ED8]">
                              {product.categoryLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{product.cookingMethod}</span>
                            {!isAvailable && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-red-600">ناموجود</span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-2 text-base font-bold text-slate-900 leading-snug">
                            <button
                              type="button"
                              onClick={() => setModalProduct(product)}
                              className="text-right hover:text-[#EA580C] transition-colors cursor-pointer"
                            >
                              {product.name}
                            </button>
                          </h3>

                          <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-slate-600">
                            {product.shortDesc}
                          </p>

                          {/* Interactive variant weight selector */}
                          <div className="mt-4">
                            <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                              انتخاب وزن / نوع بسته:
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {product.variants.map((variant) => {
                                const active = variant.id === activeVariant?.id;
                                return (
                                  <button
                                    key={variant.id}
                                    type="button"
                                    onClick={() =>
                                      setSelectedVariants((prev) => ({
                                        ...prev,
                                        [product.id]: variant.id,
                                      }))
                                    }
                                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer tabular-nums ${
                                      active
                                        ? 'border-[#1D4ED8] bg-[#1D4ED8]/8 text-[#1E3A8A] font-semibold'
                                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                                    }`}
                                  >
                                    {variant.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!isAvailable || !activeVariant}
                          onClick={() =>
                            activeVariant && handleAddToCart(product, activeVariant, 1)
                          }
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            !isAvailable
                              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              : isJustAdded
                                ? 'bg-emerald-600 text-white cursor-pointer'
                                : 'bg-[#EA580C] text-white hover:bg-[#C2410C] cursor-pointer'
                          }`}
                        >
                          {!isAvailable ? (
                            <span>ناموجود موقت</span>
                          ) : isJustAdded ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>به سبد اضافه شد</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span>افزودن به سبد سفارش</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setModalProduct(product)}
                          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          مشخصات
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 3: UNIFIED LIGHT FACTORY & VACUUM COOKING PROCESS */}
          <section id="production" className="bg-white border-y border-slate-200/80 py-14 lg:py-20">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Photography Collage Column */}
                <div className="lg:col-span-6 flex flex-col gap-4 justify-between">
                  <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[16/10] bg-slate-50">
                    <SafeImage
                      src={MEDIA_ASSETS.factoryInterior}
                      alt="خط تولید مکانیزه و تصفیه قند کارخانه جلال اوغلو ارومیه"
                      className="w-full h-full"
                    />
                  </div>

                  <div className="grid grid-cols-12 gap-4 items-stretch">
                    <div className="col-span-7 rounded-2xl overflow-hidden border border-slate-200 aspect-[16/10] bg-slate-50">
                      <SafeImage
                        src={MEDIA_ASSETS.heroTeaSugar}
                        alt="سرو چای ایرانی با قند جلال اوغلو"
                        className="w-full h-full"
                      />
                    </div>
                    <div className="col-span-5 rounded-2xl border border-slate-200 bg-[#FAF9F7] p-4 flex flex-col justify-between">
                      <BrandBadge size="sm" />
                      <div>
                        <div className="text-xs font-medium text-slate-600">
                          گواهینامه بهداشت و استاندارد
                        </div>
                        <div className="mt-1 text-xs font-bold text-[#1E3A8A] tabular-nums">
                          غذا و دارو: {factoryInfo.fdaLicense}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
                          استاندارد: {factoryInfo.isiriCode}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Editorial Numbered Engineering Steps */}
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <div className="text-xs font-semibold text-[#EA580C]">
                    فرایند پخت در خلاء و استاندارد تولید
                  </div>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                    تلفیق اصالت قندسازی آذربایجان با فناوری مدرن تبلور
                  </h2>
                  <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-slate-600">
                    در کارخانه {factoryInfo.legalName} تمامی مراحل تبدیل شکر سفید تصفیه‌شده به
                    کله‌قند، قند کلوخه و قند شکسته پختی با کنترل مستمر دما، فشار خلاء و رطوبت انجام
                    می‌شود تا قندی سفید، خوش‌طعم و بدون خاکه اضافی به دست مصرف‌کننده برسد.
                  </p>

                  <div className="mt-8 divide-y divide-slate-200 border-t border-b border-slate-200">
                    <div className="py-5 flex gap-4">
                      <span className="text-lg font-extrabold text-[#EA580C] tabular-nums shrink-0">
                        ۰۱.
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          انتخاب شکر سفید تصفیه‌شده با خلوص بالا
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          تامین مواد اولیه ممتاز و فیلتراسیون چندمرحله‌ای شربت برای شفافیت و سفیدی
                          طبیعی بلور قند بدون هیچ‌گونه افزودنی شیمیایی.
                        </p>
                      </div>
                    </div>

                    <div className="py-5 flex gap-4">
                      <span className="text-lg font-extrabold text-[#1D4ED8] tabular-nums shrink-0">
                        ۰۲.
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          پخت در خلاء و قالب‌گیری یکنواخت کله‌قند و کلوخه
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          پخت در سیستم خلاء (Vacuum) مانع از سوختگی شکر شده و بافتی ترد، بلورین و
                          خوش‌حل برای قند کلوخه و استحکام مناسب برای کله‌قند ایجاد می‌کند.
                        </p>
                      </div>
                    </div>

                    <div className="py-5 flex gap-4">
                      <span className="text-lg font-extrabold text-[#EA580C] tabular-nums shrink-0">
                        ۰۳.
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          قندشکنی مکانیزه، سرند و توزین دقیق (±۱۰ گرم)
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          حبه‌های شکسته پختی پس از عبور از سرندهای جداسازی خاکه، در بسته‌بندی‌های
                          ۷۰۰ گرمی، ۳، ۵ و ۱۰ کیلوگرمی با کنترل وزن دقیق پلمپ و ارسال می‌شوند.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 4: WHOLESALE INQUIRY & FACTORY LOCATION */}
          <section id="wholesale" className="py-14 lg:py-16">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Wholesale / B2B Quote Form */}
                <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#EA580C]">
                      پخش عمده و فروش سازمانی
                    </div>
                    <h2 className="mt-1.5 text-2xl font-bold text-slate-900">
                      درخواست استعلام قیمت و همکاری پخش
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      بنکداران، فروشگاه‌های زنجیره‌ای، هتل‌ها و سازمان‌ها می‌توانند حجم و آدرس
                      مورد نظر خود را ثبت کنند تا واحد فروش ارومیه پیش‌فاکتور مستقیم درب کارخانه را
                      صادر نماید.
                    </p>
                  </div>

                  {b2bReceipt ? (
                    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-6">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            درخواست استعلام عمده ثبت شد
                          </h3>
                          <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                            درخواست شما برای <strong>{b2bProductType}</strong> ({b2bTonnage}) با کد
                            پیگیری{' '}
                            <span className="font-bold text-[#1E3A8A] tabular-nums" dir="ltr">
                              {b2bReceipt}
                            </span>{' '}
                            در پنل فروش کارخانه ثبت گردید. جهت پیگیری فوری با شماره{' '}
                            <span className="font-semibold tabular-nums">
                              {factoryInfo.salesPhoneDisplay}
                            </span>{' '}
                            تماس بگیرید.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setB2bReceipt(null);
                              setB2bName('');
                              setB2bCompany('');
                              setB2bPhone('');
                              setB2bStreet('');
                              setB2bPostal('');
                              setB2bNotes('');
                            }}
                            className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            ثبت درخواست جدید
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleWholesaleSubmit} className="mt-6 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label
                            htmlFor="b2b-name"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            نام و نام خانوادگی
                          </label>
                          <input
                            id="b2b-name"
                            type="text"
                            value={b2bName}
                            onChange={(e) => setB2bName(e.target.value)}
                            placeholder="مثلاً: رضا کریمی"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="b2b-company"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            فروشگاه / شرکت (اختیاری)
                          </label>
                          <input
                            id="b2b-company"
                            type="text"
                            value={b2bCompany}
                            onChange={(e) => setB2bCompany(e.target.value)}
                            placeholder="بنکداری مواد غذایی..."
                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="b2b-phone"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            شماره تماس
                          </label>
                          <input
                            id="b2b-phone"
                            type="tel"
                            dir="ltr"
                            value={b2bPhone}
                            onChange={(e) => setB2bPhone(e.target.value)}
                            placeholder="0914xxxxxxx"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 text-left tabular-nums focus:border-[#1D4ED8] focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Full Address Fields */}
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                        <div className="text-xs font-bold text-[#1E3A8A]">
                          آدرس تحویل بار
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label
                              htmlFor="b2b-province"
                              className="block text-[11px] font-medium text-slate-700 mb-1"
                            >
                              استان
                            </label>
                            <select
                              id="b2b-province"
                              value={b2bProvince}
                              onChange={(e) => setB2bProvince(e.target.value)}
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
                              htmlFor="b2b-city"
                              className="block text-[11px] font-medium text-slate-700 mb-1"
                            >
                              شهر
                            </label>
                            <input
                              id="b2b-city"
                              type="text"
                              value={b2bCity}
                              onChange={(e) => setB2bCity(e.target.value)}
                              placeholder="مثلاً: ارومیه"
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="b2b-postal"
                              className="block text-[11px] font-medium text-slate-700 mb-1"
                            >
                              کد پستی (۱۰ رقمی)
                            </label>
                            <input
                              id="b2b-postal"
                              type="text"
                              inputMode="numeric"
                              dir="ltr"
                              maxLength={10}
                              value={b2bPostal}
                              onChange={(e) => setB2bPostal(e.target.value)}
                              placeholder="5715934811"
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 text-left tabular-nums focus:border-[#1D4ED8] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="b2b-street"
                            className="block text-[11px] font-medium text-slate-700 mb-1"
                          >
                            خیابان، کوچه، پلاک و نشانی دقیق
                          </label>
                          <input
                            id="b2b-street"
                            type="text"
                            value={b2bStreet}
                            onChange={(e) => setB2bStreet(e.target.value)}
                            placeholder="خیابان، کوچه، پلاک یا انبار مقصد"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="b2b-product"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            محصول مورد نظر
                          </label>
                          <select
                            id="b2b-product"
                            value={b2bProductType}
                            onChange={(e) => setB2bProductType(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                          >
                            <option value="قند شکسته پختی ۵ کیلوگرمی">قند شکسته پختی ۵ کیلوگرمی</option>
                            <option value="قند شکسته پختی ۷۰۰ گرمی">قند شکسته پختی ۷۰۰ گرمی</option>
                            <option value="قند حبه تک‌نفره جلال اوغلو">قند حبه تک‌نفره جلال اوغلو</option>
                            <option value="قند کلوخه پخت در خلاء">قند کلوخه پخت در خلاء</option>
                            <option value="کارتن‌های ۳، ۵ و ۱۰ کیلویی درجه یک">کارتن‌های ۳، ۵ و ۱۰ کیلویی درجه یک</option>
                            <option value="کله‌قند سنتی و کارگاهی">کله‌قند سنتی و کارگاهی</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="b2b-tonnage"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            حجم سفارش تخمینی
                          </label>
                          <select
                            id="b2b-tonnage"
                            value={b2bTonnage}
                            onChange={(e) => setB2bTonnage(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                          >
                            <option value="۱۰۰ تا ۵۰۰ کیلوگرم">۱۰۰ تا ۵۰۰ کیلوگرم</option>
                            <option value="۵۰۰ کیلوگرم تا ۱ تن">۵۰۰ کیلوگرم تا ۱ تن</option>
                            <option value="۱ تا ۵ تن">۱ تا ۵ تن</option>
                            <option value="بیش از ۵ تن (خاور / تریلی)">بیش از ۵ تن (خاور / تریلی)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="b2b-notes"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          توضیحات تکمیلی (اختیاری)
                        </label>
                        <input
                          id="b2b-notes"
                          type="text"
                          value={b2bNotes}
                          onChange={(e) => setB2bNotes(e.target.value)}
                          placeholder="زمان ارسال مورد انتظار یا توضیحات بسته‌بندی..."
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </div>

                      {b2bError && (
                        <p className="text-xs font-medium text-red-600" role="alert">
                          {b2bError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="inline-flex items-center justify-center rounded-lg bg-[#EA580C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
                      >
                        ارسال درخواست استعلام قیمت عمده
                      </button>
                    </form>
                  )}
                </div>

                {/* Factory Address & Contact Card (Unified Light Theme + Balad/Neshan/Google Maps) */}
                <div
                  id="contact"
                  className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 text-slate-900 p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <BrandBadge size="md" />
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        تاسیس {factoryInfo.establishedYear}
                      </span>
                    </div>

                    <h2 className="mt-6 text-xl font-bold text-slate-900">
                      نشانی کارخانه و اطلاعات تماس واحد فروش
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      {factoryInfo.legalName} — مدیریت: {factoryInfo.ceo}
                    </p>

                    <div className="mt-6 space-y-4">
                      {/* Phone Block */}
                      <div className="rounded-xl bg-[#FFF7ED] border border-[#FED7AA] p-4">
                        <div className="text-xs font-medium text-[#9A3412]">
                          تلفن واحد فروش کارخانه:
                        </div>
                        <div className="mt-1.5 flex items-center justify-between gap-3">
                          <a
                            href={`tel:${factoryInfo.salesPhoneTel}`}
                            className="text-xl font-extrabold text-[#1E3A8A] hover:text-[#EA580C] transition-colors tabular-nums"
                            dir="ltr"
                          >
                            {factoryInfo.salesPhoneDisplay}
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(factoryInfo.salesPhoneDisplay, 'phone')
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-orange-200 hover:border-[#EA580C] px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                          >
                            {copiedPhone ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span>کپی شد</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-[#EA580C]" />
                                <span>کپی شماره</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Address Block */}
                      <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1E3A8A] flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                            <span>نشانی کارخانه (ارومیه):</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(factoryInfo.address, 'address')}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#1D4ED8] cursor-pointer"
                          >
                            {copiedAddress ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span>کپی شد</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>کپی نشانی</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="mt-2 text-sm text-slate-800 leading-relaxed">
                          {factoryInfo.address}
                        </p>
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          (در برخی نقشه‌ها آزادراه شهید کلانتری یا جاده صفربهی نیز ثبت شده است)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Map Navigation Links: Balad, Neshan, Google Maps */}
                  <div className="mt-6 pt-5 border-t border-slate-200">
                    <div className="text-xs font-semibold text-slate-600 mb-2.5">
                      مسیریابی مستقیم به درب کارخانه:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <a
                        href={factoryInfo.baladUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#EA580C] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#C2410C] transition-colors whitespace-nowrap"
                      >
                        <span>نقشه بلد</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={factoryInfo.neshanUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3A8A] transition-colors whitespace-nowrap"
                      >
                        <span>نقشه نشان</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                      <a
                        href={factoryInfo.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors whitespace-nowrap"
                      >
                        <span>گوگل‌مپ</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* QUIET FOOTER */}
      <footer className="bg-white border-t border-slate-200 no-print print:hidden">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-3">
            <BrandBadge size="sm" />
            <span className="font-semibold text-slate-900">{factoryInfo.legalName}</span>
            <span aria-hidden="true">·</span>
            <span>{factoryInfo.shortAddress}</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#products"
              onClick={() => setIsAdminView(false)}
              className="hover:text-[#EA580C] transition-colors"
            >
              محصولات
            </a>
            <a
              href="#production"
              onClick={() => setIsAdminView(false)}
              className="hover:text-[#EA580C] transition-colors"
            >
              فرآیند تولید
            </a>
            <a
              href="#wholesale"
              onClick={() => setIsAdminView(false)}
              className="hover:text-[#EA580C] transition-colors"
            >
              سفارش عمده
            </a>
            <button
              type="button"
              onClick={() => {
                setIsAdminView(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#1D4ED8] font-semibold transition-colors cursor-pointer"
            >
              پنل مدیریت
            </button>
            <a
              href={`tel:${factoryInfo.salesPhoneTel}`}
              className="font-semibold text-[#1D4ED8] hover:text-[#EA580C] tabular-nums"
            >
              {factoryInfo.salesPhoneDisplay}
            </a>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductDetailModal
        key={modalProduct?.id ?? 'closed'}
        product={modalProduct}
        initialVariantId={modalProduct ? selectedVariants[modalProduct.id] : undefined}
        onClose={() => setModalProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Order & Proforma Drawer */}
      <OrderDrawer
        isOpen={drawerOpen}
        items={cart}
        factoryInfo={factoryInfo}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onSubmitOrder={handleCartOrderSubmit}
      />
    </div>
  );
}
