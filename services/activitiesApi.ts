import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

/* ================= TYPES ================= */

export interface ActivityApiResponse {
  success: boolean;
  Order: ActivityOrder[];
  CheckOut: ActivityCheckOut[];
  Checkin: ActivityCheckIn[];
  Demo: ActivityDemo[];
  Notes: ActivityNotes[];
  BTL: any[];
}

interface BaseActivity {
  date: string;
  time: string;
  userCode: string;
  custCode?: string;
  latitude?: string | number;
  longitude?: string | number;
  viewDetail: boolean;
  activityId: number;
}

export interface ActivityOrder extends BaseActivity {
  id: number;
}

export interface ActivityCheckOut extends BaseActivity {
  farDistance: number | string;
}

export interface ActivityCheckIn extends BaseActivity {
  farDistance: number | string;
}

export interface ActivityDemo extends BaseActivity { }
export interface ActivityNotes extends BaseActivity { }

export interface ActivityItem {
  id: string;
  type: string;
  userCode: string;
  distance?: string;
  name?: string;
  date: string;
  time: string;
  timestamp: number;
  doneByName: string;
  latitude: number | string;
  longitude: number | string;
  viewDetail: boolean;
  activityId: number;
  customerCode: string;
}

/* ================= HELPERS (Unified Logic) ================= */

const formatDistance = (distance: number | string) => {
  if (!distance) return "";
  const num = Number(distance);
  if (Number.isNaN(num)) return "";
  if (num < 1000) return `${num}m Away From Outlet`;
  return `${(num / 1000).toFixed(1)}km Away From Outlet`;
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const formatTime = (time: string) => {
  if (!time) return "";
  const [h, m] = time.split(":");
  const d = new Date();
  d.setHours(Number(h));
  d.setMinutes(Number(m));
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getTimestamp = (date: string, time: string) => {
  return new Date(`${date}T${time}`).getTime();
};

/**
 * Shared logic to flatten and sort activity data. 
 * Kept here to maintain DRY principle without needing external utility folders.
 */
export const transformActivityData = (
  data: Partial<ActivityApiResponse>,
  customerName: string,
  customerCode: string
): ActivityItem[] => {
  if (!data) return [];
  const result: ActivityItem[] = [];

  // CHECK-IN
  data.Checkin?.forEach((item, index) => {
    result.push({
      id: `checkin-${index}`,
      type: "Check-In",
      userCode: item.userCode,
      customerCode: customerCode,
      name: customerName,
      distance: formatDistance(item.farDistance),
      date: formatDate(item.date),
      time: formatTime(item.time),
      timestamp: getTimestamp(item.date, item.time),
      doneByName: "",
      latitude: Number(item.latitude) || 0,
      longitude: Number(item.longitude) || 0,
      viewDetail: item.viewDetail,
      activityId: item.activityId
    });
  });

  // CHECK-OUT
  data.CheckOut?.forEach((item, index) => {
    result.push({
      id: `checkout-${index}`,
      type: "Check-Out",
      userCode: item.userCode,
      customerCode: customerCode,
      name: customerName,
      distance: formatDistance(item.farDistance),
      date: formatDate(item.date),
      time: formatTime(item.time),
      timestamp: getTimestamp(item.date, item.time),
      doneByName: "",
      latitude: Number(item.latitude) || 0,
      longitude: Number(item.longitude) || 0,
      viewDetail: item.viewDetail,
      activityId: item.activityId
    });
  });

  // DEMO
  data.Demo?.forEach((item, index) => {
    result.push({
      id: `demo-${index}`,
      type: "Demo",
      userCode: item.userCode,
      customerCode: customerCode,
      name: customerName,
      date: formatDate(item.date),
      time: formatTime(item.time),
      timestamp: getTimestamp(item.date, item.time),
      doneByName: "",
      latitude: Number(item.latitude) || 0,
      longitude: Number(item.longitude) || 0,
      viewDetail: item.viewDetail,
      activityId: item.activityId
    });
  });

  // BTL Activity
  data.BTL?.forEach((item, index) => {
    result.push({
      id: `btl-${index}`,
      type: "BTL Activity",
      userCode: item.userCode,
      customerCode: customerCode,
      name: customerName,
      date: formatDate(item.date),
      time: formatTime(item.time),
      timestamp: getTimestamp(item.date, item.time),
      doneByName: "",
      latitude: Number(item.latitude) || 0,
      longitude: Number(item.longitude) || 0,
      viewDetail: item.viewDetail,
      activityId: item.activityId
    });
  });

  return result.sort((a, b) => b.timestamp - a.timestamp);
};

/* ================= API ================= */

export const activitiesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ✅ Typed API
    fetchAllActivities: builder.mutation<
      ActivityApiResponse,
      { userCode: string; startDate: string; endDate: string; customerCode?: string }
    >({
      query: (payload) => ({
        url: `${ApiConstant.FETCH_ALL_ACTIVITIES}`,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
  }),
});

export const {
  useFetchAllActivitiesMutation,
} = activitiesApi;