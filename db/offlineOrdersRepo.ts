import { db } from "./index";

export interface OfflineOrder {
    id?: number;
    payload: string;
    status?: string;
    created_at?: string;
}

export const insertOfflineOrder = (payloadStr: string) => {
    try {
        const result = db.runSync(
            `INSERT INTO offline_orders (payload, status) VALUES (?, 'pending')`,
            [payloadStr]
        );
        return result.lastInsertRowId;
    } catch (error) {
        console.error("Error inserting offline order:", error);
        return null;
    }
};

export const getPendingOfflineOrders = (): OfflineOrder[] => {
    try {
        return db.getAllSync(`SELECT * FROM offline_orders WHERE status = 'pending'`);
    } catch (error) {
        console.error("Error fetching pending offline orders:", error);
        return [];
    }
};

export const deleteOfflineOrder = (id: number) => {
    try {
        db.runSync(`DELETE FROM offline_orders WHERE id = ?`, [id]);
    } catch (error) {
        console.error("Error deleting offline order:", error);
    }
};
