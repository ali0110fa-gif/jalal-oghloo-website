export type ProductCategory = 'all' | 'shekasteh' | 'kalleh' | 'kolookheh' | 'wholesale';

export interface ProductVariant {
  id: string;
  label: string;
  weightKg: number;
  packagingType: string;
  minQty: number;
}

export interface ProductItem {
  id: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  name: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
  imageContain?: boolean;
  cookingMethod: string;
  highlightNote: string;
  inStock?: boolean;
  variants: ProductVariant[];
  specs: { label: string; value: string }[];
}

export type OrderStatus =
  | 'pending'
  | 'contacted'
  | 'confirmed'
  | 'shipped'
  | 'cancelled';

export interface OrderAddress {
  province: string;
  city: string;
  street: string;
  postalCode: string;
}

export interface OrderLineItem {
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  weightKg: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  trackingCode: string;
  source: 'cart' | 'wholesale_form';
  orderType: 'retail' | 'wholesale';
  customerName: string;
  companyName?: string;
  phone: string;
  address: OrderAddress;
  items: OrderLineItem[];
  totalWeightKg: number;
  notes?: string;
  status: OrderStatus;
  createdAt: string;
  createdAtIso?: string;
}

export interface FactorySettings {
  brandName: string;
  legalName: string;
  establishedYear: string;
  ceo: string;
  salesPhoneDisplay: string;
  salesPhoneTel: string;
  address: string;
  shortAddress: string;
  fdaLicense: string;
  isiriCode: string;
  googleMapsUrl: string;
  neshanUrl: string;
  baladUrl: string;
  noticeText: string;
}

export const FACTORY_INFO: FactorySettings = {
  brandName: 'جلال اوغلو',
  legalName: 'شرکت جلال اوغلو قند آذربایجان (سهامی خاص)',
  establishedYear: '۱۳۸۹',
  ceo: 'علی جلال‌زاده',
  salesPhoneDisplay: '۰۴۴-۳۲۷۲۳۷۳۰',
  salesPhoneTel: '04432723730',
  address:
    'استان آذربایجان غربی، ارومیه، جاده شهید کلانتری، جاده طلاتپه (جاده صفربهی)، روبروی شرکت ایران گاز',
  shortAddress: 'ارومیه، جاده شهید کلانتری، جاده طلاتپه، روبروی شرکت ایران گاز',
  fdaLicense: '۱۲/۱۳۳۰۴',
  isiriCode: '۶۱۶۷۳۱۸۹۶۱',
  googleMapsUrl: 'https://maps.app.goo.gl/KhFeRx6zTc7AyFZS6',
  neshanUrl: 'https://nshn.ir/74_bLlW8_ADz1y',
  baladUrl: 'https://balad.ir/p/2VUHL7H4zajiX5',
  noticeText: '',
};

export const IRAN_PROVINCES = [
  'آذربایجان غربی',
  'آذربایجان شرقی',
  'اردبیل',
  'زنجان',
  'کردستان',
  'تهران',
  'البرز',
  'اصفهان',
  'فارس',
  'خراسان رضوی',
  'گیلان',
  'مازندران',
  'همدان',
  'کرمانشاه',
  'قزوین',
  'قم',
  'مرکزی',
  'لرستان',
  'خوزستان',
  'یزد',
  'کرمان',
  'گلستان',
  'سمنان',
  'بوشهر',
  'هرمزگان',
  'سیستان و بلوچستان',
  'چهارمحال و بختیاری',
  'کهگیلویه و بویراحمد',
  'ایلام',
  'خراسان شمالی',
  'خراسان جنوبی',
];

const BASE_URL = import.meta.env.BASE_URL;

export const MEDIA_ASSETS = {
  realBagPhoto: '/assets/aistudio/image_e0ae515b.png',
  singleCubeSachet: '/assets/aistudio/image_a28283d1.png',
  exportBoxesLineup: '/assets/aistudio/image_2e03b459.png',
  pack700gPhoto: '/assets/aistudio/image_6003291e.png',
  fullProductLineup: '/assets/aistudio/image_a1620f09.png',
  heroSamovarTea: `${BASE_URL}src/assets/images/hero_samovar_tea_sugar_pure_1795125225504.jpg`,
  heroTeaSugar: `${BASE_URL}src/assets/images/hero_persian_tea_sugar_1795122350698.jpg`,
  brokenSugarBowl: `${BASE_URL}src/assets/images/product_broken_sugar_bowl_1795122889393.jpg`,
  householdTeaTray: `${BASE_URL}src/assets/images/product_household_tea_tray_1795122889524.jpg`,
  sugarCones: `${BASE_URL}src/assets/images/product_sugar_cones_1795122350303.jpg`,
  lumpSugarVacuum: `${BASE_URL}src/assets/images/product_lump_sugar_vacuum_1795122350445.jpg`,
  sugarCubesScoop: `${BASE_URL}src/assets/images/product_sugar_cubes_pack_1795122350279.jpg`,
  factoryInterior: `${BASE_URL}src/assets/images/factory_modern_sugar_refinery_1795122889734.jpg`,
} as const;

export const MEDIA_LIBRARY_OPTIONS: { label: string; path: string }[] = [
  { label: 'بسته ۵ کیلویی نایلون جلال اوغلو', path: MEDIA_ASSETS.realBagPhoto },
  { label: 'کامل محصولات (کارتن و کله‌قند و نایلون)', path: MEDIA_ASSETS.fullProductLineup },
  { label: 'بسته ۷۰۰ گرمی قند شکسته پختی', path: MEDIA_ASSETS.pack700gPhoto },
  { label: 'قند حبه تک‌نفره (ساشه تکی)', path: MEDIA_ASSETS.singleCubeSachet },
  { label: 'کارتن‌های ۳، ۵ و ۱۰ کیلویی صادراتی', path: MEDIA_ASSETS.exportBoxesLineup },
  { label: 'کاسه آبی قند شکسته', path: MEDIA_ASSETS.brokenSugarBowl },
  { label: 'قند کلوخه پخت در خلاء کنار چای', path: MEDIA_ASSETS.lumpSugarVacuum },
  { label: 'کله‌قند مخروطی سنتی', path: MEDIA_ASSETS.sugarCones },
  { label: 'سینی چای ایرانی و قندان نقره', path: MEDIA_ASSETS.householdTeaTray },
  { label: 'پیمانه چوبی قند حبه', path: MEDIA_ASSETS.sugarCubesScoop },
];

export const CATEGORY_TABS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'همه محصولات' },
  { id: 'shekasteh', label: 'قند شکسته پختی' },
  { id: 'kalleh', label: 'کله‌قند' },
  { id: 'kolookheh', label: 'قند کلوخه' },
  { id: 'wholesale', label: 'فروش عمده و تجاری' },
];

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'shekasteh-5kg',
    category: 'shekasteh',
    categoryLabel: 'قند شکسته پختی',
    name: 'قند شکسته پختی جلال اوغلو (بسته ۵ کیلویی)',
    shortDesc:
      'محصول شاخص کارخانه در بسته‌بندی نایلون مقاوم با تلرانس وزن دقیق و حبه‌های سفید یکدست.',
    fullDesc:
      'قند شکسته پختی جلال اوغلو حاصل تصفیه دقیق شکر سفید و پخت استاندارد است که بافتی متراکم، رنگ سفید شفاف و حلالیت متعادل برای مصرف روزانه خانواده‌ها، قهوه‌خانه‌ها و تالارها دارد.',
    image: MEDIA_ASSETS.realBagPhoto,
    imageContain: true,
    cookingMethod: 'پختی استاندارد',
    highlightNote: 'بسته اصلی کارخانه · ۵ کیلوگرم ± ۱۰ گرم',
    inStock: true,
    variants: [
      {
        id: '5kg-single',
        label: 'نایلون ۵ کیلوگرمی (خرده)',
        weightKg: 5,
        packagingType: 'نایلون چاپ‌دار کارخانه',
        minQty: 1,
      },
      {
        id: '5kg-wholesale-5',
        label: 'بسته عمده ۵ عددی (۲۵ کیلو)',
        weightKg: 25,
        packagingType: 'کیسه مادر ۲۵ کیلوگرمی',
        minQty: 1,
      },
    ],
    specs: [
      { label: 'وزن خالص', value: '۵ کیلوگرم ± ۱۰ گرم' },
      { label: 'نوع تولید', value: 'قند شکسته پختی' },
      { label: 'پروانه غذا و دارو', value: '۱۲/۱۳۳۰۴' },
      { label: 'کد استاندارد ملی', value: '۶۱۶۷۳۱۸۹۶۱' },
    ],
  },
  {
    id: 'shekasteh-700g',
    category: 'shekasteh',
    categoryLabel: 'قند شکسته پختی',
    name: 'قند شکسته پختی فروشگاهی (۷۰۰ گرمی)',
    shortDesc:
      'بسته‌بندی جدید ۷۰۰ گرمی با پنجره شفاف محصول، ویژه سوپرمارکت‌ها و فروشگاه‌های زنجیره‌ای.',
    fullDesc:
      'قند شکسته پختی ۷۰۰ گرمی جلال اوغلو با طراحی بسته‌بندی شکیل و بهداشتی، مناسب عرضه در قفسه فروشگاه‌ها و مصرف سریع خانگی بدون اشغال فضای زیاد.',
    image: MEDIA_ASSETS.pack700gPhoto,
    imageContain: true,
    cookingMethod: 'پختی درجه یک',
    highlightNote: 'بسته فروشگاهی · ۷۰۰ گرم خالص',
    inStock: true,
    variants: [
      {
        id: '700g-single',
        label: 'بسته ۷۰۰ گرمی',
        weightKg: 0.7,
        packagingType: 'سلفون چاپ‌دار پنجره‌دار',
        minQty: 1,
      },
      {
        id: '700g-pack12',
        label: 'کارتن ۱۲ عددی (۸.۴ کیلو)',
        weightKg: 8.4,
        packagingType: 'کارتن مادر ۱۲ بسته‌ای',
        minQty: 1,
      },
    ],
    specs: [
      { label: 'وزن خالص', value: '۷۰۰ گرم' },
      { label: 'بسته‌بندی', value: 'سلفون مقاوم با پنجره شفاف' },
      { label: 'نوع قند', value: 'قند شکسته پختی درجه یک' },
      { label: 'مناسب برای', value: 'فروشگاه‌ها و مصارف روزانه' },
    ],
  },
  {
    id: 'single-cube-sachet',
    category: 'wholesale',
    categoryLabel: 'فروش عمده و تجاری',
    name: 'قند حبه تک‌نفره بهداشتی جلال اوغلو',
    shortDesc:
      'بسته‌بندی تک‌نفره بهداشتی ویژه هتل‌ها، کافه‌ها، رستوران‌ها، قطار و پروازها و مراسم.',
    fullDesc:
      'قند حبه تک‌نفره (ساشه دوتایی/تکی) جلال اوغلو با روکش سلفونی قرمز و سفید، حداکثر بهداشت را در پذیرایی رستورانی، هتلداری، اداری و مجالس فراهم می‌کند.',
    image: MEDIA_ASSETS.singleCubeSachet,
    imageContain: true,
    cookingMethod: 'بسته‌بندی تک‌نفره مکانیزه',
    highlightNote: 'ویژه کافه‌ها، هتل‌ها و سازمان‌ها',
    inStock: true,
    variants: [
      {
        id: 'sachet-2kg',
        label: 'کارتن ۲ کیلوگرمی تک‌نفره',
        weightKg: 2,
        packagingType: 'کارتن ساشه هتلی',
        minQty: 1,
      },
      {
        id: 'sachet-5kg',
        label: 'کارتن ۵ کیلوگرمی سازمانی',
        weightKg: 5,
        packagingType: 'کارتن عمده هتلداری',
        minQty: 1,
      },
    ],
    specs: [
      { label: 'نوع عرضه', value: 'بسته‌بندی تک‌نفره بهداشتی' },
      { label: 'بافت', value: 'حبه منظم و سریع‌الحل' },
      { label: 'کاربرد', value: 'هتل، کافی‌شاپ، اداره و تالار' },
      { label: 'چاپ بسته', value: 'نشان اصلی جلال اوغلو' },
    ],
  },
  {
    id: 'kolookheh-vacuum',
    category: 'kolookheh',
    categoryLabel: 'قند کلوخه',
    name: 'قند کلوخه پخت در خلاء جلال اوغلو',
    shortDesc:
      'پخت تحت خلاء با بلورهای درخشان، بافت ترد و طعم خالص؛ عرضه در کارتن ۳ و ۵ کیلویی.',
    fullDesc:
      'قند کلوخه پخت در خلاء با فناوری تبخیر تحت فشار پایین تولید می‌شود تا بلورهای شکر با حداکثر خلوص و سفیدی طبیعی شکل بگیرند و در مجاورت چای داغ به‌سرعت و یکنواخت حل شوند.',
    image: MEDIA_ASSETS.lumpSugarVacuum,
    cookingMethod: 'پخت در خلاء',
    highlightNote: 'پخت در خلاء · کارتن ۳ و ۵ کیلویی',
    inStock: true,
    variants: [
      {
        id: 'kolookheh-3kg',
        label: 'کارتن ۳ کیلوگرمی (خلاء)',
        weightKg: 3,
        packagingType: 'کارتن سرمه‌ای جلال اوغلو',
        minQty: 1,
      },
      {
        id: 'kolookheh-5kg',
        label: 'کارتن ۵ کیلوگرمی صادراتی',
        weightKg: 5,
        packagingType: 'کارتن ۵ کیلویی پلمپ',
        minQty: 1,
      },
      {
        id: 'kolookheh-bulk-20',
        label: 'بسته عمده ۲۰ کیلوگرمی',
        weightKg: 20,
        packagingType: 'بسته ۴ کارتنه ۲۰ کیلویی',
        minQty: 1,
      },
    ],
    specs: [
      { label: 'فناوری تولید', value: 'پخت در خلاء (Vacuum)' },
      { label: 'ویژگی بافت', value: 'ترد، درخشان و زودحل' },
      { label: 'اوزان عرضه', value: '۳، ۵ و ۲۰ کیلوگرم' },
      { label: 'کاربرد', value: 'پذیرایی، صادرات و خانوار' },
    ],
  },
  {
    id: 'kalleh-ghand',
    category: 'kalleh',
    categoryLabel: 'کله‌قند',
    name: 'کله‌قند سنتی و مجلسی آذربایجان',
    shortDesc:
      'کله‌قندهای مخروطی سفید و خوش‌تراش ارومیه برای مراسم سنتی، هدیه و مصرف کارگاهی.',
    fullDesc:
      'کله‌قند جلال اوغلو با رعایت اصالت قالب‌های مخروطی، استحکام بالا و سفیدی چشم‌نواز تولید شده و هم برای مراسم سنتی و عقد و هم برای کارگاه‌های قندشکنی عرضه می‌شود.',
    image: MEDIA_ASSETS.sugarCones,
    cookingMethod: 'قالب‌گیری سنتی و صنعتی',
    highlightNote: 'استحکام بالا · سفید شفاف',
    inStock: true,
    variants: [
      {
        id: 'kalleh-pair',
        label: 'جفت کله‌قند استاندارد (حدود ۳.۵ کیلو)',
        weightKg: 3.5,
        packagingType: 'سلفون محافظ دو عددی',
        minQty: 1,
      },
      {
        id: 'kalleh-carton',
        label: 'کارتن عمده ۱۲ عددی (حدود ۲۱ کیلو)',
        weightKg: 21,
        packagingType: 'کارتن ضخیم حمل‌ونقل',
        minQty: 1,
      },
    ],
    specs: [
      { label: 'شکل ظاهری', value: 'مخروطی کامل و بدون لب‌پریدگی' },
      { label: 'میزان خلوص', value: 'ساکارز بالای ۹۹.۸٪' },
      { label: 'عرضه', value: 'تکی، جفتی و کارتن عمده' },
      { label: 'مناسب برای', value: 'مراسم، شیرینی‌پزی و قندشکنی' },
    ],
  },
  {
    id: 'carton-lineup-10kg',
    category: 'wholesale',
    categoryLabel: 'فروش عمده و تجاری',
    name: 'کارتن‌های تجاری ۳، ۵ و ۱۰ کیلویی درجه یک',
    shortDesc:
      'کارتن‌های صادراتی و عمده قند شکسته درجه یک و کلوخه خلاء با بسته‌بندی مستحکم کارخانه‌ای.',
    fullDesc:
      'تمامی تولیدات کارخانه قند جلال اوغلو علاوه بر کیسه‌های نایلونی ۱.۸، ۳ و ۵ کیلوگرمی، در کارتن‌های ۳، ۵ و ۱۰ کیلوگرمی ویژه بنکداران، شرکت‌های پخش و صادرات عرضه می‌گردد.',
    image: MEDIA_ASSETS.exportBoxesLineup,
    cookingMethod: 'پخت در خلاء و پختی درجه یک',
    highlightNote: 'کارتن ۳، ۵ و ۱۰ کیلوگرمی · ارسال مستقیم',
    inStock: true,
    variants: [
      {
        id: 'box-10kg',
        label: 'کارتن ۱۰ کیلوگرمی شکسته درجه یک',
        weightKg: 10,
        packagingType: 'کارتن صادراتی ۱۰ کیلویی',
        minQty: 1,
      },
      {
        id: 'box-50kg',
        label: 'بسته ۵ کارتنه (۵۰ کیلوگرم)',
        weightKg: 50,
        packagingType: '۵ کارتن ۱۰ کیلوگرمی',
        minQty: 1,
      },
      {
        id: 'bulk-250kg',
        label: 'محموله نیم‌پالت ۲۵۰ کیلوگرمی',
        weightKg: 250,
        packagingType: 'چیدمان پالتی کارخانه‌ای',
        minQty: 1,
      },
    ],
    specs: [
      { label: 'اوزان کارتن', value: '۳، ۵ و ۱۰ کیلوگرم' },
      { label: 'نوع بارگیری', value: 'مستقیم از درب کارخانه ارومیه' },
      { label: 'تضمین کیفیت', value: 'درجه یک صادراتی' },
      { label: 'پاسخگویی فروش', value: '۰۴۴-۳۲۷۲۳۷۳۰' },
    ],
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ord-seed-1',
    trackingCode: 'JO-482910',
    source: 'cart',
    orderType: 'wholesale',
    customerName: 'مرتضی محمدی (پخش مواد غذایی سهند)',
    phone: '09143418820',
    address: {
      province: 'آذربایجان شرقی',
      city: 'تبریز',
      street: 'خیابان امام خمینی، بازار بزرگ، سرای حاجی حسن، پلاک ۱۴',
      postalCode: '5133845120',
    },
    items: [
      {
        productId: 'shekasteh-5kg',
        productName: 'قند شکسته پختی جلال اوغلو (بسته ۵ کیلویی)',
        variantId: '5kg-wholesale-5',
        variantLabel: 'بسته عمده ۵ عددی (۲۵ کیلو)',
        weightKg: 25,
        quantity: 4,
      },
      {
        productId: 'carton-lineup-10kg',
        productName: 'کارتن‌های تجاری ۳، ۵ و ۱۰ کیلویی درجه یک',
        variantId: 'box-10kg',
        variantLabel: 'کارتن ۱۰ کیلوگرمی شکسته درجه یک',
        weightKg: 10,
        quantity: 5,
      },
    ],
    totalWeightKg: 150,
    notes: 'ارسال با باربری صبح انجام شود.',
    status: 'contacted',
    createdAt: '۱۴۰۵/۰۹/۰۵ - ۱۰:۱۵',
    createdAtIso: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-seed-2',
    trackingCode: 'INQ-73912',
    source: 'wholesale_form',
    orderType: 'wholesale',
    customerName: 'هتل و تالار آراز',
    companyName: 'مجموعه پذیرایی آراز ارومیه',
    phone: '04433451290',
    address: {
      province: 'آذربایجان غربی',
      city: 'ارومیه',
      street: 'بلوار حسنی، کوچه سوم، پلاک ۲۸',
      postalCode: '5715934811',
    },
    items: [
      {
        productId: 'single-cube-sachet',
        productName: 'قند حبه تک‌نفره بهداشتی جلال اوغلو',
        variantId: 'sachet-5kg',
        variantLabel: 'کارتن ۵ کیلوگرمی سازمانی',
        weightKg: 5,
        quantity: 10,
      },
    ],
    totalWeightKg: 50,
    notes: 'استعلام همکاری ماهانه برای قند تک‌نفره و قند کلوخه.',
    status: 'pending',
    createdAt: '۱۴۰۵/۰۹/۰۶ - ۰۹:۴۰',
    createdAtIso: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-seed-3',
    trackingCode: 'JO-391045',
    source: 'cart',
    orderType: 'wholesale',
    customerName: 'شرکت پخش خزر (رستمی)',
    phone: '09112345678',
    address: {
      province: 'گیلان',
      city: 'رشت',
      street: 'جاده انزلی، شهرک صنعتی سپیدرود، بلوک B پلاک ۹',
      postalCode: '4199613451',
    },
    items: [
      {
        productId: 'kolookheh-vacuum',
        productName: 'قند کلوخه پخت در خلاء جلال اوغلو',
        variantId: 'kolookheh-bulk-20',
        variantLabel: 'بسته عمده ۲۰ کیلوگرمی',
        weightKg: 20,
        quantity: 12,
      },
    ],
    totalWeightKg: 240,
    notes: 'تسویه کامل انجام شد؛ بارنامه صادر گردید.',
    status: 'shipped',
    createdAt: '۱۴۰۵/۰۹/۰۲ - ۱۴:۲۰',
    createdAtIso: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-seed-4',
    trackingCode: 'JO-274518',
    source: 'cart',
    orderType: 'retail',
    customerName: 'سعید فرهادی',
    phone: '09124489012',
    address: {
      province: 'تهران',
      city: 'تهران',
      street: 'خیابان پیروزی، خیابان پرستار، پلاک ۶۲، واحد ۳',
      postalCode: '1768734115',
    },
    items: [
      {
        productId: 'shekasteh-700g',
        productName: 'قند شکسته پختی فروشگاهی (۷۰۰ گرمی)',
        variantId: '700g-pack12',
        variantLabel: 'کارتن ۱۲ عددی (۸.۴ کیلو)',
        weightKg: 8.4,
        quantity: 2,
      },
    ],
    totalWeightKg: 16.8,
    notes: 'درخواست تغییر زمان ارسال و لغو به درخواست مشتری.',
    status: 'cancelled',
    createdAt: '۱۴۰۵/۰۸/۲۰ - ۱۶:۱۰',
    createdAtIso: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000).toISOString(),
  },
];