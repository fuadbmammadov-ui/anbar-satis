-- Anbar Dəftəri — PostgreSQL sxemi
-- Bunu Neon / Render / Supabase-in SQL redaktorunda (və ya psql ilə) işə salın.

CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  name text NOT NULL,
  unit text,
  sell_price numeric DEFAULT 0,
  min_stock numeric DEFAULT 0,
  avg_cost numeric DEFAULT 0,
  barcode text
);

CREATE TABLE IF NOT EXISTS receipts (
  id text PRIMARY KEY,
  product_id text,
  qty numeric,
  cost_price numeric,
  supplier text,
  date date
);

CREATE TABLE IF NOT EXISTS sales (
  id text PRIMARY KEY,
  product_id text,
  qty numeric,
  sell_price numeric,
  cost_at_sale numeric,
  date date
);

CREATE TABLE IF NOT EXISTS expenses (
  id text PRIMARY KEY,
  category text,
  description text,
  amount numeric,
  date date
);

CREATE INDEX IF NOT EXISTS idx_receipts_product ON receipts(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_product ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_receipts_date ON receipts(date);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(date);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
