// partSyncState.ts
import * as SecureStore from "expo-secure-store";

const LAST_SYNC_DATE_KEY = "parts_last_sync_date"; // changed name for clarity

export async function getLastSyncDate(): Promise<string | null> {
  return await SecureStore.getItemAsync(LAST_SYNC_DATE_KEY);
}

export async function setLastSyncDate(dateStr: string) {
  await SecureStore.setItemAsync(LAST_SYNC_DATE_KEY, dateStr);
}

// Optional: helper to get today's date string (India time)
export function getTodayDateString(): string {
  const now = new Date();
  // Force IST if needed (but usually device is already in IST)
  return now.toISOString().split("T")[0]; // "2026-02-06"
}