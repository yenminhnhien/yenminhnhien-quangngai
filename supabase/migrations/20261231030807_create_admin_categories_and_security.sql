/*
# Admin accounts, categories, publishing flags and role-based security

1. New Tables
- `categories`: product categories (id, name, slug, description, created_at, updated_at).
- `post_categories`: blog post categories (id, name, slug, created_at, updated_at).
- `admin_profiles`: one row per admin user, linked to Supabase auth accounts (id references auth.users, email, role, created_at, updated_at).
- `admin_setup_codes`: private table holding a one-time claim code so the shop owner can promote their own account to admin. This table has NO grants, so nobody can read or guess codes through the API.
2. Modified Tables
- `products`: added `category_id` (links to categories), `published` (guests only see published), `updated_at`.
- `posts`: added `category_id` (links to post_categories), `published` (guests only see published), `updated_at`.
- `promotions`: added `updated_at` (the existing `active` flag doubles as the publish toggle).
3. Functions and Triggers
- `set_updated_at()`: trigger function that refreshes `updated_at` on every row change; attached to products, promotions, posts, categories, post_categories, admin_profiles.
- `is_admin()`: SECURITY DEFINER check that returns true only when the current signed-in user has a row in `admin_profiles`. Used by all write policies so regular users can never write data.
- `claim_admin(p_code)`: SECURITY DEFINER function that promotes the signed-in user to admin when they present the one-time claim code. Intentionally callable by anon/authenticated — the code itself (never exposed through the API) is the gate, so ordinary users cannot self-promote.
4. Backfill
- Seeded two product categories ("Yến cho người lớn", "Yến cho trẻ em") and three post categories; existing products are linked to matching categories. All existing rows default to published so the storefront keeps showing current content.
5. Security (RLS + Grants)
- RLS stays enabled on every table.
- products / promotions / posts: SELECT allowed only for published/active rows (admins see everything via is_admin()); INSERT / UPDATE / DELETE restricted to signed-in admins.
- categories / post_categories: public SELECT for storefront filters; writes admin-only.
- admin_profiles: users can read only their own row; no client inserts/updates/deletes.
- admin_setup_codes: no grants at all — fully locked from the API.
- Old "everyone can do everything" policies on products, promotions and posts are dropped and replaced with the role-based policies above.
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS post_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'owner')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_setup_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  used boolean NOT NULL DEFAULT false,
  used_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES categories(id) ON DELETE SET NULL;
ALTER TABLE products ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true;
ALTER TABLE products ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE posts ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES post_categories(id) ON DELETE SET NULL;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE promotions ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category_id);

INSERT INTO categories (name, slug, description) VALUES
  ('Yến cho người lớn', 'nguoi-lon', 'Dòng yến cao cấp dành cho người lớn'),
  ('Yến cho trẻ em', 'tre-em', 'Dòng yến thiết kế riêng cho trẻ em')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO post_categories (name, slug) VALUES
  ('Kiến thức yến sào', 'kien-thuc'),
  ('Sức khỏe & dinh dưỡng', 'dinh-duong'),
  ('Tin tức cửa hàng', 'tin-tuc')
ON CONFLICT (slug) DO NOTHING;

UPDATE products SET category_id = (SELECT id FROM categories WHERE slug = 'nguoi-lon') WHERE category = 'adult' AND category_id IS NULL;
UPDATE products SET category_id = (SELECT id FROM categories WHERE slug = 'tre-em') WHERE category = 'child' AND category_id IS NULL;

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_promotions_updated_at ON promotions;
CREATE TRIGGER trg_promotions_updated_at BEFORE UPDATE ON promotions FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_posts_updated_at ON posts;
CREATE TRIGGER trg_posts_updated_at BEFORE UPDATE ON posts FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_categories_updated_at ON categories;
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_post_categories_updated_at ON post_categories;
CREATE TRIGGER trg_post_categories_updated_at BEFORE UPDATE ON post_categories FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_admin_profiles_updated_at ON admin_profiles;
CREATE TRIGGER trg_admin_profiles_updated_at BEFORE UPDATE ON admin_profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE FUNCTION is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT EXISTS (SELECT 1 FROM admin_profiles WHERE id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION claim_admin(p_code text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth AS $$
DECLARE
  v_matched boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;
  SELECT true INTO v_matched
  FROM admin_setup_codes
  WHERE code = lower(trim(p_code)) AND used = false
  LIMIT 1;
  IF v_matched IS NULL THEN
    RETURN false;
  END IF;
  UPDATE admin_setup_codes
  SET used = true, used_by = auth.uid(), used_at = now()
  WHERE code = lower(trim(p_code)) AND used = false;
  INSERT INTO admin_profiles (id, email, role)
  VALUES (auth.uid(), COALESCE((SELECT email FROM auth.users WHERE id = auth.uid()), ''), 'owner')
  ON CONFLICT (id) DO NOTHING;
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION set_updated_at() FROM PUBLIC, anon;
REVOKE ALL ON admin_setup_codes FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION claim_admin(text) TO anon, authenticated;

GRANT SELECT ON products, promotions, posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON products, promotions, posts TO authenticated;
GRANT SELECT ON categories, post_categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON categories, post_categories TO authenticated;
GRANT SELECT ON admin_profiles TO authenticated;

DROP POLICY IF EXISTS "Public read products" ON products;
DROP POLICY IF EXISTS "Public insert products" ON products;
DROP POLICY IF EXISTS "Public update products" ON products;
DROP POLICY IF EXISTS "Public delete products" ON products;

DROP POLICY IF EXISTS "Public read promotions" ON promotions;
DROP POLICY IF EXISTS "Public insert promotions" ON promotions;
DROP POLICY IF EXISTS "Public update promotions" ON promotions;
DROP POLICY IF EXISTS "Public delete promotions" ON promotions;

DROP POLICY IF EXISTS "Public read posts" ON posts;
DROP POLICY IF EXISTS "Public insert posts" ON posts;
DROP POLICY IF EXISTS "Public update posts" ON posts;
DROP POLICY IF EXISTS "Public delete posts" ON posts;

CREATE POLICY "Anyone can view published products" ON products
FOR SELECT TO anon, authenticated USING (published = true OR is_admin());
CREATE POLICY "Admins can insert products" ON products
FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admins can update products" ON products
FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins can delete products" ON products
FOR DELETE TO authenticated USING (is_admin());

CREATE POLICY "Anyone can view active promotions" ON promotions
FOR SELECT TO anon, authenticated USING (active = true OR is_admin());
CREATE POLICY "Admins can insert promotions" ON promotions
FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admins can update promotions" ON promotions
FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins can delete promotions" ON promotions
FOR DELETE TO authenticated USING (is_admin());

CREATE POLICY "Anyone can view published posts" ON posts
FOR SELECT TO anon, authenticated USING (published = true OR is_admin());
CREATE POLICY "Admins can insert posts" ON posts
FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admins can update posts" ON posts
FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins can delete posts" ON posts
FOR DELETE TO authenticated USING (is_admin());

CREATE POLICY "Anyone can view categories" ON categories
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can insert categories" ON categories
FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admins can update categories" ON categories
FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins can delete categories" ON categories
FOR DELETE TO authenticated USING (is_admin());

CREATE POLICY "Anyone can view post categories" ON post_categories
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can insert post categories" ON post_categories
FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admins can update post categories" ON post_categories
FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admins can delete post categories" ON post_categories
FOR DELETE TO authenticated USING (is_admin());

CREATE POLICY "Users can view own admin profile" ON admin_profiles
FOR SELECT TO authenticated USING (id = auth.uid());

INSERT INTO admin_setup_codes (code) VALUES ('ymn-admin-7k2p9q4rx8td3m6a')
ON CONFLICT (code) DO NOTHING;
