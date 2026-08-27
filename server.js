const express = require("express");
const path = require("path");
const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  console.error(
    "XƏTA: DATABASE_URL mühit dəyişəni tapılmadı. .env faylına və ya hosting panelinə PostgreSQL bağlantı ünvanını əlavə edin."
  );
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.PGSSL === "false"
      ? false
      : { rejectUnauthorized: false }, // Neon/Render/Supabase üçün lazımdır
});

const app = express();
app.use(express.json({ limit: "5mb" }));
app.use(express.static(path.join(__dirname, "public")));

// ---- field maps: DB (snake_case) <-> frontend (camelCase) ----
const MAPS = {
  products: {
    table: "products",
    cols: [
      { db: "id", camel: "id" },
      { db: "name", camel: "name" },
      { db: "unit", camel: "unit" },
      { db: "sell_price", camel: "sellPrice" },
      { db: "min_stock", camel: "minStock" },
      { db: "avg_cost", camel: "avgCost" },
      { db: "barcode", camel: "barcode" },
    ],
    order: "name",
  },
  receipts: {
    table: "receipts",
    cols: [
      { db: "id", camel: "id" },
      { db: "product_id", camel: "productId" },
      { db: "qty", camel: "qty" },
      { db: "cost_price", camel: "costPrice" },
      { db: "supplier", camel: "supplier" },
      { db: "date", camel: "date" },
    ],
    order: "date DESC",
  },
  sales: {
    table: "sales",
    cols: [
      { db: "id", camel: "id" },
      { db: "product_id", camel: "productId" },
      { db: "qty", camel: "qty" },
      { db: "sell_price", camel: "sellPrice" },
      { db: "cost_at_sale", camel: "costAtSale" },
      { db: "date", camel: "date" },
    ],
    order: "date DESC",
  },
  expenses: {
    table: "expenses",
    cols: [
      { db: "id", camel: "id" },
      { db: "category", camel: "category" },
      { db: "description", camel: "description" },
      { db: "amount", camel: "amount" },
      { db: "date", camel: "date" },
    ],
    order: "date DESC",
  },
};

function rowToCamel(row, cols) {
  const o = {};
  for (const c of cols) o[c.camel] = row[c.db];
  return o;
}

async function fetchAll(resource) {
  const m = MAPS[resource];
  const { rows } = await pool.query(`SELECT * FROM ${m.table} ORDER BY ${m.order}`);
  return rows.map((r) => rowToCamel(r, m.cols));
}

async function replaceAll(client, resource, values) {
  const m = MAPS[resource];
  await client.query(`DELETE FROM ${m.table}`);
  for (const v of values) {
    const dbCols = m.cols.map((c) => c.db);
    const vals = m.cols.map((c) => (v[c.camel] === undefined ? null : v[c.camel]));
    const placeholders = dbCols.map((_, i) => `$${i + 1}`).join(",");
    await client.query(
      `INSERT INTO ${m.table} (${dbCols.join(",")}) VALUES (${placeholders})`,
      vals
    );
  }
}

// GET all data in one call
app.get("/api/data", async (req, res) => {
  try {
    const [products, receipts, sales, expenses] = await Promise.all([
      fetchAll("products"),
      fetchAll("receipts"),
      fetchAll("sales"),
      fetchAll("expenses"),
    ]);
    res.json({ products, receipts, sales, expenses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Verilənlər bazası xətası" });
  }
});

// PUT (replace-all) for each resource — simple & safe at small-shop scale
for (const resource of Object.keys(MAPS)) {
  app.put(`/api/${resource}`, async (req, res) => {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ error: "Massiv (array) gözlənilir" });
    }
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await replaceAll(client, resource, req.body);
      await client.query("COMMIT");
      res.json({ ok: true });
    } catch (err) {
      await client.query("ROLLBACK");
      console.error(err);
      res.status(500).json({ error: "Yadda saxlama xətası" });
    } finally {
      client.release();
    }
  });
}

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server işləyir: http://localhost:${PORT}`);
});
