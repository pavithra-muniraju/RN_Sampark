import { db } from "@/db";
import * as SecureStore from "expo-secure-store";

/* ---------------- KEYS ---------------- */
const TOKEN_KEY = "token";
const ACCESS_TOKEN = "access_token";
const NAME_KEY = "name";
const ATTENDANCE_KEY = "attendance";
const PDSE_CODE = "pdseCode";
const LOGIN_TIME = "loginTime";
const CHECKIN_TIME = "checkinTime";
const VISIT_STATUS_KEY = "visitStatus";
const MAX_DISTANCE_KEY = "maxDistanceMeters";
const CURRENT_VERSION = "currentVersion";
export const LAST_SYNC_CUSTOMERS = "lastSyncCustomersDate";
const USERNAME_KEY = "username";
const USER_ROLE = 'userRole';
const USER_CODE_KEY = 'userCode';
const USER_ID_KEY = 'userId';
const ORDER_ACCESS = 'orderAccess';

/* ---------------- TYPES ---------------- */
export type VisitStatus =
  | "NOT_VISITED"
  | "CHECKED_IN"
  | "CHECKED_OUT";

/* ---------------- HELPERS ---------------- */
// const todayKey = () => new Date().toISOString().split("T")[0];

export const todayKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
const normalizeKey = (value: string | number) => String(value);

let _cachedPdseCode: string | null = null;


/* ---------------- TOKEN ---------------- */
export const saveToken = (token: string) =>
  SecureStore.setItemAsync(TOKEN_KEY, token);

export const getToken = () =>
  SecureStore.getItemAsync(TOKEN_KEY);

export const saveAccessToken = (token: string) =>
  SecureStore.setItemAsync(ACCESS_TOKEN, token);

export const getAccessToken = () =>
  SecureStore.getItemAsync(ACCESS_TOKEN);


/* ---------------- ROLE ---------------- */

export const saveRole = (name: string) =>
  SecureStore.setItemAsync(USER_ROLE, name);

export const getRole = () =>
  SecureStore.getItemAsync(USER_ROLE);

/* ---------------- NAME ---------------- */

export const saveName = async (name: string) => {
  await SecureStore.setItemAsync(NAME_KEY, name);
};

export const getName = async () => {
  const name = await SecureStore.getItemAsync(NAME_KEY);
  return name ?? "";
};


/* ---------------- USERNAME ---------------- */

export const saveUsername = (username: string) =>
  SecureStore.setItemAsync(USERNAME_KEY, username);

export const saveUserCode = (userCode: number) =>
  SecureStore.setItemAsync(USER_CODE_KEY, userCode.toString());

export const getUserCode = () =>
  SecureStore.getItemAsync(USER_CODE_KEY);

export const saveUserId = (userId: number) =>
  SecureStore.setItemAsync(USER_ID_KEY, userId.toString());

export const getUserId = () =>
  SecureStore.getItemAsync(USER_ID_KEY);

export const getUsername = () =>
  SecureStore.getItemAsync(USERNAME_KEY);

/* ---------------- ATTENDANCE ---------------- */
export const saveUserAttendance = (attendance: string) =>
  SecureStore.setItemAsync(ATTENDANCE_KEY, attendance);

export const getUserAttendance = () =>
  SecureStore.getItemAsync(ATTENDANCE_KEY);

/* ---------------- ORDER ACCESS ---------------- */
export const saveOrderAccess = (orderAccess: string) =>
  SecureStore.setItemAsync(ORDER_ACCESS, orderAccess);

export const getOrderAccess = () =>
  SecureStore.getItemAsync(ORDER_ACCESS);


/* ---------------- PDSE ---------------- */
export const savePdseCode = async (pdseCode: string) => {
  _cachedPdseCode = pdseCode; // ✅ update memory immediately
  return SecureStore.setItemAsync(PDSE_CODE, pdseCode);
};

export const getPdseCode = async (): Promise<string | null> => {
  if (_cachedPdseCode !== null) {
    return _cachedPdseCode;
  }

  const value = await SecureStore.getItemAsync(PDSE_CODE);
  _cachedPdseCode = value; // can be null
  return value;
};

export const refreshPdseCode = async (): Promise<string | null> => {
  _cachedPdseCode = null;
  return getPdseCode(); // will reload from SecureStore
};

export const getPdseCodeSync = (): string | null => {
  return _cachedPdseCode;
};

/* ---------------- LOGIN TIME ---------------- */
export const saveLoginTime = (loginTime: number) =>
  SecureStore.setItemAsync(LOGIN_TIME, loginTime.toString());

export const getLoginTime = async (): Promise<number | null> => {
  const value = await SecureStore.getItemAsync(LOGIN_TIME);
  return value ? Number(value) : null;
};

/* ---------------- CHECKIN TIME ---------------- */


export const saveCheckinTime = async (
  pdseCode: string | number,
  customerId: string | number,
  time: number
) => {
  const raw = await SecureStore.getItemAsync(CHECKIN_TIME);
  // const data = raw ? JSON.parse(raw) : {};
  const data = safeParseObject(raw);

  const pdseKey = normalizeKey(pdseCode);
  const customerKey = normalizeKey(customerId);
  const today = todayKey();

  data[pdseKey] = {
    ...(data[pdseKey] || {}),
    [today]: {
      ...(data[pdseKey]?.[today] || {}),
      [customerKey]: time,
    },
  };

  await SecureStore.setItemAsync(
    CHECKIN_TIME,
    JSON.stringify(data)
  );
};

export const getCheckinTime = async (
  pdseCode: string | number,
  customerId: string | number
): Promise<number | null> => {
  const raw = await SecureStore.getItemAsync(CHECKIN_TIME);

  if (!raw) return null;

  // const data = JSON.parse(raw);
  const data = safeParseObject(raw);
  const pdseKey = normalizeKey(pdseCode);
  const customerKey = normalizeKey(customerId);
  const today = todayKey();

  return data?.[pdseKey]?.[today]?.[customerKey] ?? null;
};

export const clearCheckinTime = async (
  pdseCode: string | number,
  customerId: string | number
) => {
  const raw = await SecureStore.getItemAsync(CHECKIN_TIME);
  if (!raw) return;

  // const data = JSON.parse(raw);
  const data = safeParseObject(raw);
  const pdseKey = normalizeKey(pdseCode);
  const customerKey = normalizeKey(customerId);
  const today = todayKey();

  if (data?.[pdseKey]?.[today]?.[customerKey]) {
    delete data[pdseKey][today][customerKey];
  }

  await SecureStore.setItemAsync(
    CHECKIN_TIME,
    JSON.stringify(data)
  );
};

export const getVisitStatus = async (
  pdseCode: string | number,
  date: string,
  customerId: string | number
): Promise<VisitStatus> => {
  const raw = await SecureStore.getItemAsync(VISIT_STATUS_KEY);
  if (!raw) return "NOT_VISITED";

  // const data = JSON.parse(raw);
  const data = safeParseObject(raw);

  const pdseKey = normalizeKey(pdseCode);
  const customerKey = normalizeKey(customerId);

  return (
    data?.[pdseKey]?.[date]?.customers?.[customerKey]?.status ??
    "NOT_VISITED"
  );
};

export const getActiveCheckinCustomer = async (
  pdseCode: string | number,
  date: string
): Promise<string | null> => {
  const raw = await SecureStore.getItemAsync(VISIT_STATUS_KEY);
  if (!raw) return null;

  const data = safeParseObject(raw);
  const pdseKey = normalizeKey(pdseCode);

  const customers = data?.[pdseKey]?.[date]?.customers || {};

  for (const customerKey in customers) {
    if (customers[customerKey].status === "CHECKED_IN") {
      return customerKey;
    }
  }

  return null;
};


export const saveVisitStatus = async (
  pdseCode: string | number,
  customerId: string | number,
  status: VisitStatus
) => {
  await cleanupOldVisitStatus();

  const raw = await SecureStore.getItemAsync(VISIT_STATUS_KEY);
  // const data = raw ? JSON.parse(raw) : {};
  const data = safeParseObject(raw);

  const pdseKey = normalizeKey(pdseCode);
  const customerKey = normalizeKey(customerId);
  const today = todayKey();

  const existingDayData =
    typeof data?.[pdseKey]?.[today] === "object" &&
      data?.[pdseKey]?.[today] !== null
      ? data[pdseKey][today]
      : {};

  data[pdseKey] = {
    ...(data[pdseKey] || {}),
    [today]: {
      ...existingDayData,
      customers: {
        ...(existingDayData.customers || {}),
        [customerKey]: {
          ...(existingDayData.customers?.[customerKey] || {}),
          status,
        },
      },
    },
  };

  await SecureStore.setItemAsync(
    VISIT_STATUS_KEY,
    JSON.stringify(data)
  );
};

/* ---------------- MAX DISTANCE (FROM API) ---------------- */

export const saveMaxDistanceMeters = async (value?: number) => {
  const safeValue = value ?? 0;

  await SecureStore.setItemAsync(
    MAX_DISTANCE_KEY,
    safeValue.toString()
  );

}

export const getMaxDistanceMeters = async (): Promise<number> => {
  const value = await SecureStore.getItemAsync(MAX_DISTANCE_KEY);
  return value ? Number(value) : 500;
};

/* ---------------- CURRENT VERSION ---------------- */

export const saveCurrentVersion = async (version: string) => {
  await SecureStore.setItemAsync(CURRENT_VERSION, version);
};

export const getCurrentVersion = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync(CURRENT_VERSION);
};


/* ---------------- LOGOUT ---------------- */
export const removeToken = async () => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(NAME_KEY);
  await SecureStore.deleteItemAsync(USERNAME_KEY);
  await SecureStore.deleteItemAsync(ATTENDANCE_KEY);
  await SecureStore.deleteItemAsync(PDSE_CODE);
  await SecureStore.deleteItemAsync(LOGIN_TIME);
  await SecureStore.deleteItemAsync("mobile_no");
  await SecureStore.deleteItemAsync(USER_ROLE);
  await SecureStore.deleteItemAsync(ORDER_ACCESS);
  await SecureStore.deleteItemAsync(ACCESS_TOKEN);
  await SecureStore.deleteItemAsync(LAST_SYNC_CUSTOMERS);

  // Clear ONLY customers table (do NOT touch parts)
  _cachedPdseCode = null;
  if (db) {
    try {
      db.runSync(`DELETE FROM customers`);
    } catch (e) {
      console.log("DB cleanup failed", e);
    }
  }
};

export const saveHgpdCode = (hgpdPdCode: string) => {
  return SecureStore.setItemAsync("hgpdPdCode", hgpdPdCode);
}

export const getHgpdCode = () => {
  const hgpdCode = SecureStore.getItemAsync("hgpdPdCode");
  return hgpdCode;
}

export const saveMobileNumber = async (mobile: string) => {
  await SecureStore.setItemAsync("mobile_no", mobile);
};

export const getMobileNumber = async () => {
  return await SecureStore.getItemAsync("mobile_no");
};

const safeParseObject = (raw: string | null) => {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
};

export const cleanupOldVisitStatus = async () => {
  const raw = await SecureStore.getItemAsync(VISIT_STATUS_KEY);
  const data = safeParseObject(raw);

  const today = todayKey();
  let modified = false;

  for (const pdseCode in data) {
    const dates = data[pdseCode];

    if (typeof dates !== "object" || dates === null) {
      delete data[pdseCode];
      modified = true;
      continue;
    }

    for (const date in dates) {
      if (date !== today) {
        delete dates[date];
        modified = true;
      }
    }

    if (Object.keys(dates).length === 0) {
      delete data[pdseCode];
      modified = true;
    }
  }

  if (modified) {
    await SecureStore.setItemAsync(
      VISIT_STATUS_KEY,
      JSON.stringify(data)
    );
  }
};