-- ==============================================================================
-- DIGITAL HEROES WEB-TO-PRINT PLATFORM (LEVEL 2)
-- POSTGRESQL & SUPABASE DATABASE SCHEMA
-- Multi-Division Custom Print Platform with Production Pipeline & Variable Data
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUM TYPES
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('visitor', 'customer', 'admin');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE order_stage AS ENUM ('QUOTE', 'ORDER', 'ARTWORK', 'PROOF', 'PRODUCTION', 'COMPLETED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE proof_status AS ENUM ('pending_approval', 'approved', 'revision_requested');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'quote_only');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. USERS / PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  company TEXT,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT UNIQUE NOT NULL, -- e.g. ORD-2026-0842
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_company TEXT,
  stage order_stage NOT NULL DEFAULT 'QUOTE',
  subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  tax_total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  grand_total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  currency TEXT NOT NULL DEFAULT 'GBP',
  payment_status payment_status NOT NULL DEFAULT 'paid',
  payment_method TEXT NOT NULL DEFAULT 'Stripe Card (Simulated)',
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  internal_notes TEXT,
  xero_export_status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. ORDER ITEMS TABLE (Parameter-driven product logic: dynamic sizing, materials, artwork)
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  division_id TEXT NOT NULL, -- 'labels-stickers', 'race-numbers', 'mtb-boards', 'stamps', 'trophies', 'laser-cut'
  product_name TEXT NOT NULL,
  width_mm NUMERIC(8, 2) NOT NULL,
  height_mm NUMERIC(8, 2) NOT NULL,
  orientation TEXT NOT NULL DEFAULT 'landscape',
  material_id TEXT NOT NULL,
  material_name TEXT NOT NULL,
  finish_option TEXT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL,
  line_total NUMERIC(10, 2) NOT NULL,
  artwork_type TEXT NOT NULL DEFAULT 'designer_canvas', -- 'designer_canvas' or 'uploaded_file'
  canvas_data JSONB, -- In-browser designer canvas nodes & fitting rules
  uploaded_file_url TEXT,
  uploaded_file_name TEXT,
  has_variable_data_csv BOOLEAN NOT NULL DEFAULT FALSE,
  csv_data JSONB, -- CSV merged rows for variable data
  csv_filename TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. PROOF RECORDS TABLE (Approval Gate: unlocks production only when approved)
CREATE TABLE IF NOT EXISTS public.proof_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID UNIQUE NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  current_version INTEGER NOT NULL DEFAULT 1,
  status proof_status NOT NULL DEFAULT 'pending_approval',
  approval_gate_unlocked BOOLEAN NOT NULL DEFAULT FALSE, -- Production files unlock ONLY once proof is approved!
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. PROOF VERSIONS TABLE (v1, v2...)
CREATE TABLE IF NOT EXISTS public.proof_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proof_record_id UUID NOT NULL REFERENCES public.proof_records(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  proof_preview_url TEXT NOT NULL,
  canvas_snapshot JSONB NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. PROOF APPROVAL LOGS (Audit trail for who approved what version and when)
CREATE TABLE IF NOT EXISTS public.proof_approval_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proof_record_id UUID NOT NULL REFERENCES public.proof_records(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  action TEXT NOT NULL, -- 'approved', 'rejected', 'requested_change'
  actor_name TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  actor_role user_role NOT NULL DEFAULT 'customer',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. CHANGE REQUESTS TABLE (Customer revision requests before approval)
CREATE TABLE IF NOT EXISTS public.change_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  proof_record_id UUID NOT NULL REFERENCES public.proof_records(id) ON DELETE CASCADE,
  version_target INTEGER NOT NULL,
  requested_by TEXT NOT NULL,
  customer_notes TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'resolved'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. PRODUCTION FILES TABLE (Predictable naming OrderID_ProductType_Date_Output)
CREATE TABLE IF NOT EXISTS public.production_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_item_id UUID NOT NULL REFERENCES public.order_items(id) ON DELETE CASCADE,
  output_directory_name TEXT NOT NULL,
  print_ready_pdf_url TEXT,
  print_ready_png_url TEXT,
  merged_csv_zip_url TEXT,
  bleed_mm NUMERIC(4, 1) NOT NULL DEFAULT 3.0,
  resolution_dpi INTEGER NOT NULL DEFAULT 300,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_stage ON public.orders(stage);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_division ON public.order_items(division_id);
CREATE INDEX IF NOT EXISTS idx_proof_order_id ON public.proof_records(order_id);

-- 12. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proof_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proof_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proof_approval_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_files ENABLE ROW LEVEL SECURITY;

-- Permissive demo access policies for web application service layer
DROP POLICY IF EXISTS "App profiles access" ON public.profiles;
CREATE POLICY "App profiles access" ON public.profiles FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "App orders access" ON public.orders;
CREATE POLICY "App orders access" ON public.orders FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "App order_items access" ON public.order_items;
CREATE POLICY "App order_items access" ON public.order_items FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "App proof_records access" ON public.proof_records;
CREATE POLICY "App proof_records access" ON public.proof_records FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "App proof_versions access" ON public.proof_versions;
CREATE POLICY "App proof_versions access" ON public.proof_versions FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "App proof_approval_logs access" ON public.proof_approval_logs;
CREATE POLICY "App proof_approval_logs access" ON public.proof_approval_logs FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "App change_requests access" ON public.change_requests;
CREATE POLICY "App change_requests access" ON public.change_requests FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "App production_files access" ON public.production_files;
CREATE POLICY "App production_files access" ON public.production_files FOR ALL USING (true) WITH CHECK (true);

-- 13. SEED TEST PROFILES & DEMO DATA
INSERT INTO public.profiles (id, email, full_name, company, phone, role)
VALUES 
  ('a0000000-0000-0000-0000-000000000001', 'customer@digitalheroes.co.in', 'Alex Mercer', 'Peak Athletic Club', '+44 7700 900123', 'customer'),
  ('a0000000-0000-0000-0000-000000000002', 'admin@digitalheroes.co.in', 'Sarah Jenkins', 'Digital Heroes Prepress HQ', '+44 7700 900999', 'admin')
ON CONFLICT (email) DO NOTHING;

