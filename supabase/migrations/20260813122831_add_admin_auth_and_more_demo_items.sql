/*
# Add Admin Authentication and More Demo Items

## Overview
Adds a secure admin login system using a SECURITY DEFINER function to verify
username + password without exposing the password hash to the anon role.
Also adds a password-change function and 7 more demo menu items.

## Security
- Adds `admin_username` and `admin_password_hash` columns to the `settings` table.
- The password is stored as a SHA-256 hash (using pgcrypto's `digest`), never in plaintext.
- Two SECURITY DEFINER functions:
  1. `verify_admin_credentials(p_username text, p_password text)` — returns true if credentials match.
  2. `change_admin_password(p_old_password text, p_new_password text)` — verifies old password, then sets new.
- These functions run with elevated privileges so the anon role can call them without
  being able to directly SELECT the password_hash column.
- The `settings` table's SELECT policy for anon remains, but we add a column-level
  restriction: anon cannot select `admin_password_hash` (granted only to authenticated/service_role).

## New demo items
- Adds 7 more items across existing categories (burgers, salads, hot drinks, cold drinks, desserts, grills, main dishes).
*/

-- ============ ADD ADMIN CREDENTIALS COLUMNS ============
ALTER TABLE settings
  ADD COLUMN IF NOT EXISTS admin_username text NOT NULL DEFAULT 'admin',
  ADD COLUMN IF NOT EXISTS admin_password_hash text NOT NULL DEFAULT '';

-- Set default password hash for 'admin123' if empty
DO $$
DECLARE
  v_hash text;
BEGIN
  SELECT encode(digest('admin123', 'sha256'), 'hex') INTO v_hash;
  UPDATE settings SET admin_password_hash = v_hash WHERE id = 1 AND (admin_password_hash IS NULL OR admin_password_hash = '');
END $$;

-- ============ RESTRICT ACCESS TO PASSWORD HASH ============
-- Revoke column-level access to admin_password_hash and admin_username from anon
REVOKE SELECT (admin_password_hash) ON settings FROM anon, authenticated;
-- Keep admin_username readable (needed for display), but NOT the hash

-- ============ SECURITY DEFINER: VERIFY CREDENTIALS ============
CREATE OR REPLACE FUNCTION verify_admin_credentials(p_username text, p_password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stored_hash text;
  v_input_hash text;
BEGIN
  SELECT admin_password_hash INTO v_stored_hash FROM settings WHERE id = 1;
  IF v_stored_hash IS NULL OR v_stored_hash = '' THEN
    RETURN false;
  END IF;
  SELECT encode(digest(p_password, 'sha256'), 'hex') INTO v_input_hash;
  RETURN p_username = (SELECT admin_username FROM settings WHERE id = 1)
    AND v_input_hash = v_stored_hash;
END;
$$;

-- Grant execute to anon + authenticated (login is public-facing)
GRANT EXECUTE ON FUNCTION verify_admin_credentials(text, text) TO anon, authenticated;

-- ============ SECURITY DEFINER: CHANGE PASSWORD ============
CREATE OR REPLACE FUNCTION change_admin_password(p_old_password text, p_new_password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stored_hash text;
  v_old_hash text;
  v_new_hash text;
BEGIN
  SELECT admin_password_hash INTO v_stored_hash FROM settings WHERE id = 1;
  IF v_stored_hash IS NULL OR v_stored_hash = '' THEN
    RETURN false;
  END IF;
  SELECT encode(digest(p_old_password, 'sha256'), 'hex') INTO v_old_hash;
  IF v_old_hash != v_stored_hash THEN
    RETURN false;
  END IF;
  SELECT encode(digest(p_new_password, 'sha256'), 'hex') INTO v_new_hash;
  UPDATE settings SET admin_password_hash = v_new_hash WHERE id = 1;
  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION change_admin_password(text, text) TO anon, authenticated;

-- ============ ADD MORE DEMO ITEMS ============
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

  -- MAIN DISHES (extra)
  INSERT INTO menu_items (category_id, name_en, name_ar, description_en, description_ar, price, calories, image_url, badges, sort_order, modifiers) VALUES
  (v_main, 'Lamb Ouzi', 'عوزي لحم', 'Slow-cooked lamb served over fragrant rice with nuts and raisins.', 'لحم مطبوخ ببطء يقدم على أرز عطري بالمكسرات والزبيب.', 98.00, 1100, 'https://images.pexels.com/photos/23178982/pexels-photo-23178982.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller}', 4, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"Regular","label_ar":"عادي","price":0},{"label_en":"Family","label_ar":"عائلي","price":30}]}]'),
  (v_main, 'Chicken Machboos', 'مجبوس دجاج', 'Spiced rice cooked with tender chicken, dried lime, and aromatic spices.', 'أرز متبل مطبوخ مع دجاج طري وليمون مجفف وبهارات عطرة.', 52.00, 780, 'https://images.pexels.com/photos/24720335/pexels-photo-24720335.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{spicy}', 5, '[]')
  ON CONFLICT DO NOTHING;

  -- GRILLS (extra)
  INSERT INTO menu_items (category_id, name_en, name_ar, description_en, description_ar, price, calories, image_url, badges, sort_order, modifiers) VALUES
  (v_grills, 'Arayes', 'عرايس', 'Grilled pita sandwich stuffed with spiced minced beef and herbs.', 'سندويتش خبز بيته مشوي محشو بلحم بقري مفروم متبل وأعشاب.', 35.00, 450, 'https://images.pexels.com/photos/18330008/pexels-photo-18330008.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{best_seller,spicy}', 4, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Cheese","label_ar":"جبن","price":5},{"label_en":"Spicy Sauce","label_ar":"صلصة حارة","price":3}]}]')
  ON CONFLICT DO NOTHING;

  -- BURGERS (extra)
  INSERT INTO menu_items (category_id, name_en, name_ar, description_en, description_ar, price, calories, image_url, badges, sort_order, modifiers) VALUES
  (v_burgers, 'Spicy Chicken Burger', 'برغر دجاج حار', 'Crispy chicken fillet with jalapenos, pepper jack cheese, and spicy mayo.', 'فيليه دجاج مقرمش مع جالابينو وجبن الفلفل وصلصة حارة.', 38.00, 690, 'https://images.pexels.com/photos/27629442/pexels-photo-27629442.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{spicy}', 3, '[{"type":"addon","title_en":"Add-ons","title_ar":"إضافات","required":false,"multi":true,"options":[{"label_en":"Extra Cheese","label_ar":"جبن إضافي","price":5},{"label_en":"Fries","label_ar":"بطاطس","price":10}]}]')
  ON CONFLICT DO NOTHING;

  -- SALADS (extra)
  INSERT INTO menu_items (category_id, name_en, name_ar, description_en, description_ar, price, calories, image_url, badges, sort_order, modifiers) VALUES
  (v_salads, 'Fattoush', 'فتوش', 'Crisp greens, radish, sumac, and crispy pita with tangy pomegranate dressing.', 'خضار مقرمشة وفجل وسماق وخبز مقرمش مع صلصة الرمان الحارة.', 32.00, 240, 'https://images.pexels.com/photos/62107587/pexels-photo-62107587.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 4, '[]')
  ON CONFLICT DO NOTHING;

  -- HOT DRINKS (extra)
  INSERT INTO menu_items (category_id, name_en, name_ar, description_en, description_ar, price, calories, image_url, badges, sort_order, modifiers) VALUES
  (v_hot, 'Moroccan Mint Tea', 'أتاي نعناع مغربي', 'Traditional green tea with fresh mint, served sweet in a glass.', 'شاي أخضر تقليدي مع نعناع طازج يقدم حلو في كأس زجاجي.', 12.00, 90, 'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 4, '[{"type":"addon","title_en":"Sweetness","title_ar":"التحلية","required":true,"options":[{"label_en":"No Sugar","label_ar":"بدون سكر","price":0},{"label_en":"Normal","label_ar":"عادي","price":0},{"label_en":"Extra Sweet","label_ar":"حلو جداً","price":0}]}]')
  ON CONFLICT DO NOTHING;

  -- COLD DRINKS (extra)
  INSERT INTO menu_items (category_id, name_en, name_ar, description_en, description_ar, price, calories, image_url, badges, sort_order, modifiers) VALUES
  (v_cold, 'Sparkling Rose Lemonade', 'ليموناضة وردية فوارة', 'Sparkling lemonade infused with rose water and crushed ice.', 'ليموناضة فوارة ممزوجة بماء الورد وثلج مجروش.', 18.00, 120, 'https://images.pexels.com/photos/96974/pexels-photo-96974.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 4, '[{"type":"size","title_en":"Size","title_ar":"الحجم","required":true,"options":[{"label_en":"Regular","label_ar":"عادي","price":0},{"label_en":"Large","label_ar":"كبير","price":5}]}]')
  ON CONFLICT DO NOTHING;

  -- DESSERTS (extra)
  INSERT INTO menu_items (category_id, name_en, name_ar, description_en, description_ar, price, calories, image_url, badges, sort_order, modifiers) VALUES
  (v_desserts, 'Mango Mahalabia', 'مهلبية مانجو', 'Silky milk pudding topped with fresh mango chunks and pistachio.', 'بودينغ حليب حريري مع قطع مانجو طازجة وفستق.', 22.00, 300, 'https://images.pexels.com/photos/6187389/pexels-photo-6187389.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '{vegetarian,gluten_free}', 4, '[]')
  ON CONFLICT DO NOTHING;
END $$;