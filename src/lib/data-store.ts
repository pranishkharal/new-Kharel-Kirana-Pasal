// ============================================================================
// NEW KHAREL KIRANA PASAL — ATOMIC DATA STORE & REPOSITORY
// Persistent file-backed + Supabase ready data management engine
// ============================================================================

import fs from 'fs';
import { createHash, randomBytes } from 'node:crypto';
import path from 'path';
import { hashPassword, verifyPassword } from './security';
import { nepalMobile } from './sanitize';
import {
  ShopSettings,
  Category,
  Product,
  Order,
  OrderItem,
  OrderStatusHistory,
  InventoryLog,
  OrderPlacementPayload,
  DashboardStats,
  OrderStatus,
  PaymentStatus,
  PaymentMethod,
  StockMovementType,
  CustomerPaymentSummary,
} from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const DB_BACKUP_FILE = path.join(DATA_DIR, 'db.backup.json');

interface CustomerAccount {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  joined: string;
}

interface PhoneSignup {
  tokenHash: string;
  codeHash: string;
  phone: string;
  shop: string;
  expires: number;
  registration?: { name: string; passwordHash: string };
}

interface DatabaseSchema {
  customers?: (CustomerAccount & { passwordHash?: string })[];
  phoneSignups?: PhoneSignup[];
  customerSessions?: { hash: string; customerId: string; expires: number }[];
  settings: ShopSettings;
  categories: Category[];
  products: Product[];
  inventoryLogs: InventoryLog[];
  orders: Order[];
  orderItems: OrderItem[];
  orderStatusHistory: OrderStatusHistory[];
}

// Initial Default Seed Data
const DEFAULT_SETTINGS: ShopSettings = {
  id: 'settings-001',
  shop_name: 'New Kharel Kirana Pasal',
  shop_name_nepali: 'न्यु खरेल किराना पसल',
  tagline: '९ वर्षभन्दा बढीको स्थानीय विश्वसनीयता र गुणस्तरीय किराना सेवा',
  address: 'Tulsipur-9, Beluwa, Dang, Nepal',
  landmark: 'Pulchowk, Pateya Khola Pul pachhi Dhakeri/Doghre jane bato, left side (पतेया खोला पुल पछि दोगहरे जाने बाटो, देब्रे तर्फ)',
  phone: '9848113881',
  whatsapp: '9848113881',
  email: null,
  opening_time: '06:30 AM',
  closing_time: '07:30 PM',
  weekly_off_notes: 'Open daily 6:30 AM – 7:30 PM (Saturday hours may vary; please call ahead)',
  currency: 'NPR',
  currency_symbol: 'रु.',
  pickup_instructions: 'Please present your Order Number and Name at the counter. Inspect your goods, pay cash, and collect your order.',
  is_accepting_orders: true,
  min_order_amount: 50.0,
  mobile_banking_enabled: true,
  bank_name: null,
  bank_account_name: null,
  bank_account_number: null,
  bank_branch: null,
  mobile_banking_instructions:
    'Scan our shop Mobile Banking / Fonepay QR at the counter when picking up, or call 9848113881 to confirm bank details before sending.',
  mobile_banking_qr_url: null,
};

const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-01',
    name: 'Rice & Grains',
    nepali_name: 'चामल र अन्न',
    slug: 'rice-grains',
    description: 'प्रिमियम जिरा मसिनो, बासमती र दैनिक उपभोग्य चामल',
    icon_name: 'Wheat',
    display_order: 1,
    is_active: true,
  },
  {
    id: 'cat-02',
    name: 'Pulses & Lentils',
    nepali_name: 'दाल र गेडागुडी',
    slug: 'pulses-lentils',
    description: 'रहर, मुसुरो, मास, चना र केराउका दालहरू',
    icon_name: 'CircleDot',
    display_order: 2,
    is_active: true,
  },
  {
    id: 'cat-03',
    name: 'Flours & Grains',
    nepali_name: 'आटा, मैदा र सुजी',
    slug: 'flours-grains',
    description: 'ताजा चक्की आटा, मैदा, सुजी र बेसन',
    icon_name: 'Boxes',
    display_order: 3,
    is_active: true,
  },
  {
    id: 'cat-04',
    name: 'Cooking Oils & Ghee',
    nepali_name: 'खाने तेल र घ्यु',
    slug: 'cooking-oils',
    description: 'शुद्ध तोरीको तेल, सूर्यमुखी तेल र वनस्पति घ्यु',
    icon_name: 'Droplet',
    display_order: 4,
    is_active: true,
  },
  {
    id: 'cat-05',
    name: 'Spices & Seasonings',
    nepali_name: 'मसला, बेसार र नुन',
    slug: 'spices-seasonings',
    description: 'शुद्ध धुलो तथा गोटा मसला, आयो नुन र बेसार',
    icon_name: 'Flame',
    display_order: 5,
    is_active: true,
  },
  {
    id: 'cat-06',
    name: 'Tea, Sugar & Sweeteners',
    nepali_name: 'चियापत्ती र चिनी',
    slug: 'tea-sugar',
    description: 'टोकला, सीटीसी चिया, सेतो चिनी र सक्खर',
    icon_name: 'Coffee',
    display_order: 6,
    is_active: true,
  },
  {
    id: 'cat-07',
    name: 'Biscuits & Snacks',
    nepali_name: 'बिस्कुट, चाउचाउ र खाजा',
    slug: 'biscuits-snacks',
    description: 'वाईवाई, करेन्ट, म्यागी, पार्ले-जी, डाइजेस्टिभ र भुजिया',
    icon_name: 'Utensils',
    display_order: 7,
    is_active: true,
  },
  {
    id: 'cat-08',
    name: 'Beverages & Soft Drinks',
    nepali_name: 'पेय पदार्थ र जुस',
    slug: 'beverages-drinks',
    description: 'कोकाकोला, फ्यान्टा, स्प्राइट, फ्रुटी र रियल जुस',
    icon_name: 'CupSoda',
    display_order: 8,
    is_active: true,
  },
  {
    id: 'cat-09',
    name: 'Puja & Ritual Essentials',
    nepali_name: 'पूजा सामग्री र अगरबत्ती',
    slug: 'puja-essentials',
    description: 'अगरबत्ती, कपुर, धुप, दियो बत्ती र रोली अक्षता',
    icon_name: 'Sparkles',
    display_order: 9,
    is_active: true,
  },
  {
    id: 'cat-10',
    name: 'Cleaning & Personal Care',
    nepali_name: 'साबुन, सर्फ र सरसफाइ',
    slug: 'cleaning-hygiene',
    description: 'लुगा धुने सर्फ, नुहाउने साबुन, कोलगेट र हार्पिक',
    icon_name: 'Sparkle',
    display_order: 10,
    is_active: true,
  },
];

const DEFAULT_PRODUCTS: Product[] = [
  // Rice
  {
    id: 'prod-01',
    category_id: 'cat-01',
    sku: 'RICE-JM-25KG',
    name: 'Jeera Masino Rice (25kg Sack)',
    nepali_name: 'जिरा मसिनो चामल (२५ केजी बोरा)',
    description: 'उच्च गुणस्तरको दैनिक उपभोग्य जिरा मसिनो चामल। मिठास र बास्नादार दाना।',
    price: 2450.0,
    discount_price: 2380.0,
    unit: 'bori',
    stock_quantity: 45,
    low_stock_threshold: 10,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/jeera-rice.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-02',
    category_id: 'cat-01',
    sku: 'RICE-BAS-01KG',
    name: 'Special Basmati Rice (1kg)',
    nepali_name: 'स्पेशल बासमती चामल (१ केजी)',
    description: 'लामो दाना भएको सुगन्धित बासमती चामल, पुलाउ तथा विशेष परिकारका लागि उपयुक्त।',
    price: 185.0,
    discount_price: null,
    unit: 'kg',
    stock_quantity: 80,
    low_stock_threshold: 15,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/basmati-rice.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-03',
    category_id: 'cat-01',
    sku: 'RICE-SONA-25KG',
    name: 'Sona Mansuli Rice (25kg Sack)',
    nepali_name: 'सोना मन्सुली चामल (२५ केजी बोरा)',
    description: 'दैनिक भात खानको लागि सबैभन्दा किफायती र राम्रो चामल।',
    price: 1950.0,
    discount_price: null,
    unit: 'bori',
    stock_quantity: 32,
    low_stock_threshold: 8,
    is_featured: false,
    is_active: true,
    image_url: '/images/products/sona-mansuli.svg',
    created_at: new Date().toISOString(),
  },
  // Pulses
  {
    id: 'prod-04',
    category_id: 'cat-02',
    sku: 'DAL-RAHAR-01KG',
    name: 'Rahar Dal / Toor Dal (1kg)',
    nepali_name: 'रहर दाल (१ केजी)',
    description: 'पहेंलो सफा र स्वादिलो रहर दाल, सजिलै पाक्ने।',
    price: 220.0,
    discount_price: 210.0,
    unit: 'kg',
    stock_quantity: 90,
    low_stock_threshold: 20,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/rahar-dal.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-05',
    category_id: 'cat-02',
    sku: 'DAL-MUSURO-01KG',
    name: 'Musuro Dal / Red Lentil (1kg)',
    nepali_name: 'मुसुरो दाल (१ केजी)',
    description: 'राम्रोसँग केलाइएको रातो मुसुरो दाल।',
    price: 170.0,
    discount_price: null,
    unit: 'kg',
    stock_quantity: 110,
    low_stock_threshold: 25,
    is_featured: false,
    is_active: true,
    image_url: '/images/products/musuro-dal.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-06',
    category_id: 'cat-02',
    sku: 'DAL-CHANA-01KG',
    name: 'Chana Dal (1kg)',
    nepali_name: 'चना दाल (१ केजी)',
    description: 'सफा, ठूलो दाना भएको स्वादिलो चना दाल।',
    price: 160.0,
    discount_price: null,
    unit: 'kg',
    stock_quantity: 65,
    low_stock_threshold: 15,
    is_featured: false,
    is_active: true,
    image_url: '/images/products/chana-dal.svg',
    created_at: new Date().toISOString(),
  },
  // Flours
  {
    id: 'prod-07',
    category_id: 'cat-03',
    sku: 'FLOUR-ATTA-05KG',
    name: 'Chakki Fresh Atta (5kg Pack)',
    nepali_name: 'चक्की ताजा आटा (५ केजी प्याकेट)',
    description: '१००% शुद्ध गहुँको चक्की आटा, नरम र फुल्ने रोटीका लागि।',
    price: 410.0,
    discount_price: 395.0,
    unit: 'packet',
    stock_quantity: 50,
    low_stock_threshold: 12,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/chakki-atta.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-08',
    category_id: 'cat-03',
    sku: 'FLOUR-BESAN-500G',
    name: 'Chana Besan (500g Pack)',
    nepali_name: 'चनाको बेसन (५०० ग्राम)',
    description: 'पकोडा र कढीका लागि १००% शुद्ध चनाको बेसन।',
    price: 90.0,
    discount_price: null,
    unit: 'packet',
    stock_quantity: 45,
    low_stock_threshold: 10,
    is_featured: false,
    is_active: true,
    image_url: '/images/products/besan.svg',
    created_at: new Date().toISOString(),
  },
  // Oils
  {
    id: 'prod-09',
    category_id: 'cat-04',
    sku: 'OIL-MUSTARD-01L',
    name: 'Pure Mustard Oil / Tori ko Tel (1 Litre)',
    nepali_name: 'शुद्ध तोरीको तेल (१ लिटर पाउच)',
    description: 'गाढा स्वाद र प्राकृतिक बास्ना भएको शुद्ध तोरीको तेल।',
    price: 260.0,
    discount_price: 250.0,
    unit: 'litre',
    stock_quantity: 120,
    low_stock_threshold: 25,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/mustard-oil.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-10',
    category_id: 'cat-04',
    sku: 'OIL-SUNFLOWER-01L',
    name: 'Refined Sunflower Oil (1 Litre)',
    nepali_name: 'सूर्यमुखी तेल (१ लिटर पाउच)',
    description: 'हलुका र स्वास्थ्यवर्द्धक रिफाइन्ड सनफ्लावर तेल।',
    price: 240.0,
    discount_price: null,
    unit: 'litre',
    stock_quantity: 95,
    low_stock_threshold: 20,
    is_featured: false,
    is_active: true,
    image_url: '/images/products/sunflower-oil.svg',
    created_at: new Date().toISOString(),
  },
  // Spices & Salt
  {
    id: 'prod-11',
    category_id: 'cat-05',
    sku: 'SPICE-TURMERIC-200G',
    name: 'Pure Turmeric Powder / Besar (200g)',
    nepali_name: 'शुद्ध बेसार धुलो (२०० ग्राम)',
    description: 'नेपाली घरेलु खानाको लागि प्राकृतिक रङ्ग र बास्ना दिने बेसार।',
    price: 90.0,
    discount_price: null,
    unit: 'packet',
    stock_quantity: 85,
    low_stock_threshold: 20,
    is_featured: false,
    is_active: true,
    image_url: '/images/products/turmeric.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-12',
    category_id: 'cat-05',
    sku: 'SPICE-SALT-AAYO-01KG',
    name: 'Aayo Nun / Iodized Salt (1kg Pack)',
    nepali_name: 'आयो नुन (१ केजी प्याकेट)',
    description: 'स्वास्थ्यका लागि आयोडिनयुक्त नेपाल सरकार प्रमाणित आयो नुन।',
    price: 26.0,
    discount_price: null,
    unit: 'packet',
    stock_quantity: 200,
    low_stock_threshold: 40,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/aayo-nun.svg',
    created_at: new Date().toISOString(),
  },
  // Tea & Sugar
  {
    id: 'prod-13',
    category_id: 'cat-06',
    sku: 'TEA-TOKLA-500G',
    name: 'Tokla CTC Tea (500g Pack)',
    nepali_name: 'टोकला सीटीसी चिया (५०० ग्राम)',
    description: 'कडा लिकर र उत्कृष्ट स्वाद दिने प्रसिद्ध नेपाली चिया।',
    price: 260.0,
    discount_price: 245.0,
    unit: 'packet',
    stock_quantity: 90,
    low_stock_threshold: 20,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/tokla-tea.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-14',
    category_id: 'cat-06',
    sku: 'SUGAR-WHITE-01KG',
    name: 'White Refined Sugar / Chini (1kg)',
    nepali_name: 'सेतो चिनी (१ केजी)',
    description: 'सफा, सेतो दाना भएको गुणस्तरीय चिनी।',
    price: 105.0,
    discount_price: null,
    unit: 'kg',
    stock_quantity: 180,
    low_stock_threshold: 30,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/white-sugar.svg',
    created_at: new Date().toISOString(),
  },
  // Snacks
  {
    id: 'prod-15',
    category_id: 'cat-07',
    sku: 'NOODLE-WAIWAI-75G',
    name: 'Wai Wai Instant Noodles (Pack of 1)',
    nepali_name: 'वाई वाई चाउचाउ (१ प्याकेट)',
    description: 'नेपालको सबैभन्दा लोकप्रिय स्वादिलो चाउचाउ।',
    price: 25.0,
    discount_price: null,
    unit: 'packet',
    stock_quantity: 240,
    low_stock_threshold: 50,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/wai-wai.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-16',
    category_id: 'cat-07',
    sku: 'NOODLE-CURRENT-HOT',
    name: 'Current 2X Spicy Noodles',
    nepali_name: 'करेन्ट २X पिरो चाउचाउ',
    description: 'अत्यधिक पिरो र स्वादिलो करेन्ट नुडल्स।',
    price: 50.0,
    discount_price: null,
    unit: 'packet',
    stock_quantity: 120,
    low_stock_threshold: 25,
    is_featured: false,
    is_active: true,
    image_url: '/images/products/current-noodles.svg',
    created_at: new Date().toISOString(),
  },
  // Beverages
  {
    id: 'prod-17',
    category_id: 'cat-08',
    sku: 'DRINK-COKE-500ML',
    name: 'Coca-Cola (500ml Pet Bottle)',
    nepali_name: 'कोका-कोला (५०० मिलि)',
    description: 'रिफ्रेसिङ चिसो कोका-कोला।',
    price: 65.0,
    discount_price: null,
    unit: 'bottle',
    stock_quantity: 90,
    low_stock_threshold: 20,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/coca-cola.svg',
    created_at: new Date().toISOString(),
  },
  // Cleaning
  {
    id: 'prod-18',
    category_id: 'cat-10',
    sku: 'CLEAN-SURF-EXCEL-01KG',
    name: 'Surf Excel Quick Wash (1kg Pack)',
    nepali_name: 'सर्फ एक्सेल (१ केजी)',
    description: 'कपडाको कडा मैला हटाउने उत्कृष्ट सर्फ।',
    price: 275.0,
    discount_price: 260.0,
    unit: 'packet',
    stock_quantity: 60,
    low_stock_threshold: 15,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/surf-excel.svg',
    created_at: new Date().toISOString(),
  },
  {
    id: 'prod-19',
    category_id: 'cat-10',
    sku: 'CLEAN-DETTOL-SOAP-100G',
    name: 'Dettol Original Germ Protection Soap',
    nepali_name: 'डेटोल साबुन (१०० ग्राम)',
    description: 'रोगका कीटाणुबाट जोगाउने सुरक्षित नुहाउने साबुन।',
    price: 60.0,
    discount_price: null,
    unit: 'piece',
    stock_quantity: 110,
    low_stock_threshold: 25,
    is_featured: false,
    is_active: true,
    image_url: '/images/products/dettol-soap.svg',
    created_at: new Date().toISOString(),
  },
  // Puja
  {
    id: 'prod-20',
    category_id: 'cat-09',
    sku: 'PUJA-AGARBATTI-ZED',
    name: 'Zed Black Premium Agarbatti (Box)',
    nepali_name: 'जेड ब्ल्याक प्रिमियम अगरबत्ती',
    description: 'सुगन्धित लामो समयसम्म बल्ने अगरबत्ती।',
    price: 60.0,
    discount_price: null,
    unit: 'packet',
    stock_quantity: 100,
    low_stock_threshold: 20,
    is_featured: true,
    is_active: true,
    image_url: '/images/products/agarbatti.svg',
    created_at: new Date().toISOString(),
  },
];

function createInitialSchema(): DatabaseSchema {
  return {
    settings: DEFAULT_SETTINGS,
    categories: DEFAULT_CATEGORIES,
    products: DEFAULT_PRODUCTS,
    inventoryLogs: [],
    orders: [],
    orderItems: [],
    orderStatusHistory: [],
  };
}

// In-memory mtime-validated cache so high concurrent traffic does not block on JSON disk parses
let cachedDb: DatabaseSchema | null = null;
let cachedMtimeMs = 0;

function renameWithRetry(src: string, dest: string): void {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      fs.renameSync(src, dest);
      return;
    } catch (err: any) {
      if ((err?.code === 'EPERM' || err?.code === 'EBUSY') && attempt < 2) {
        continue;
      }
      throw err;
    }
  }
}

// Helper to safely load or recover database without wiping real store orders
function getDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    if (fs.existsSync(DB_BACKUP_FILE)) {
      try {
        const backupRaw = fs.readFileSync(DB_BACKUP_FILE, 'utf-8');
        const recovered = JSON.parse(backupRaw);
        saveDb(recovered);
        return recovered;
      } catch (backupErr) {
        console.error('Failed to recover from db.backup.json:', backupErr);
      }
    }
    const initialDb = createInitialSchema();
    saveDb(initialDb);
    return initialDb;
  }

  try {
    const stat = fs.statSync(DB_FILE);
    if (cachedDb && stat.mtimeMs === cachedMtimeMs) {
      return cachedDb;
    }
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(content) as DatabaseSchema;
    cachedDb = parsed;
    cachedMtimeMs = stat.mtimeMs;
    return parsed;
  } catch (err) {
    console.error('Error reading DB_FILE:', err);

    // Preserve unreadable file for manual inspection before recovery
    try {
      const corruptCopy = `${DB_FILE}.corrupt.${Date.now()}`;
      fs.copyFileSync(DB_FILE, corruptCopy);
    } catch {
      // ignore backup copy error
    }

    if (fs.existsSync(DB_BACKUP_FILE)) {
      try {
        const backupRaw = fs.readFileSync(DB_BACKUP_FILE, 'utf-8');
        const recovered = JSON.parse(backupRaw);
        saveDb(recovered);
        return recovered;
      } catch (backupErr) {
        console.error('Backup recovery failed:', backupErr);
      }
    }

    const initialDb = createInitialSchema();
    saveDb(initialDb);
    return initialDb;
  }
}

function getMutableDb(): DatabaseSchema {
  return structuredClone(getDb());
}

// Atomic file write using temporary swap + rolling local backup + cache sync
function saveDb(data: DatabaseSchema): void {
  if (data.phoneSignups) {
    data.phoneSignups = data.phoneSignups.filter(entry => entry.expires > Date.now());
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Keep inventory logs bounded so JSON database remains compact over long-term operation
  if (Array.isArray(data.inventoryLogs) && data.inventoryLogs.length > 5000) {
    data.inventoryLogs = data.inventoryLogs.slice(0, 5000);
  }

  const serialized = JSON.stringify(data, null, 2);

  // Maintain valid rolling backup before updating primary DB
  if (fs.existsSync(DB_FILE)) {
    try {
      const existing = fs.readFileSync(DB_FILE, 'utf-8');
      JSON.parse(existing);
      const backupTmp = `${DB_BACKUP_FILE}.tmp.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
      fs.writeFileSync(backupTmp, existing, 'utf-8');
      renameWithRetry(backupTmp, DB_BACKUP_FILE);
    } catch {
      // skip overwriting backup with broken file
    }
  }

  const tempPath = `${DB_FILE}.tmp.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  fs.writeFileSync(tempPath, serialized, 'utf-8');
  renameWithRetry(tempPath, DB_FILE);

  cachedDb = data;
  try {
    cachedMtimeMs = fs.statSync(DB_FILE).mtimeMs;
  } catch {
    cachedMtimeMs = Date.now();
  }
}

// ----------------------------------------------------------------------------
// SETTINGS
// ----------------------------------------------------------------------------
export const sessionSeconds = 7 * 24 * 60 * 60;

function sessionHash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function startCustomerSession(profile: Omit<CustomerAccount, 'joined'>, oldToken?: string) {
  const db = getMutableDb();
  db.customers ??= [];
  const existing = db.customers.find(customer => customer.id === profile.id);
  if (existing) Object.assign(existing, profile);
  else db.customers.push({ ...profile, joined: new Date().toISOString() });
  return issueCustomerSession(db, profile.id, oldToken);
}

function issueCustomerSession(db: DatabaseSchema, customerId: string, oldToken?: string) {
  const token = randomBytes(32).toString('hex');
  const oldHash = sessionHash(oldToken || '');
  db.customerSessions = (db.customerSessions || []).filter(session =>
    session.expires > Date.now() && session.hash !== oldHash);
  db.customerSessions.push({
    customerId, hash: sessionHash(token), expires: Date.now() + sessionSeconds * 1000,
  });
  saveDb(db);
  return token;
}

export function customerForSession(token?: string) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const db = getDb();
  const hash = sessionHash(token);
  const session = db.customerSessions?.find(entry => entry.hash === hash && entry.expires > Date.now());
  const account = session && db.customers?.find(customer => customer.id === session.customerId);
  if (!account) return null;
  const { id, name, email, phone, joined } = account;
  return { id, name, email, phone, joined };
}

// Sending the short SMS code doesn't grant a session. Only the browser holding
// the independent signup cookie can claim an approval from the shop.
export const signupSeconds = 30 * 60;

function smsCode(token: string) {
  const value = parseInt(sessionHash('sms:' + token).slice(0, 12), 16);
  return String(value % 100_000_000).padStart(8, '0');
}

export function pendingSignup(token?: string) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const hash = sessionHash(token);
  const entry = getDb().phoneSignups?.find(item => item.tokenHash === hash && item.expires > Date.now());
  if (!entry) return null;
  return { phone: entry.phone, shop: entry.shop, expires: entry.expires, code: smsCode(token) };
}

export function beginPhoneSignup(phone: string, name: string, password: string, priorToken?: string) {
  const db = getMutableDb();
  const shop = nepalMobile(db.settings.phone);
  if (!shop) return { error: 'Phone signup is unavailable. Please use Google.' };
  if (shop === phone) return { error: 'Use your own mobile number, different from the shop number.' };
  if (db.customers?.some(account => account.phone === phone)) {
    return { error: 'This number already has an account. Sign in with your password.' };
  }
  const token = randomBytes(32).toString('hex');
  const code = smsCode(token);
  const expires = Date.now() + signupSeconds * 1000;
  const priorHash = sessionHash(priorToken || '');
  db.phoneSignups = (db.phoneSignups || []).filter(item => item.tokenHash !== priorHash && item.expires > Date.now());
  if (db.phoneSignups.length >= 1000) return { error: 'Phone signup is busy. Please try later.' };
  db.phoneSignups.push({
    tokenHash: sessionHash(token), codeHash: sessionHash(phone + ':' + code), phone, shop, expires,
    registration: { name, passwordHash: hashPassword(password) },
  });
  saveDb(db);
  return { token, signup: { phone, shop, code, expires } };
}

export function approvePhoneSignup(sender: string, code: string) {
  const db = getMutableDb();
  const hash = sessionHash(sender + ':' + code);
  const match = db.phoneSignups?.find(item => item.phone === sender && item.codeHash === hash &&
    item.shop === nepalMobile(db.settings.phone) && item.expires > Date.now());
  if (!match?.registration || db.customers?.some(account => account.phone === sender)) return false;
  db.customers ??= [];
  db.customers.push({
    id: 'phone:' + randomBytes(16).toString('hex'), phone: sender,
    ...match.registration, joined: new Date().toISOString(),
  });
  // Discard all other pending applications for this phone, including their passwords.
  delete match.registration;
  db.phoneSignups = db.phoneSignups?.filter(item => item.phone !== sender || item === match);
  saveDb(db);
  return true;
}

export function claimPhoneSignup(token: string, oldToken?: string) {
  const hash = sessionHash(token);
  const entry = getDb().phoneSignups?.find(item => item.tokenHash === hash && item.expires > Date.now());
  if (!entry) return null;
  if (entry.registration) return 'pending';
  const db = getMutableDb();
  const customer = db.customers?.find(account => account.phone === entry.phone);
  if (!customer) return null;
  db.phoneSignups = db.phoneSignups?.filter(item => item.tokenHash !== hash);
  return issueCustomerSession(db, customer.id, oldToken);
}

export function signInByPhone(phone: string, password: string, oldToken?: string) {
  const customer = getDb().customers?.find(account => account.phone === phone);
  // Use the same expensive password check for an unknown number.
  if (!verifyPassword(password, customer?.passwordHash || 'unknown:00') || !customer) return null;
  const db = getMutableDb();
  db.phoneSignups = db.phoneSignups?.filter(item => item.phone !== phone);
  return issueCustomerSession(db, customer.id, oldToken);
}

export function endCustomerSession(token?: string) {
  if (!token) return;
  const db = getMutableDb();
  const hash = sessionHash(token);
  db.customerSessions = db.customerSessions?.filter(session => session.hash !== hash);
  saveDb(db);
}

export function recentOrdersFor(id: string) {
  return getDb().orders.filter(order => order.customer_id === id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5)
    .map(({ order_number, total_amount }) => ({ order_number, total_amount }));
}

export function customerAccounts() {
  const db = getDb();
  const latest = new Map<string, Order>();
  for (const order of db.orders) {
    if (!order.customer_id) continue;
    const prior = latest.get(order.customer_id);
    if (!prior || prior.created_at < order.created_at) latest.set(order.customer_id, order);
  }
  return (db.customers || []).map(({ id, name, email, phone, joined }) => ({
    name: name || latest.get(id)?.customer_name || '',
    email, joined, phone: phone || latest.get(id)?.customer_phone,
  })).reverse();
}

export async function getShopSettings(): Promise<ShopSettings> {
  const db = getDb();
  return { ...DEFAULT_SETTINGS, ...db.settings };
}

export async function updateShopSettings(
  partialSettings: Partial<ShopSettings>
): Promise<ShopSettings> {
  const db = getMutableDb();
  db.settings = {
    ...db.settings,
    ...partialSettings,
    updated_at: new Date().toISOString(),
  };
  saveDb(db);
  return db.settings;
}

// ----------------------------------------------------------------------------
// CATEGORIES
// ----------------------------------------------------------------------------
export async function getCategories(): Promise<Category[]> {
  const db = getDb();
  return db.categories
    .filter((c) => c.is_active)
    .sort((a, b) => a.display_order - b.display_order)
    .map((c) => ({
      ...c,
      product_count: db.products.filter(
        (p) => p.category_id === c.id && p.is_active
      ).length,
    }));
}

// ----------------------------------------------------------------------------
// PRODUCTS
// ----------------------------------------------------------------------------
export interface ProductQueryOptions {
  categorySlug?: string;
  categoryId?: string;
  search?: string;
  featuredOnly?: boolean;
  inStockOnly?: boolean;
  sortBy?: 'featured' | 'price_asc' | 'price_desc' | 'name';
  includeInactive?: boolean;
}

export async function getProducts(options: ProductQueryOptions = {}): Promise<Product[]> {
  const db = getDb();
  let items = db.products;

  if (!options.includeInactive) {
    items = items.filter((p) => p.is_active);
  }

  if (options.categorySlug) {
    const category = db.categories.find((c) => c.slug === options.categorySlug);
    if (category) {
      items = items.filter((p) => p.category_id === category.id);
    } else {
      return [];
    }
  } else if (options.categoryId) {
    items = items.filter((p) => p.category_id === options.categoryId);
  }

  if (options.featuredOnly) {
    items = items.filter((p) => p.is_featured);
  }

  if (options.inStockOnly) {
    items = items.filter((p) => p.stock_quantity > 0);
  }

  if (options.search) {
    const term = options.search.toLowerCase().trim();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        (p.nepali_name && p.nepali_name.toLowerCase().includes(term)) ||
        p.description.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term)
    );
  }

  // Populate category info
  const categoryMap = new Map(db.categories.map((c) => [c.id, c]));
  const enriched = items.map((p) => ({
    ...p,
    category_name: categoryMap.get(p.category_id)?.name,
    category_slug: categoryMap.get(p.category_id)?.slug,
  }));

  // Sort
  if (options.sortBy === 'price_asc') {
    enriched.sort((a, b) => (a.discount_price ?? a.price) - (b.discount_price ?? b.price));
  } else if (options.sortBy === 'price_desc') {
    enriched.sort((a, b) => (b.discount_price ?? b.price) - (a.discount_price ?? a.price));
  } else if (options.sortBy === 'name') {
    enriched.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    // default: featured first, then name
    enriched.sort((a, b) => {
      if (a.is_featured && !b.is_featured) return -1;
      if (!a.is_featured && b.is_featured) return 1;
      return a.name.localeCompare(b.name);
    });
  }

  return enriched;
}

export async function getProductById(id: string): Promise<Product | null> {
  const db = getDb();
  const product = db.products.find((p) => p.id === id);
  if (!product) return null;
  const category = db.categories.find((c) => c.id === product.category_id);
  return {
    ...product,
    category_name: category?.name,
    category_slug: category?.slug,
  };
}

export async function upsertProduct(product: Partial<Product> & { name: string; price: number; unit: string; category_id: string }): Promise<Product> {
  const db = getMutableDb();
  const now = new Date().toISOString();

  if (product.id) {
    const idx = db.products.findIndex((p) => p.id === product.id);
    if (idx !== -1) {
      const existing = db.products[idx];
      const updated: Product = {
        ...existing,
        ...product,
        updated_at: now,
      };
      db.products[idx] = updated;
      saveDb(db);
      return updated;
    }
  }

  // Create new
  const newProduct: Product = {
    id: `prod-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    category_id: product.category_id,
    sku: product.sku || `SKU-${Date.now().toString().slice(-6)}`,
    name: product.name,
    nepali_name: product.nepali_name || undefined,
    description: product.description || '',
    price: Number(product.price),
    discount_price: product.discount_price ? Number(product.discount_price) : null,
    unit: product.unit,
    stock_quantity: Number(product.stock_quantity ?? 0),
    low_stock_threshold: Number(product.low_stock_threshold ?? 5),
    is_featured: Boolean(product.is_featured),
    is_active: product.is_active !== undefined ? Boolean(product.is_active) : true,
    image_url: product.image_url || '/images/products/placeholder.svg',
    created_at: now,
  };

  db.products.push(newProduct);

  // Record initial stock inventory log
  if (newProduct.stock_quantity > 0) {
    db.inventoryLogs.push({
      id: `inv-${Date.now()}`,
      product_id: newProduct.id,
      product_name: newProduct.name,
      change_quantity: newProduct.stock_quantity,
      balance_after: newProduct.stock_quantity,
      movement_type: 'restock',
      notes: 'Initial stock on product creation',
      performed_by: 'admin',
      created_at: now,
    });
  }

  saveDb(db);
  return newProduct;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const db = getMutableDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  // Mark inactive rather than hard delete to preserve historical integrity
  db.products[idx].is_active = false;
  db.products[idx].updated_at = new Date().toISOString();
  saveDb(db);
  return true;
}

// ----------------------------------------------------------------------------
// INVENTORY & STOCK MANAGEMENT
// ----------------------------------------------------------------------------
export async function adjustProductStock(
  productId: string,
  changeQty: number,
  movementType: StockMovementType,
  notes: string,
  performedBy: string = 'admin'
): Promise<{ product: Product; log: InventoryLog }> {
  const db = getMutableDb();
  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    throw new Error(`Product not found: ${productId}`);
  }

  const newStock = product.stock_quantity + changeQty;
  if (newStock < 0) {
    throw new Error(`Cannot reduce stock below zero. Current stock: ${product.stock_quantity}, reduction: ${Math.abs(changeQty)}`);
  }

  product.stock_quantity = newStock;
  product.updated_at = new Date().toISOString();

  const log: InventoryLog = {
    id: `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    product_id: product.id,
    product_name: product.name,
    change_quantity: changeQty,
    balance_after: newStock,
    movement_type: movementType,
    notes,
    performed_by: performedBy,
    created_at: new Date().toISOString(),
  };

  db.inventoryLogs.unshift(log);
  saveDb(db);
  return { product, log };
}

export async function getInventoryLogs(productId?: string, limit: number = 100): Promise<InventoryLog[]> {
  const db = getDb();
  let logs = db.inventoryLogs;
  if (productId) {
    logs = logs.filter((l) => l.product_id === productId);
  }
  return logs.slice(0, limit);
}

// ----------------------------------------------------------------------------
// ORDERS & CHECKOUT (Shop Pickup Only, Cash at Counter)
// ----------------------------------------------------------------------------
export async function placePickupOrder(payload: OrderPlacementPayload): Promise<Order> {
  const db = getMutableDb();

  if (!db.settings.is_accepting_orders) {
    throw new Error('The shop is currently not accepting new online orders. Please call 9848113881.');
  }

  if (!payload.customer_name || !payload.customer_name.trim()) {
    throw new Error('Customer name is required.');
  }

  const cleanPhone = payload.customer_phone.trim();
  if (!/^9\d{9}$/.test(cleanPhone)) {
    throw new Error('A valid 10-digit Nepal mobile phone number is required (e.g. 9848113881).');
  }

  if (!payload.items || payload.items.length === 0) {
    throw new Error('Your cart is empty.');
  }

  // 1. Verify all products and atomically check stock
  const orderItems: OrderItem[] = [];
  let subtotal = 0;
  const now = new Date().toISOString();

  // Validate each item against current server database prices
  const productIds = new Set<string>();
  for (const item of payload.items) {
    if (productIds.has(item.product_id)) throw new Error('Combine duplicate items before ordering.');
    productIds.add(item.product_id);
    const product = db.products.find((p) => p.id === item.product_id);
    if (!product) {
      throw new Error(`Item ${item.product_id} no longer exists.`);
    }

    if (!product.is_active) {
      throw new Error(`Product "${product.name}" is currently unavailable.`);
    }

    if (item.quantity <= 0) {
      throw new Error(`Invalid quantity for "${product.name}".`);
    }

    if (product.stock_quantity < item.quantity) {
      throw new Error(
        `Insufficient stock for "${product.name}". Only ${product.stock_quantity} ${product.unit} available.`
      );
    }

    // Always use verified server price (anti-tamper)
    const officialPrice = product.discount_price ?? product.price;
    const itemSubtotal = officialPrice * item.quantity;
    subtotal += itemSubtotal;

    orderItems.push({
      product_id: product.id,
      product_name: product.name,
      unit: product.unit,
      unit_price: officialPrice,
      quantity: item.quantity,
      subtotal: itemSubtotal,
    });
  }

  if (subtotal < db.settings.min_order_amount) {
    throw new Error(
      `Minimum order amount for shop pickup is ${db.settings.currency_symbol} ${db.settings.min_order_amount}.`
    );
  }

  // 2. Decrement stock atomically and record inventory logs
  for (const item of payload.items) {
    const product = db.products.find((p) => p.id === item.product_id)!;
    product.stock_quantity -= item.quantity;
    product.updated_at = now;

    db.inventoryLogs.unshift({
      id: `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      product_id: product.id,
      product_name: product.name,
      change_quantity: -item.quantity,
      balance_after: product.stock_quantity,
      movement_type: 'order_deduct',
      notes: `Order placed by ${payload.customer_name}`,
      performed_by: 'customer_checkout',
      created_at: now,
    });
  }

  // 3. Generate unique sequential order number: NKP-YYYY-XXXX
  const year = new Date().getFullYear();
  const count = (db.orders.length + 1).toString().padStart(4, '0');
  const orderNumber = `NKP-${year}-${count}`;
  const orderId = `order-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const paymentMethod: PaymentMethod =
    payload.payment_method === 'MOBILE_BANKING' ? 'MOBILE_BANKING' : 'CASH_AT_SHOP';
  const cleanRef = payload.payment_reference?.trim() || undefined;
  const cleanBank = payload.payment_bank_name?.trim() || undefined;

  // Never mark paid automatically; if mobile banking ref provided, mark pending_verification
  const initialPaymentStatus: PaymentStatus =
    paymentMethod === 'MOBILE_BANKING' && cleanRef ? 'pending_verification' : 'unpaid';

  const newOrder: Order = {
    id: orderId,
    order_number: orderNumber,
    customer_name: payload.customer_name.trim(),
    customer_id: payload.customer_id,
    customer_email: payload.customer_email,
    customer_phone: cleanPhone,
    customer_notes: payload.customer_notes?.trim() || undefined,
    subtotal,
    total_amount: subtotal,
    status: 'pending',
    payment_status: initialPaymentStatus,
    payment_method: paymentMethod,
    payment_reference: cleanRef,
    payment_bank_name: cleanBank,
    created_at: now,
    updated_at: now,
    items: orderItems.map((oi) => ({
      ...oi,
      id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      order_id: orderId,
    })),
  };

  db.orders.unshift(newOrder);

  // Status history entry
  const paymentHistoryNote =
    paymentMethod === 'MOBILE_BANKING'
      ? cleanRef
        ? `Order placed online (Mobile Banking Ref: ${cleanRef}${cleanBank ? ` via ${cleanBank}` : ''}). Pending shop verification.`
        : 'Order placed online (Mobile Banking selected — pay at counter QR or transfer & verify).'
      : 'Order placed online (Cash at Shop Counter). Awaiting shop confirmation and preparation.';

  db.orderStatusHistory.push({
    id: `osh-${Date.now()}`,
    order_id: orderId,
    status: 'pending',
    notes: paymentHistoryNote,
    updated_by: 'customer',
    created_at: now,
  });

  saveDb(db);
  return newOrder;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  const db = getDb();
  const cleanNum = orderNumber.trim().toUpperCase();
  const order = db.orders.find((o) => o.order_number.toUpperCase() === cleanNum);
  if (!order) return null;

  const history = db.orderStatusHistory.filter((h) => h.order_id === order.id);
  return {
    ...order,
    status_history: history,
  };
}

export async function getOrdersByPhone(phone: string): Promise<Order[]> {
  const db = getDb();
  const cleanPhone = phone.replace(/\D/g, '');
  if (cleanPhone.length < 7) return [];

  return db.orders
    .filter((o) => o.customer_phone.replace(/\D/g, '').endsWith(cleanPhone) || o.customer_phone.replace(/\D/g, '') === cleanPhone)
    .map((order) => ({
      ...order,
      status_history: db.orderStatusHistory.filter((h) => h.order_id === order.id),
    }));
}

export async function trackOrders(query: string): Promise<Order[]> {
  const clean = query.trim();
  if (!clean) return [];

  // Check exact/case-insensitive Order Number first (e.g. NKP-2026-0001)
  if (clean.toUpperCase().startsWith('NKP-') || /[A-Za-z]/.test(clean)) {
    const byNum = await getOrderByNumber(clean);
    return byNum ? [byNum] : [];
  }

  // Otherwise search by Nepal Phone Number
  return getOrdersByPhone(clean);
}

export async function getOrderById(id: string): Promise<Order | null> {
  const db = getDb();
  const order = db.orders.find((o) => o.id === id);
  if (!order) return null;

  const history = db.orderStatusHistory.filter((h) => h.order_id === order.id);
  return {
    ...order,
    status_history: history,
  };
}

export async function getAllOrders(filter: { status?: OrderStatus; search?: string } = {}): Promise<Order[]> {
  const db = getDb();
  let orders = db.orders;

  if (filter.status) {
    orders = orders.filter((o) => o.status === filter.status);
  }

  if (filter.search) {
    const term = filter.search.toLowerCase().trim();
    orders = orders.filter(
      (o) =>
        o.order_number.toLowerCase().includes(term) ||
        o.customer_name.toLowerCase().includes(term) ||
        o.customer_phone.includes(term)
    );
  }

  return orders;
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  notes: string = '',
  updatedBy: string = 'staff'
): Promise<Order> {
  const db = getMutableDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) {
    throw new Error('Order not found');
  }

  const previousStatus = order.status;
  const now = new Date().toISOString();

  // If order is being cancelled, restore inventory
  if (newStatus === 'cancelled' && previousStatus !== 'cancelled') {
    if (order.items) {
      for (const item of order.items) {
        const product = db.products.find((p) => p.id === item.product_id);
        if (product) {
          product.stock_quantity += item.quantity;
          product.updated_at = now;

          db.inventoryLogs.unshift({
            id: `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            product_id: product.id,
            product_name: product.name,
            change_quantity: item.quantity,
            balance_after: product.stock_quantity,
            movement_type: 'order_cancel_restock',
            notes: `Restocked from cancelled order ${order.order_number}`,
            performed_by: updatedBy,
            created_at: now,
          });
        }
      }
    }
    order.cancelled_reason = notes || 'Cancelled by staff/owner';
  }

  // If order is completed, mark pickup time
  if (newStatus === 'completed') {
    order.pickup_verified_at = now;
  }

  order.status = newStatus;
  order.updated_at = now;

  db.orderStatusHistory.push({
    id: `osh-${Date.now()}`,
    order_id: orderId,
    status: newStatus,
    notes: notes || `Status updated from ${previousStatus} to ${newStatus}`,
    updated_by: updatedBy,
    created_at: now,
  });

  saveDb(db);
  return order;
}

export async function recordOrderPayment(
  orderId: string,
  paymentStatus: PaymentStatus,
  updatedBy: string = 'cashier'
): Promise<Order> {
  const db = getMutableDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) {
    throw new Error('Order not found');
  }

  order.payment_status = paymentStatus;
  order.updated_at = new Date().toISOString();

  const methodLabel =
    order.payment_method === 'MOBILE_BANKING' ? 'Mobile Banking' : 'Cash at Shop counter';

  db.orderStatusHistory.push({
    id: `osh-${Date.now()}`,
    order_id: orderId,
    status: order.status,
    notes: `Payment marked as ${paymentStatus} (${methodLabel})`,
    updated_by: updatedBy,
    created_at: new Date().toISOString(),
  });

  saveDb(db);
  return order;
}

// ----------------------------------------------------------------------------
// METRICS & DASHBOARD STATS
// ----------------------------------------------------------------------------
export async function getDashboardStats(): Promise<DashboardStats> {
  const db = getDb();
  const orders = db.orders;
  const products = db.products;

  const today = new Date().toISOString().split('T')[0];
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  // Completed & paid sales
  const completedOrders = orders.filter((o) => o.status === 'completed');
  const totalSales = completedOrders.reduce((sum, o) => sum + o.total_amount, 0);

  const todaySales = completedOrders
    .filter((o) => o.created_at.startsWith(today))
    .reduce((sum, o) => sum + o.total_amount, 0);

  const weeklySales = completedOrders
    .filter((o) => o.created_at >= oneWeekAgo)
    .reduce((sum, o) => sum + o.total_amount, 0);

  return {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === 'pending').length,
    confirmedOrders: orders.filter((o) => o.status === 'confirmed').length,
    readyOrders: orders.filter((o) => o.status === 'ready_for_pickup').length,
    completedOrders: completedOrders.length,
    cancelledOrders: orders.filter((o) => o.status === 'cancelled').length,
    totalSales,
    todaySales,
    weeklySales,
    totalProducts: products.length,
    activeProducts: products.filter((p) => p.is_active).length,
    lowStockProducts: products.filter(
      (p) => p.is_active && p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold
    ).length,
    outOfStockProducts: products.filter((p) => p.is_active && p.stock_quantity <= 0).length,
  };
}

// ----------------------------------------------------------------------------
// CUSTOMER PAYMENT & ORDER LEDGER
// ----------------------------------------------------------------------------
export async function getCustomerLedgers(options: {
  search?: string;
  paymentFilter?: 'all' | 'unpaid' | 'pending_verification' | 'paid';
} = {}): Promise<CustomerPaymentSummary[]> {
  const db = getDb();
  const grouped = new Map<string, Order[]>();

  for (const order of db.orders) {
    const phoneKey = order.customer_phone.replace(/\D/g, '') || order.customer_phone;
    const list = grouped.get(phoneKey) || [];
    const history = db.orderStatusHistory.filter((h) => h.order_id === order.id);
    list.push({ ...order, status_history: history });
    grouped.set(phoneKey, list);
  }

  let summaries: CustomerPaymentSummary[] = [];

  for (const [phone, rawOrders] of grouped.entries()) {
    const orders = [...rawOrders].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const namesSet = Array.from(new Set(orders.map((o) => o.customer_name)));
    const nonCancelled = orders.filter((o) => o.status !== 'cancelled');

    const total_ordered_amount = nonCancelled.reduce((sum, o) => sum + o.total_amount, 0);
    const total_paid = nonCancelled
      .filter((o) => o.payment_status === 'paid')
      .reduce((sum, o) => sum + o.total_amount, 0);
    const pending_verification_amount = nonCancelled
      .filter((o) => o.payment_status === 'pending_verification')
      .reduce((sum, o) => sum + o.total_amount, 0);
    const unpaid_amount = nonCancelled
      .filter((o) => o.payment_status === 'unpaid')
      .reduce((sum, o) => sum + o.total_amount, 0);

    summaries.push({
      phone,
      name: orders[0].customer_name,
      all_names: namesSet,
      total_orders: orders.length,
      active_orders: orders.filter((o) =>
        ['pending', 'confirmed', 'preparing', 'ready_for_pickup'].includes(o.status)
      ).length,
      completed_orders: orders.filter((o) => o.status === 'completed').length,
      cancelled_orders: orders.filter((o) => o.status === 'cancelled').length,
      total_ordered_amount,
      total_paid,
      pending_verification_amount,
      unpaid_amount,
      cash_orders_count: orders.filter((o) => o.payment_method !== 'MOBILE_BANKING').length,
      mobile_banking_orders_count: orders.filter((o) => o.payment_method === 'MOBILE_BANKING').length,
      last_order_at: orders[0].created_at,
      orders,
    });
  }

  // Sort by unpaid/pending first, then latest activity
  summaries.sort((a, b) => {
    const dueA = a.unpaid_amount + a.pending_verification_amount;
    const dueB = b.unpaid_amount + b.pending_verification_amount;
    if (dueA > 0 && dueB === 0) return -1;
    if (dueB > 0 && dueA === 0) return 1;
    return new Date(b.last_order_at).getTime() - new Date(a.last_order_at).getTime();
  });

  if (options.search && options.search.trim()) {
    const term = options.search.toLowerCase().trim();
    summaries = summaries.filter(
      (c) =>
        c.phone.includes(term) ||
        c.all_names.some((n) => n.toLowerCase().includes(term)) ||
        c.orders.some(
          (o) =>
            o.order_number.toLowerCase().includes(term) ||
            (o.payment_reference && o.payment_reference.toLowerCase().includes(term))
        )
    );
  }

  if (options.paymentFilter && options.paymentFilter !== 'all') {
    if (options.paymentFilter === 'unpaid') {
      summaries = summaries.filter((c) => c.unpaid_amount > 0);
    } else if (options.paymentFilter === 'pending_verification') {
      summaries = summaries.filter((c) => c.pending_verification_amount > 0);
    } else if (options.paymentFilter === 'paid') {
      summaries = summaries.filter(
        (c) => c.total_paid > 0 && c.unpaid_amount === 0 && c.pending_verification_amount === 0
      );
    }
  }

  return summaries;
}
