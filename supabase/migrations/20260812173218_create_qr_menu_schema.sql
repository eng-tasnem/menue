/*
# Digital QR Menu Application - Full Schema

## Overview
Creates a complete database schema for a Digital QR Menu Application for restaurants/cafes.
This is a single-tenant app (one restaurant) with no authentication required.
All policies allow anon + authenticated access since the data is intentionally public/shared.

## New Tables

1. **categories** - Menu categories (Drinks, Main Dishes, Desserts, etc.)
   - id (uuid, primary key)
   - name_en (text) - English name
   - name_ar (text) - Arabic name
   - sort_order (int) - Display order
   - icon (text) - Lucide icon name

2. **menu_items** - Individual menu items/dishes
   - id (uuid, primary key)
   - category_id (uuid, FK to categories)
   - name_en, name_ar (text) - Bilingual names
   - description_en, description_ar (text) - Bilingual descriptions
   - price (numeric) - Item price
   - calories (int, nullable) - Calorie count
   - image_url (text) - Item photo URL
   - badges (text[]) - Array of badges: best_seller, spicy, vegetarian, gluten_free
   - is_available (boolean) - In-stock / Out-of-stock toggle
   - sort_order (int) - Display order
   - modifiers (jsonb) - Customization options (sizes, add-ons, sweetness, etc.)

3. **orders** - Customer orders
   - id (uuid, primary key)
   - order_type (text) - dine_in, pickup, or delivery
   - table_number (text, nullable) - For dine-in
   - customer_name (text, nullable) - For pickup/delivery
   - customer_phone (text, nullable) - For pickup/delivery
   - customer_address (text, nullable) - For delivery
   - items (jsonb) - Full item summary with modifiers
   - subtotal, tax, service_fee, total (numeric) - Price breakdown
   - status (text) - pending, preparing, ready, completed, cancelled
   - created_at (timestamptz)

4. **settings** - Restaurant configuration (single row)
   - id (int, primary key, always 1)
   - restaurant_name_en, restaurant_name_ar (text)
   - tagline_en, tagline_ar (text)
   - tax_rate (numeric) - Tax percentage (e.g. 15 for 15%)
   - service_fee (numeric) - Fixed service fee amount
   - currency (text) - Currency symbol
   - whatsapp_number (text) - For WhatsApp orders
   - phone_number (text) - Restaurant contact
   - instagram_url, tiktok_url, maps_url (text) - Social links
   - promo_enabled (boolean) - Show/hide promo banner
   - promo_text_en, promo_text_ar (text) - Promo banner content
   - primary_color (text) - Theme accent color

5. **page_views** - Analytics tracking
   - id (uuid, primary key)
   - path (text) - Page path viewed
   - created_at (timestamptz)

6. **feedback** - Customer ratings and comments
   - id (uuid, primary key)
   - rating (int) - 1-5 stars
   - comment (text, nullable)
   - created_at (timestamptz)

## Security
- RLS enabled on all tables.
- All tables allow anon + authenticated CRUD (single-tenant, no-auth app).
- Data is intentionally public/shared per the app design.
*/

-- ============ CATEGORIES ============
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_ar text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  icon text NOT NULL DEFAULT 'UtensilsCrossed'
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_categories" ON categories;
CREATE POLICY "anon_select_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_categories" ON categories;
CREATE POLICY "anon_insert_categories" ON categories FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_categories" ON categories;
CREATE POLICY "anon_update_categories" ON categories FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_categories" ON categories;
CREATE POLICY "anon_delete_categories" ON categories FOR DELETE
  TO anon, authenticated USING (true);

-- ============ MENU ITEMS ============
CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  description_en text DEFAULT '',
  description_ar text DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  calories int,
  image_url text DEFAULT '',
  badges text[] DEFAULT '{}',
  is_available boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  modifiers jsonb DEFAULT '[]'::jsonb
);

ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_menu_items" ON menu_items;
CREATE POLICY "anon_select_menu_items" ON menu_items FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_menu_items" ON menu_items;
CREATE POLICY "anon_insert_menu_items" ON menu_items FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_menu_items" ON menu_items;
CREATE POLICY "anon_update_menu_items" ON menu_items FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_menu_items" ON menu_items;
CREATE POLICY "anon_delete_menu_items" ON menu_items FOR DELETE
  TO anon, authenticated USING (true);

-- ============ ORDERS ============
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_type text NOT NULL DEFAULT 'dine_in',
  table_number text,
  customer_name text,
  customer_phone text,
  customer_address text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  tax numeric(10,2) NOT NULL DEFAULT 0,
  service_fee numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_orders" ON orders;
CREATE POLICY "anon_select_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_orders" ON orders;
CREATE POLICY "anon_update_orders" ON orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_orders" ON orders;
CREATE POLICY "anon_delete_orders" ON orders FOR DELETE
  TO anon, authenticated USING (true);

-- ============ SETTINGS ============
CREATE TABLE IF NOT EXISTS settings (
  id int PRIMARY KEY DEFAULT 1,
  restaurant_name_en text NOT NULL DEFAULT 'Saffron',
  restaurant_name_ar text NOT NULL DEFAULT 'زعفران',
  tagline_en text NOT NULL DEFAULT 'Modern Middle Eastern Cuisine',
  tagline_ar text NOT NULL DEFAULT 'مطبخ شرقي حديث',
  tax_rate numeric(5,2) NOT NULL DEFAULT 15.00,
  service_fee numeric(10,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'SAR',
  whatsapp_number text NOT NULL DEFAULT '966500000000',
  phone_number text NOT NULL DEFAULT '+966 50 000 0000',
  instagram_url text DEFAULT '',
  tiktok_url text DEFAULT '',
  maps_url text DEFAULT '',
  promo_enabled boolean NOT NULL DEFAULT true,
  promo_text_en text NOT NULL DEFAULT 'Happy Hour! 30% off all drinks from 4-6 PM daily.',
  promo_text_ar text NOT NULL DEFAULT 'ساعة سعيدة! خصم 30% على جميع المشروبات من 4-6 مساءً يومياً.',
  primary_color text NOT NULL DEFAULT '#D4A23A'
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_settings" ON settings;
CREATE POLICY "anon_select_settings" ON settings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_update_settings" ON settings;
CREATE POLICY "anon_update_settings" ON settings FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_insert_settings" ON settings;
CREATE POLICY "anon_insert_settings" ON settings FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- ============ PAGE VIEWS ============
CREATE TABLE IF NOT EXISTS page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL DEFAULT '/',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_page_views" ON page_views;
CREATE POLICY "anon_select_page_views" ON page_views FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_page_views" ON page_views;
CREATE POLICY "anon_insert_page_views" ON page_views FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_page_views" ON page_views;
CREATE POLICY "anon_delete_page_views" ON page_views FOR DELETE
  TO anon, authenticated USING (true);

-- ============ FEEDBACK ============
CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rating int NOT NULL,
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_feedback" ON feedback;
CREATE POLICY "anon_select_feedback" ON feedback FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_feedback" ON feedback;
CREATE POLICY "anon_insert_feedback" ON feedback FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_feedback" ON feedback;
CREATE POLICY "anon_delete_feedback" ON feedback FOR DELETE
  TO anon, authenticated USING (true);

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_sort ON menu_items(sort_order);
CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories(sort_order);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_views_created ON page_views(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at DESC);

-- ============ SEED DATA ============

-- Settings (singleton)
INSERT INTO settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- Categories
INSERT INTO categories (name_en, name_ar, sort_order, icon) VALUES
('Starters', 'المقبلات', 1, 'Salad'),
('Main Dishes', 'الأطباق الرئيسية', 2, 'UtensilsCrossed'),
('Grills', 'مشاوي', 3, 'Flame'),
('Burgers', 'برغر', 4, 'Sandwich'),
('Salads', 'سلطات', 5, 'LeafyGreen'),
('Hot Drinks', 'مشروبات ساخنة', 6, 'Coffee'),
('Cold Drinks', 'مشروبات باردة', 7, 'CupSoda'),
('Desserts', 'الحلويات', 8, 'CakeSlice')
ON CONFLICT DO NOTHING;

-- Menu items seed data
DO $$
DECLARE
  v_starters uuid;
  v_main uuid;
  v_grills uuid;
  v_burgers uuid;
  v_salads uuid;
  v_hot uuid;
  v_cold uuid;
  v_desserts uuid;
BEGIN
  SELECT id INTO v_starters FROM categories WHERE name_en = 'Starters' LIMIT 1;
  SELECT id INTO v_main FROM categories WHERE name_en = 'Main Dishes' LIMIT 1;
  SELECT id INTO v_grills FROM categories WHERE name_en = 'Grills' LIMIT 1;
  SELECT id INTO v_burgers FROM categories WHERE name_en = 'Burgers' LIMIT 1;
  SELECT id INTO v_salads FROM categories WHERE name_en = 'Salads' LIMIT 1;
  SELECT id INTO v_hot FROM categories WHERE name_en = 'Hot Drinks' LIMIT 1;
  SELECT id INTO v_cold FROM categories WHERE name_en = 'Cold Drinks' LIMIT 1;
  SELECT id INTO v_desserts FROM categories WHERE name_en = 'Desserts' LIMIT 1;

  -- STARTERS
  INSERT INTO menu_items (category_id, name_en, name_ar, description_en, description_ar, price, calories, image_url, badges, sort_order, modifiers) VALUES
  (v_starters, 'Hummus Beiruti', 'حمص بيروتي', 'Creamy chickpea dip with tahini, lemon, and olive oil, served with warm pita.', 'حمص كريمي بالطحينة والليمون وزيت الزيتون، يقدم مع خبز دافئ.', 28.00, 320, 'https://images.pexels.com/photos/17749740/pexels-photo-17749740.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 1, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"Regular","label_ar":"عادي","price":0},{"label_en":"Large","label_ar":"كبير","price":8}]},{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Olive Oil","label_ar":"زيت زيتون إضافي","price":3},{"label_en":"Pine Nuts","label_ar":"صنوبر","price":5},{"label_en":"Spicy","label_ar":"حار","price":2}]}]'),
  (v_starters, 'Mezze Platter', 'طبق المازة', 'Assorted Middle Eastern dips including hummus, baba ghanoush, and stuffed grape leaves.', 'تشكيلة المقبلات الشرقية تشمل الحمص، بابا غنوج، وورق العنب المحشي.', 52.00, 580, 'https://images.pexels.com/photos/11161377/pexels-photo-11161377.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller,vegetarian}', 2, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"For 2","label_ar":"لشخصين","price":0},{"label_en":"For 4","label_ar":"لأربعة","price":20}]}]'),
  (v_starters, 'Stuffed Grape Leaves', 'ورق العنب المحشي', 'Hand-rolled grape leaves stuffed with rice, herbs, and spices.', 'ورق عنب ملفوف يدوياً محشي بالأرز والأعشاب والبهارات.', 32.00, 240, 'https://images.pexels.com/photos/14537772/pexels-photo-14537772.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 3, '[]'),

  -- MAIN DISHES
  (v_main, 'Mixed Grill Platter', 'طبق المشاوي المشكل', 'A generous platter of kebab, shish tawook, and kofta served with rice and grilled vegetables.', 'طبق غني بالكباب وشيش طاووق وكفتة يقدم مع الأرز والخضار المشوية.', 89.00, 950, 'https://images.pexels.com/photos/4899799/pexels-photo-4899799.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller,spicy}', 1, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"Regular","label_ar":"عادي","price":0},{"label_en":"Large","label_ar":"كبير","price":15}]},{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Bread","label_ar":"خبز إضافي","price":3},{"label_en":"Garlic Sauce","label_ar":"صلصة الثوم","price":5},{"label_en":"Spicy Sauce","label_ar":"صلصة حارة","price":5}]}]'),
  (v_main, 'Chicken Shawarma Plate', 'طبق شاورما دجاج', 'Marinated chicken shawarma served with garlic toum, pickles, and saffron rice.', 'شاورما دجاج متبلة تقدم مع ثوم و مخللات وأرز بالزعفران.', 45.00, 720, 'https://images.pexels.com/photos/18330008/pexels-photo-18330008.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller}', 2, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Garlic Sauce","label_ar":"ثوم إضافي","price":3},{"label_en":"Fries","label_ar":"بطاطس","price":8},{"label_en":"Cheese","label_ar":"جبن","price":5}]}]'),
  (v_main, 'Grilled Sea Bass', 'قاروس مشوي', 'Whole sea bass grilled with herbs, lemon, and olive oil, served with seasonal vegetables.', 'سمك قاروس كامل مشوي بالأعشاب والليمون وزيت الزيتون مع خضار الموسم.', 95.00, 520, 'https://images.pexels.com/photos/30325818/pexels-photo-30325818.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{gluten_free}', 3, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Lemon","label_ar":"ليمون إضافي","price":2},{"label_en":"Spicy Rice","label_ar":"أرز حار","price":10}]}]'),

  -- GRILLS
  (v_grills, 'Lamb Kebab', 'كباب لحم', 'Skewered ground lamb mixed with onions and parsley, charcoal-grilled to perfection.', 'كباب لحم مفروم بالبصل والبقدونس مشوي على الفحم.', 65.00, 680, 'https://images.pexels.com/photos/17303312/pexels-photo-17303312.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{spicy,best_seller}', 1, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"3 Skewers","label_ar":"3 أسياخ","price":0},{"label_en":"5 Skewers","label_ar":"5 أسياخ","price":25}]},{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Grilled Tomato","label_ar":"طماطم مشوية","price":5},{"label_en":"Onion Rings","label_ar":"حلقات البصل","price":5}]}]'),
  (v_grills, 'Shish Tawook', 'شيش طاووق', 'Marinated chicken cubes grilled with garlic and lemon, served with garlic sauce.', 'مكعبات دجاج متبلة مشوية بالثوم والليمون تقدم مع صلصة الثوم.', 55.00, 540, 'https://images.pexels.com/photos/36734923/pexels-photo-36734923.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller}', 2, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"3 Skewers","label_ar":"3 أسياخ","price":0},{"label_en":"5 Skewers","label_ar":"5 أسياخ","price":22}]},{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Garlic Sauce","label_ar":"صلصة الثوم","price":5},{"label_en":"Spicy","label_ar":"حار","price":3}]}]'),
  (v_grills, 'Mixed Kofta', 'كفتة مشكلة', 'Charcoal-grilled spiced beef kofta with onions and bell peppers.', 'كفتة لحم بقري متبلة مشوية على الفحم مع البصل والفلفل.', 58.00, 610, 'https://images.pexels.com/photos/37206710/pexels-photo-37206710.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{spicy}', 3, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Grilled Vegetables","label_ar":"خضار مشوية","price":8},{"label_en":"Extra Bread","label_ar":"خبز إضافي","price":3}]}]'),

  -- BURGERS
  (v_burgers, 'Classic Cheeseburger', 'برغر الجبنة الكلاسيكي', 'Juicy beef patty with cheddar, lettuce, tomato, and house sauce on a brioche bun.', 'قطرة لحم بقري مع جبن شيدر وخس وطماطم وصلصة البيت على خبز بريوش.', 42.00, 780, 'https://images.pexels.com/photos/16892373/pexels-photo-16892373.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller}', 1, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Cheese","label_ar":"جبن إضافي","price":5},{"label_en":"Bacon","label_ar":"لحم مقدد","price":8},{"label_en":"Fries","label_ar":"بطاطس","price":10}]},{"type":"text","title_en":"Special Requests","title_ar":"طلبات خاصة","required":false}]'),
  (v_burgers, 'Gourmet Beef Burger', 'برغر اللحم الفاخر', 'Premium beef patty with caramelized onions, gruyere, and truffle aioli.', 'قطرة لحم بقري فاخر مع بصلكراميل وجبن جروير وصلصة الكمأة.', 56.00, 850, 'https://images.pexels.com/photos/17095325/pexels-photo-17095325.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{}', 2, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Patty","label_ar":"قطرة إضافية","price":15},{"label_en":"Truffle Fries","label_ar":"بطاطس بالكمأة","price":12}]}]'),

  -- SALADS
  (v_salads, 'Greek Salad', 'سلطة يونانية', 'Crisp lettuce, black olives, feta cheese, and diced vegetables with olive oil dressing.', 'خس مقرمش وزيتون أسود وجبن فيتا وخضار مقطعة مع صلصة زيت الزيتون.', 35.00, 280, 'https://images.pexels.com/photos/3026013/pexels-photo-3026013.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 1, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Feta","label_ar":"فيتا إضافية","price":5},{"label_en":"Grilled Chicken","label_ar":"دجاج مشوي","price":12}]}]'),
  (v_salads, 'Falafel Salad', 'سلطة الفلافل', 'Crispy falafel balls over fresh greens with cherry tomatoes and tahini dressing.', 'كرات فلافل مقرمشة فوق خضار طازجة مع طماطم كرزية وصلصة الطحينة.', 38.00, 420, 'https://images.pexels.com/photos/4958946/pexels-photo-4958946.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,best_seller}', 2, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Falafel","label_ar":"فلافل إضافية","price":8},{"label_en":"Hummus","label_ar":"حمص","price":6}]}]'),
  (v_salads, 'Fresh Garden Salad', 'سلطة الحديقة الطازجة', 'Mixed greens, cherry tomatoes, nuts, and mozzarella with a light vinaigrette.', 'خضار مشكلة وطماطم كرزية ومكسرات وموزاريلا مع صلصة خفيفة.', 30.00, 220, 'https://images.pexels.com/photos/33323285/pexels-photo-33323285.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 3, '[]'),

  -- HOT DRINKS
  (v_hot, 'Cappuccino', 'كابتشينو', 'Rich espresso topped with steamed milk and velvety foam, dusted with cocoa.', 'إسبرسو غني مع حليب مبخر ورغوة مخملية مرشوشة بالكاكاو.', 18.00, 120, 'https://images.pexels.com/photos/19252265/pexels-photo-19252265.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller}', 1, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"Small","label_ar":"صغير","price":0},{"label_en":"Medium","label_ar":"وسط","price":3},{"label_en":"Large","label_ar":"كبير","price":6}]},{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Shot","label_ar":"شوت إضافي","price":5},{"label_en":"Cinnamon","label_ar":"قرفة","price":0},{"label_en":"Vanilla","label_ar":"فانيلا","price":2}]}]'),
  (v_hot, 'Latte', 'لاتيه', 'Smooth espresso with steamed milk and a delicate layer of foam with latte art.', 'إسبرسو ناعم مع حليب مبخر وطبقة رقيقة من الرغوة مع فن اللاتيه.', 20.00, 150, 'https://images.pexels.com/photos/2226091/pexels-photo-2226091.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{}', 2, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"Small","label_ar":"صغير","price":0},{"label_en":"Medium","label_ar":"وسط","price":3},{"label_en":"Large","label_ar":"كبير","price":6}]},{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Shot","label_ar":"شوت إضافي","price":5},{"label_en":"Caramel","label_ar":"كراميل","price":3},{"label_en":"Vanilla","label_ar":"فانيلا","price":2}]}]'),
  (v_hot, 'Turkish Coffee', 'قهوة تركية', 'Traditional finely ground coffee brewed in a cezve, served with Turkish delight.', 'قهوة مطحونة ناعماً تقليدياً مخمرة في ركوة تقدم مع راحة الحلقوم.', 15.00, 80, 'https://images.pexels.com/photos/36794604/pexels-photo-36794604.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{}', 3, '[{"type":"addon","title_en":"Sweetness","title_ar":"التحلية","required":true,"options":[{"label_en":"No Sugar","label_ar":"بدون سكر","price":0},{"label_en":"Medium","label_ar":"متوسط","price":0},{"label_en":"Sweet","label_ar":"حلو","price":0}]}]'),

  -- COLD DRINKS
  (v_cold, 'Fresh Mint Lemonade', 'ليموناضة بالنعناع', 'Refreshing lemonade blended with fresh mint leaves and ice.', 'ليموناضة منعشة ممزوجة بأوراق النعناع الطازجة والثلج.', 16.00, 140, 'https://images.pexels.com/photos/8042740/pexels-photo-8042740.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller,vegetarian,gluten_free}', 1, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"Regular","label_ar":"عادي","price":0},{"label_en":"Large","label_ar":"كبير","price":5}]},{"type":"addon","title_en":"Sweetness","title_ar":"التحلية","required":true,"options":[{"label_en":"Half Sweet","label_ar":"نصف حلو","price":0},{"label_en":"Normal","label_ar":"عادي","price":0},{"label_en":"Extra Sweet","label_ar":"حلو جداً","price":0}]}]'),
  (v_cold, 'Mixed Berry Juice', 'عصير توت مشكل', 'Freshly squeezed mixed berries served chilled.', 'عصير توت طازج معصور يقدم بارد.', 18.00, 160, 'https://images.pexels.com/photos/31823001/pexels-photo-31823001.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 2, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"Regular","label_ar":"عادي","price":0},{"label_en":"Large","label_ar":"كبير","price":5}]}]'),
  (v_cold, 'Iced Tea', 'شاي مثلج', 'Chilled black tea with lemon slices and fresh mint.', 'شاي أسود بارد مع شرائح الليمون والنعناع الطازج.', 14.00, 90, 'https://images.pexels.com/photos/11009226/pexels-photo-11009226.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 3, '[{"type":"addon","title_en":"Flavor","title_ar":"النكهة","required":true,"options":[{"label_en":"Lemon","label_ar":"ليمون","price":0},{"label_en":"Peach","label_ar":"خوخ","price":2},{"label_en":"Mint","label_ar":"نعناع","price":0}]}]'),

  -- DESSERTS
  (v_desserts, 'Pistachio Baklava', 'بقلاوة فستق', 'Layers of crispy filo pastry filled with pistachios and honey syrup.', 'طبقات عجين الفيلو المقرمشة محشوة بالفستق وشراب العسل.', 24.00, 380, 'https://images.pexels.com/photos/27855647/pexels-photo-27855647.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller,vegetarian}', 1, '[{"type":"size","title_en":"Portion","title_ar":"الحصة","required":true,"options":[{"label_en":"3 Pieces","label_ar":"3 قطع","price":0},{"label_en":"6 Pieces","label_ar":"6 قطع","price":15}]}]'),
  (v_desserts, 'Chocolate Cake', 'كيكة الشوكولاتة', 'Rich molten chocolate cake with a gooey center, served with vanilla ice cream.', 'كيكة شوكولاتة غنية بمركز سائل تقدم مع آيس كريم الفانيلا.', 28.00, 520, 'https://images.pexels.com/photos/10249461/pexels-photo-10249461.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller,vegetarian}', 2, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Ice Cream","label_ar":"آيس كريم إضافي","price":6},{"label_en":"Caramel Sauce","label_ar":"صلصة الكراميل","price":4}]}]'),
  (v_desserts, 'Kunafa', 'كنافة', 'Traditional Middle Eastern dessert with golden vermicelli, cream, and pistachio topping.', 'حلى شرقي تقليدي بشعيرية ذهبية وقشدة وفستق.', 30.00, 480, 'https://images.pexels.com/photos/36355420/pexels-photo-36355420.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller,vegetarian}', 3, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Cream","label_ar":"قشدة إضافية","price":5},{"label_en":"Extra Pistachio","label_ar":"فستق إضافي","price":7}]}]')
  ON CONFLICT DO NOTHING;
END $$;

-- Seed some page views for analytics demo
INSERT INTO page_views (path, created_at) VALUES
('/', now() - interval '1 day'),
('/', now() - interval '2 days'),
('/', now() - interval '3 days'),
('/', now() - interval '4 days'),
('/admin', now() - interval '1 day')
ON CONFLICT DO NOTHING;

-- Seed some feedback
INSERT INTO feedback (rating, comment, created_at) VALUES
(5, 'Amazing food and great service!', now() - interval '1 day'),
(4, 'Loved the mixed grill platter.', now() - interval '2 days'),
(5, 'Best kunafa in town!', now() - interval '3 days')
ON CONFLICT DO NOTHING;
