// src/db/events.ts (or extend cartEvents.ts)
import mitt from 'mitt';

type Events = {
  'cart-changed': string | undefined;       // customerId
  'customers-changed': string | undefined;  // optional customerId or null for full sync
  'offline-orders-synced': void;
};

export const appEvents = mitt<Events>();

export function notifyCartChanged(customerId?: string) {
  appEvents.emit('cart-changed', customerId);
}

export function notifyCustomersChanged(customerId?: string) {
  appEvents.emit('customers-changed', customerId);
}

export function notifyOfflineOrdersSynced() {
  appEvents.emit('offline-orders-synced');
}