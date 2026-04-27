import { db } from "./index";

export function initDB() {
  // Migration check for cart_items
  const tableInfo = db.getAllSync('PRAGMA table_info(cart_items)');
  const hasPdse = tableInfo.some((col: any) => col.name === 'pdse');

  if (!hasPdse && tableInfo.length > 0) {
    db.execSync('DROP TABLE IF EXISTS cart_items');
  }

  // Main schema creation
  db.execSync(`
    CREATE TABLE IF NOT EXISTS parts (
      id TEXT PRIMARY KEY,
      sku_external_id TEXT,
      name TEXT,
      description TEXT,
      brand TEXT,
      category_id TEXT,
      category_name TEXT,
      vehicle_model TEXT,
      price REAL,
      is_active INTEGER,
      is_available INTEGER,
      alias TEXT,
      supercedence_part TEXT,
      altUom1 TEXT,
      uom TEXT,
      productImagePath TEXT,
      msl TEXT,
      fsl TEXT,
      modelYear TEXT,
      modelCc TEXT,
      bs6 TEXT,
      created_at TEXT,
      updated_at TEXT,
      schemeBasket1And2 TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_parts_name ON parts(name);
    CREATE INDEX IF NOT EXISTS idx_parts_sku ON parts(sku_external_id);
    CREATE INDEX IF NOT EXISTS idx_parts_model ON parts(vehicle_model);
    CREATE INDEX IF NOT EXISTS idx_parts_category ON parts(category_name);
    CREATE INDEX IF NOT EXISTS idx_parts_brand ON parts(brand);

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pdse TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      sku_external_id TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      price REAL,
      added_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(pdse, customer_id, sku_external_id)
    );

    CREATE TABLE IF NOT EXISTS customers (
      customerCode TEXT PRIMARY KEY,
      pdseCode TEXT,
      name TEXT NOT NULL,
      subType TEXT,
      contact TEXT,
      addressLine1 TEXT,
      addressLine2 TEXT,
      city TEXT,
      state TEXT,
      pincode TEXT,
      latitude REAL,
      longitude REAL,
      active INTEGER DEFAULT 1,
      visits TEXT,
      lastVisit TEXT,
      noteHistory TEXT,
      activities TEXT,
      retailerImagePath TEXT,
      outletDetails,
      customerCategory TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
    CREATE INDEX IF NOT EXISTS idx_customers_subType ON customers(subType);

    CREATE TABLE IF NOT EXISTS offline_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      payload TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS optimistic_orders (
      order_id        TEXT PRIMARY KEY,
      pdse            TEXT NOT NULL,
      customer_code   TEXT NOT NULL,
      customer_name   TEXT,
      placed_at       TEXT NOT NULL,
      total_value     REAL,
      total_units     REAL,
      total_skus      INTEGER,
      remark          TEXT,
      invoice_number  TEXT,
      order_status    TEXT DEFAULT 'processing',
      created_at      TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at      TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS optimistic_order_items (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id        TEXT NOT NULL,
      pdse            TEXT NOT NULL,
      sku_id          TEXT NOT NULL,
      sku_name        TEXT,
      quantity        REAL,
      price_per_unit  REAL,
      total_value     REAL,
      uom             TEXT DEFAULT 'Pcs',
      dispatched_qty  REAL DEFAULT 0,
      sku_status      TEXT,
      FOREIGN KEY (order_id) REFERENCES optimistic_orders(order_id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_optimistic_pdse ON optimistic_orders(pdse);
    CREATE INDEX IF NOT EXISTS idx_optimistic_items_pdse ON optimistic_order_items(pdse);

    CREATE TABLE IF NOT EXISTS cart_metadata (
      pdse TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      remark TEXT,
      PRIMARY KEY (pdse, customer_id)
    );
  `);

  // Safe ALTERs (non-destructive)
  try { db.execSync(`ALTER TABLE customers ADD COLUMN visits TEXT;`); } catch (e) { }
  try { db.execSync(`ALTER TABLE parts ADD COLUMN productImagePath TEXT;`); } catch (e) { }
  try { db.execSync(`ALTER TABLE customers ADD COLUMN retailerImagePath TEXT;`); } catch (e) { }
  try { db.execSync(`ALTER TABLE customers ADD COLUMN pdseCode TEXT;`); } catch (e) { }
  try {db.execSync(`ALTER TABLE customers ADD COLUMN outletDetails TEXT;`); } catch (e) {}
  try {db.execSync(`ALTER TABLE customers ADD COLUMN customerCategory TEXT;`); } catch (e) {}
  try {db.execSync(`ALTER TABLE customers ADD COLUMN lastOrderUpdated TEXT;`); } catch (e) {}
  try {db.execSync(`ALTER TABLE customers ADD COLUMN lastActivityUpdated TEXT;`); } catch (e) {}
  try {db.execSync(`ALTER TABLE customers ADD COLUMN lastNoteUpdated TEXT;`); } catch (e) {}
  try {db.execSync(`ALTER TABLE customers ADD COLUMN lastDemoUpdated TEXT;`); } catch (e) {}
}