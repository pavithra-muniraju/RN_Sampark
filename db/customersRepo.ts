// db/customersRepo.ts

import { formatName } from '@/features/schedule/ScheduledVisitsScreen';
import { NoteHistory } from '@app/GlobalTypes';
import { db } from '@db';
import { notifyCustomersChanged } from './cartEvents';

export type CustomerDB = {
  active: number;
  activities: string | null;      // JSON string
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  contact: string | null;
  subType: string | null;
  lastVisit: string | null;
  latitude: number | null;
  longitude: number | null;
  noteHistory: string | null;     // JSON string
  outletDetails: string | null;     // JSON string
  pdseCode: string | null;
  name: string;
  customerCode: string;
  retailerImagePath?: string | null;
  visits: string | null;          // JSON string
  created_at: string;
  updated_at: string;
  outletStatus?: string;
  customerCategory?: string;
  lastOrderUpdated?: string;
  lastActivityUpdated?: string;
  lastNoteUpdated?: string;
  lastDemoUpdated?: string;
};

/**
 * Upsert (insert or replace) a list of customers
 * Replaces existing if customerCode matches
 */
export function upsertCustomers(customers: any[]) {
  const customerCodes = customers.map(c => c.customerCode);

  db.execSync("BEGIN TRANSACTION");

  try {
    const stmt = db.prepareSync(`
      INSERT OR REPLACE INTO customers (
        customerCode, pdseCode, name, subType, contact,
        addressLine1, addressLine2, city, state, pincode,
        latitude, longitude, active, lastVisit,
        visits, noteHistory, activities, retailerImagePath,outletDetails,lastOrderUpdated, lastActivityUpdated, lastNoteUpdated, lastDemoUpdated, customerCategory, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `);

    for (const c of customers) {
      stmt.executeSync([
        c.customerCode,
        c.pdseCode || null,
        formatName(c.name) || c.name,
        c.subType || null,
        c.contact || null,
        c.address?.addressLine1 || null,
        c.address?.addressLine2 || null,
        c.address?.city || null,
        c.address?.state || null,
        c.address?.pincode || null,
        c.location?.latitude || null,
        c.location?.longitude || null,
        c.active ? 1 : 0,
        c.visits?.[0]?.checkInDate || null,
        c.visits ? JSON.stringify(c.visits) : null,
        c.noteHistory ? JSON.stringify(c.noteHistory) : null,
        c.activities ? JSON.stringify(c.activities) : null,
        c.retailerImagePath || null,
        c.outletDetails ? JSON.stringify(c.outletDetails) : null,
        c.lastOrderUpdated || null,
        c.lastActivityUpdated || null,
        c.lastNoteUpdated || null,
        c.lastDemoUpdated || null,
        c.customerCategory || c.customercategory || c.outletDetails?.customerCategory || c.outletDetails?.customercategory || null
      ]);
    }

    stmt.finalizeSync();

    // 🔥 Delete customers not present in latest API response
    const placeholders = customerCodes.map(() => '?').join(',');
    db.runSync(
      `DELETE FROM customers WHERE customerCode NOT IN (${placeholders})`,
      customerCodes
    );

    db.execSync("COMMIT");
  } catch (err) {
    db.execSync("ROLLBACK");
    console.error(err);
  }

  notifyCustomersChanged();
}

/**
 * Get single customer by code
 */
export function getCustomerByCode(customerCode: string): CustomerDB | null {
  return db.getFirstSync<CustomerDB>(
    `SELECT * FROM customers WHERE customerCode = ?`,
    [customerCode]
  );
}

/**
 * Get all customers (for search/filter if needed)
 */
export function getAllCustomers(limit = 1000, offset = 0): CustomerDB[] {
  return db.getAllSync<CustomerDB>(
    `SELECT * FROM customers 
     WHERE active = 1 
     OR (
       active = 0 
       AND subType = 'Prospect' 
       AND customerCode IS NOT NULL 
       AND customerCode != ''
     )
     ORDER BY name 
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );
}

export function updateCustomerNoteHistory(
  customerCode: string,
  noteHistory: NoteHistory[]
) {
  db.runSync(
    `UPDATE customers
     SET noteHistory = ?, updated_at = datetime('now')
     WHERE customerCode = ?`,
    [JSON.stringify(noteHistory), customerCode]
  );
}

export function updateCustomerImage(
  customerCode: string,
  imagePath: string
) {
  db.runSync(
    `UPDATE customers
     SET retailerImagePath = ?, updated_at = datetime('now')
     WHERE customerCode = ?`,
    [imagePath, customerCode]
  );
  notifyCustomersChanged();
}

export const hasAnyCustomers = (): boolean => {
  const result = db.getFirstSync<{ count: number }>(
    `SELECT COUNT(*) as count FROM customers`
  );
  return (result?.count ?? 0) > 0;
};

export const getCustomerNameByCode = (customerCode: string): string | null => {
  const result = db.getFirstSync<{ name: string }>(
    `SELECT name FROM customers WHERE customerCode = ?`,
    [customerCode]
  );
  return result?.name ?? null;
}
