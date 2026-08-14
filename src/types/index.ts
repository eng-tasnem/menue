export interface Category {
  id: string;
  name_en: string;
  name_ar: string;
  sort_order: number;
  icon: string;
}

export interface ModifierOption {
  label_en: string;
  label_ar: string;
  price: number;
}

export interface Modifier {
  type: 'size' | 'addon' | 'text' | 'select';
  title_en: string;
  title_ar: string;
  required: boolean;
  multi?: boolean;
  options: ModifierOption[];
}

export interface MenuItem {
  id: string;
  category_id: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  price: number;
  calories: number | null;
  image_url: string;
  badges: string[];
  is_available: boolean;
  sort_order: number;
  modifiers: Modifier[];
}

export interface CartItemModifier {
  modifierTitle: string;
  optionLabel: string;
  price: number;
}

export interface CartItem {
  id: string;
  itemId: string;
  name_en: string;
  name_ar: string;
  basePrice: number;
  modifiers: CartItemModifier[];
  specialRequest?: string;
  quantity: number;
  image_url: string;
}

export interface Order {
  id: string;
  order_type: 'dine_in' | 'pickup' | 'delivery';
  table_number: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  customer_address: string | null;
  items: CartItem[];
  subtotal: number;
  tax: number;
  service_fee: number;
  total: number;
  status: string;
  created_at: string;
}

export interface Settings {
  id: number;
  restaurant_name_en: string;
  restaurant_name_ar: string;
  tagline_en: string;
  tagline_ar: string;
  tax_rate: number;
  service_fee: number;
  currency: string;
  whatsapp_number: string;
  phone_number: string;
  instagram_url: string;
  tiktok_url: string;
  maps_url: string;
  promo_enabled: boolean;
  promo_text_en: string;
  promo_text_ar: string;
  primary_color: string;
}

export interface Feedback {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export type Language = 'en' | 'ar';
export type Theme = 'light' | 'dark';
export type OrderType = 'dine_in' | 'pickup' | 'delivery';
export type BadgeType = 'best_seller' | 'spicy' | 'vegetarian' | 'gluten_free';
