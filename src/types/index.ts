// ============================================================================
// NEW KHAREL KIRANA PASAL — CORE DOMAIN TYPES
// ============================================================================

export type UserRole = 'owner' | 'admin' | 'staff' | 'cashier' | 'customer';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid' | 'refunded';

export type PaymentMethod = 'CASH_AT_SHOP' | 'MOBILE_BANKING';

export type StockMovementType =
  | 'restock'
  | 'order_deduct'
  | 'order_cancel_restock'
  | 'damaged'
  | 'expired'
  | 'manual_adjustment';

export interface ShopSettings {
  google_client_id?: string;
  id: string;
  shop_name: string;
  shop_name_nepali: string;
  tagline: string;
  address: string;
  landmark: string;
  phone: string;
  whatsapp: string;
  email: string | null;
  opening_time: string;
  closing_time: string;
  weekly_off_notes: string;
  currency: string;
  currency_symbol: string;
  pickup_instructions: string;
  is_accepting_orders: boolean;
  min_order_amount: number;
  mobile_banking_enabled?: boolean;
  bank_name?: string | null;
  bank_account_name?: string | null;
  bank_account_number?: string | null;
  bank_branch?: string | null;
  mobile_banking_instructions?: string | null;
  mobile_banking_qr_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  nepali_name: string;
  slug: string;
  description: string;
  icon_name: string;
  display_order: number;
  is_active: boolean;
  product_count?: number;
}

export interface Product {
  id: string;
  category_id: string;
  category_name?: string;
  category_slug?: string;
  sku: string;
  name: string;
  nepali_name?: string;
  description: string;
  price: number;
  discount_price: number | null;
  unit: string; // 'kg' | 'g' | 'litre' | 'ml' | 'packet' | 'piece' | 'bori' | 'dozen'
  stock_quantity: number;
  low_stock_threshold: number;
  is_featured: boolean;
  is_active: boolean;
  image_url: string;
  created_at: string;
  updated_at?: string;
}

export interface InventoryLog {
  id: string;
  product_id: string;
  product_name?: string;
  change_quantity: number;
  balance_after: number;
  movement_type: StockMovementType;
  notes: string;
  performed_by: string;
  created_at: string;
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string;
  product_name: string;
  unit: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  notes: string;
  updated_by: string;
  created_at: string;
}

export interface Order {
  customer_id?: string;
  customer_email?: string;
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_notes?: string;
  subtotal: number;
  total_amount: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  payment_reference?: string;
  payment_bank_name?: string;
  pickup_verified_at?: string;
  cancelled_reason?: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  status_history?: OrderStatusHistory[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderPlacementPayload {
  customer_id?: string;
  customer_email?: string;
  customer_name: string;
  customer_phone: string;
  customer_notes?: string;
  payment_method?: PaymentMethod;
  payment_reference?: string;
  payment_bank_name?: string;
  items: {
    product_id: string;
    quantity: number;
  }[];
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  readyOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSales: number;
  todaySales: number;
  weeklySales: number;
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
}

export interface StaffUser {
  id: string;
  username: string;
  full_name: string;
  role: UserRole;
  phone: string;
  is_active: boolean;
}

export interface CustomerPaymentSummary {
  phone: string;
  name: string;
  all_names: string[];
  total_orders: number;
  active_orders: number;
  completed_orders: number;
  cancelled_orders: number;
  total_ordered_amount: number;
  total_paid: number;
  pending_verification_amount: number;
  unpaid_amount: number;
  cash_orders_count: number;
  mobile_banking_orders_count: number;
  last_order_at: string;
  orders: Order[];
}
