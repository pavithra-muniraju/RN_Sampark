// optimisticOrdersRepo.ts
import { getPdseCodeSync } from '@/services/authStorage';
import { db } from "./index";

// Raw DB row shape (matches your CREATE TABLE)
interface OptimisticOrderRow {
  order_id: string;
  pdse: string;
  customer_code: string;
  customer_name: string | null;
  placed_at: string;
  total_value: number;
  total_units: number;
  total_skus: number;
  remark: string | null;
  invoice_number: string | null;
  order_status: string;
  created_at: string;
  updated_at: string;
}

// UI shape for optimistic orders (matches real API + OrdersScreen)
export interface OptimisticOrder {
  orderId: string;           // This stores the full OrderNumber
  customerCode: string;
  customerName: string;
  placedDateTime: string;
  orderValue: string;
  unitsPlaced: string;
  totalSkus: string;
  remark?: string;
  invoiceNumber?: string | null;
  orderStatus: string;       // "Processing"
  orderItems: OptimisticOrderItem[];
  raw?: OptimisticOrderRow;  // optional for debugging
}

// Line item shape
export interface OptimisticOrderItem {
  skuId: string;
  skuName: string;
  quantity: number;
  pricePerUnit: number;
  totalValue: number;
  uom: string;
  dispatchedQuantity: number;
  skuStatus: string;
}

type InsertOptimisticOrderParams = {
  orderId: string;
  customerCode: string;
  customerName: string;
  placedDateTime: string;
  totalValue: number;
  totalUnits: number;
  totalSkus: number;
  remark?: string;
  lineItems: Array<{
    skuId: string;
    skuName: string;
    quantity: number;
    pricePerUnit: number;
    totalValue: number;
    uom?: string;
  }>;
  invoiceNumber?: string | null;
  orderStatus?: string;
};


export const insertOptimisticOrder = (params: InsertOptimisticOrderParams) => {
  const {
    orderId,
    customerCode,
    customerName,
    placedDateTime,
    totalValue,
    totalUnits,
    totalSkus,
    remark,
    lineItems,
    invoiceNumber = null,
    orderStatus = "processing"
  } = params;

  const pdse = getPdseCodeSync() ?? "";
  if (!pdse || !orderId) return;

  db.runSync("BEGIN TRANSACTION");

  try {
    db.runSync(
      `INSERT OR REPLACE INTO optimistic_orders (
        order_id, pdse, customer_code, customer_name, placed_at,
        total_value, total_units, total_skus, remark, invoice_number, order_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        pdse,
        customerCode,
        customerName,
        placedDateTime,
        totalValue,
        totalUnits,
        totalSkus,
        remark ?? null,
        invoiceNumber,
        orderStatus
      ]
    );

    db.runSync(
      `DELETE FROM optimistic_order_items WHERE order_id = ? AND pdse = ?`,
      [orderId, pdse]
    );

    lineItems.forEach(item => {
      db.runSync(
        `INSERT INTO optimistic_order_items (
          order_id, pdse, sku_id, sku_name, quantity, price_per_unit,
          total_value, uom, dispatched_qty, sku_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'Open')`,
        [
          orderId,
          pdse,
          item.skuId,
          item.skuName,
          item.quantity,
          item.pricePerUnit,
          item.totalValue,
          item.uom ?? "Pcs"
        ]
      );
    });

    db.runSync("COMMIT");
  } catch (e) {
    db.runSync("ROLLBACK");
    console.error("Failed to save optimistic order:", e);
  }
};

const getOrderItems = (orderId: string, pdse: string): OptimisticOrderItem[] => {
  const rawItems = db.getAllSync(
    `SELECT 
      sku_id           AS skuId,
      sku_name         AS skuName,
      quantity         AS quantity,
      price_per_unit   AS pricePerUnit,
      total_value      AS totalValue,
      uom              AS uom,
      dispatched_qty   AS dispatchedQuantity,
      sku_status       AS skuStatus
     FROM optimistic_order_items 
     WHERE order_id = ? AND pdse = ?`,
    [orderId, pdse]
  );

  // Map + convert types safely (SQLite returns numbers as numbers, but nulls possible)
  return rawItems.map((row: any) => ({
    skuId: String(row.skuId ?? ""),
    skuName: String(row.skuName ?? "Unknown SKU"),
    quantity: Number(row.quantity ?? 0),
    pricePerUnit: Number(row.pricePerUnit ?? 0),
    totalValue: Number(row.totalValue ?? 0),
    uom: String(row.uom ?? "Pcs"),
    dispatchedQuantity: Number(row.dispatchedQuantity ?? 0),
    skuStatus: String(row.skuStatus ?? "Open"),
  }));
};

export const getOptimisticOrdersForPdse = (): OptimisticOrder[] => {
  const pdse = getPdseCodeSync() ?? "";
  if (!pdse) return [];

  const rows: OptimisticOrderRow[] = db.getAllSync(
    `SELECT * FROM optimistic_orders WHERE pdse = ? ORDER BY placed_at DESC`,
    [pdse]
  );

  return rows.map(row => {
    const items = getOrderItems(row.order_id, pdse);

    return {
      orderId: row.order_id,
      customerCode: row.customer_code,
      customerName: row.customer_name ?? "Unknown",
      placedDateTime: row.placed_at,
      orderValue: row.total_value.toString(),
      unitsPlaced: row.total_units.toString(),
      totalSkus: row.total_skus.toString(),
      remark: row.remark ?? undefined,
      invoiceNumber: row.invoice_number ?? undefined,
      orderStatus: "Processing",
      orderItems: items,          // Now correctly typed
      raw: row,
    };
  });
};

export const deleteOptimisticOrder = (orderId: string) => {
  const pdse = getPdseCodeSync() ?? "";
  if (!pdse) return;

  db.runSync(
    `DELETE FROM optimistic_orders WHERE order_id = ? AND pdse = ?`,
    [orderId, pdse]
  );
  // items auto-deleted via cascade
};