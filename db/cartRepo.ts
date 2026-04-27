// cartRepo.ts

import { db } from "@/db";
import { notifyCartChanged } from "./cartEvents";

export function addToCart(pdse: string, customerId: string, sku: string, qty = 1, price?: number) {
  db.runSync(
    `
    INSERT OR REPLACE INTO cart_items (
      pdse, customer_id, sku_external_id, quantity, price, updated_at
    ) VALUES (?, ?, ?, ?, ?, datetime('now'))
    `,
    [pdse, customerId, sku, qty, price ?? null]
  );
  notifyCartChanged(customerId);
}

export function updateCartQty(pdse: string, customerId: string, sku: string, qty: number) {
  if (qty <= 0) {
    removeFromCart(pdse, customerId, sku);
    return;
  }
  db.runSync(
    `UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE pdse = ? AND customer_id = ? AND sku_external_id = ?`,
    [qty, pdse, customerId, sku]
  );
  notifyCartChanged(customerId);
}

export function removeFromCart(pdse: string, customerId: string, sku: string) {
  db.runSync(
    `DELETE FROM cart_items WHERE pdse = ? AND customer_id = ? AND sku_external_id = ?`,
    [pdse, customerId, sku]
  );
  notifyCartChanged(customerId);
}

// db/cartRepo.ts

export function getCartForCustomer(pdse: string, customerId: string): Array<{
  sku_external_id: string;
  quantity: number;
  price: number | null;
  name: string | null;
  uom: string | null;
  altUom1: string | null;
  // Add only real columns from parts table
}> {
  return db.getAllSync(
    `
    SELECT 
      c.sku_external_id,
      c.quantity,
      c.price,
      p.name,
      p.uom,
      p.altUom1
      -- Do NOT include p.badge (it doesn't exist)
      -- You can safely add: p.brand, p.category_name, p.vehicle_model, p.description if needed
    FROM cart_items c
    LEFT JOIN parts p ON c.sku_external_id = p.sku_external_id
    WHERE c.pdse = ? AND c.customer_id = ?
    ORDER BY p.name ASC
    `,
    [pdse, customerId]
  );
}

export function clearCartForCustomer(pdse: string, customerId: string) {
  db.runSync(`DELETE FROM cart_items WHERE pdse = ? AND customer_id = ?`, [pdse, customerId]);
  db.runSync(`DELETE FROM cart_metadata WHERE pdse = ? AND customer_id = ?`, [pdse, customerId]);
  notifyCartChanged(customerId);
}

export function saveCartRemark(pdse: string, customerId: string, remark: string) {
  db.runSync(
    `INSERT INTO cart_metadata (pdse, customer_id, remark) VALUES (?, ?, ?)
     ON CONFLICT(pdse, customer_id) DO UPDATE SET remark = excluded.remark`,
    [pdse, customerId, remark]
  );
}

export function getCartRemark(pdse: string, customerId: string): string {
  const row = db.getFirstSync<{ remark: string }>(
    `SELECT remark FROM cart_metadata WHERE pdse = ? AND customer_id = ?`,
    [pdse, customerId]
  );
  return row?.remark ?? "";
}

export function getCartItemCount(pdse: string, customerId: string): number {
  const row = db.getFirstSync<{ count: number }>(
    `SELECT COUNT(*) as count FROM cart_items WHERE pdse = ? AND customer_id = ?`,
    [pdse, customerId]
  );
  return row?.count ?? 0;
}

export function getCartItem(pdse: string, customerId: string, sku: string) {
  return db.getFirstSync<{ quantity: number }>(
    `SELECT quantity FROM cart_items WHERE pdse = ? AND customer_id = ? AND sku_external_id = ?`,
    [pdse, customerId, sku]
  );
}

export function updateCartQuantity(pdse: string, customerId: string, sku: string, qty: number) {
  if (qty <= 0) {
    db.runSync(`DELETE FROM cart_items WHERE pdse = ? AND customer_id = ? AND sku_external_id = ?`, [pdse, customerId, sku]);
    notifyCartChanged(customerId);
    return;
  }
  db.runSync(
    `UPDATE cart_items SET quantity = ?, updated_at = datetime('now')
     WHERE pdse = ? AND customer_id = ? AND sku_external_id = ?`,
    [qty, pdse, customerId, sku]
  );
  notifyCartChanged(customerId);
}

export function getCartTotalUnits(pdse: string, customerId: string): number {
  const row = db.getFirstSync<{ total: number }>(
    `SELECT SUM(quantity) as total FROM cart_items WHERE pdse = ? AND customer_id = ?`,
    [pdse, customerId]
  );
  return row?.total ?? 0;
}

export function getCartTotalAmount(pdse: string, customerId: string): number {
  const row = db.getFirstSync<{ total: number }>(
    `SELECT SUM(quantity * price) as total FROM cart_items WHERE pdse = ? AND customer_id = ?`,
    [pdse, customerId]
  );
  return row?.total ?? 0;
}

export function getAllDraftsForPdse(pdse: string): Array<{
  customer_id: string;
  customer_name: string;
  total_items: number;
  total_amount: number;
  updated_at: string;
}> {
  return db.getAllSync(
    `
    SELECT 
      c.customer_id,
      cust.name as customer_name,
      COUNT(c.sku_external_id) as total_items,
      SUM(c.quantity * c.price) as total_amount,
      MAX(c.updated_at) as updated_at
    FROM cart_items c
    LEFT JOIN customers cust ON c.customer_id = cust.customerCode
    WHERE c.pdse = ?
    GROUP BY c.customer_id
    ORDER BY updated_at DESC
    `,
    [pdse]
  );
}

function copyCartData(pdse: string, oldCustomerId: string, newCustomerId: string) {
  const items = db.getAllSync<{ sku_external_id: string, quantity: number, price: number | null }>(
    `SELECT sku_external_id, quantity, price FROM cart_items WHERE pdse = ? AND customer_id = ?`,
    [pdse, oldCustomerId]
  );

  for (const item of items) {
    db.runSync(
      `
      INSERT INTO cart_items (
        pdse, customer_id, sku_external_id, quantity, price, updated_at
      ) VALUES (?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(pdse, customer_id, sku_external_id) DO UPDATE SET
        quantity = quantity + excluded.quantity,
        price = excluded.price,
        updated_at = datetime('now')
      `,
      [pdse, newCustomerId, item.sku_external_id, item.quantity, item.price]
    );
  }

  // Copy remark
  const remark = getCartRemark(pdse, oldCustomerId);
  if (remark) {
    saveCartRemark(pdse, newCustomerId, remark);
  }
}

export function transferCartItems(pdse: string, oldCustomerId: string, newCustomerId: string) {
  copyCartData(pdse, oldCustomerId, newCustomerId);

  // Clear the old cart directly without triggering the global clearCartForCustomer which notifies too early
  db.runSync(`DELETE FROM cart_items WHERE pdse = ? AND customer_id = ?`, [pdse, oldCustomerId]);
  db.runSync(`DELETE FROM cart_metadata WHERE pdse = ? AND customer_id = ?`, [pdse, oldCustomerId]);

  notifyCartChanged(oldCustomerId);
  notifyCartChanged(newCustomerId);
}

export function copyCartItems(pdse: string, oldCustomerId: string, newCustomerId: string) {
  copyCartData(pdse, oldCustomerId, newCustomerId);

  notifyCartChanged(oldCustomerId);
  notifyCartChanged(newCustomerId);
}