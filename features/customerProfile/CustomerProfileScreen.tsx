import ActivitiesTab from "@/components/mobile/ActivitiesTab";
import CheckInOutToggle from "@/components/mobile/CheckInOutToggle";
import OrdersTab from "@/components/mobile/OrdersTab";
import OverviewTab from "@/components/mobile/OverviewTab";
import ProfileTab from "@/components/mobile/ProfileTab";
import { Feather, Ionicons, MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { Image as ExpoImage } from "expo-image";
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import appTheme from "@/constants/theme";
import { showError } from "@/utils/toast";

import {
  clearCheckinTime,
  getActiveCheckinCustomer,
  getCheckinTime,
  getOrderAccess,
  getPdseCodeSync,
  getRole,
  getUserAttendance,
  getVisitStatus,
  saveCheckinTime,
  saveVisitStatus,
  todayKey,
  VisitStatus
} from "@/services/authStorage";

import { useVisitCheckinMutation } from "@/services/visitCheckinApi";
import { useCheckinTimer } from "@/utilities/hooks/useCheckinTimer";

import CustomDateBottomSheet from "@/components/mobile/BottomSheetComponent/CustomDateBottomSheet";
import FetchLocationBottomSheet from "@/components/mobile/BottomSheetComponent/FetchLocationBottomSheet";
import OrderStatusBottomSheet, { OrderStatus } from "@/components/mobile/BottomSheetComponent/OrderStatusBottomSheet";
import NotesTab from "@/components/mobile/NotesTab";
import VisitsTab from "@/components/mobile/VisitsTab";
import { Strings } from "@/constants/Constant";
import { transformActivityData, useFetchAllActivitiesMutation } from "@/services/activitiesApi";


import { useGetBrOrderDetailsMutation } from "@/services/getBrOrderDetails.api";
import { useGetVisitsMutation } from "@/services/visits.api";
import useLocationCheckIn, { getDistanceInMeters } from "@/utilities/hooks/useLocationCheckIn";
import { SafeAreaView } from "react-native-safe-area-context";

// NEW: Import to load customer from local DB
// import KpiTab from "@/components/KpiTab";
import ActivityStatusBottomSheet from "@/components/mobile/BottomSheetComponent/ActivityStatusBottomSheet";
import ActivityTypeBottomSheet from "@/components/mobile/BottomSheetComponent/ActivityTypeBottomSheet";
import DateRangeBottomSheet from "@/components/mobile/BottomSheetComponent/DateRangeBottomSheet";
import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import KpiTab from "@/components/mobile/KpiTab";
import SchemesTab from "@/components/mobile/SchemesTab";
import { appEvents } from "@/db/cartEvents";
import { getCustomerByCode } from "@/db/customersRepo";
import { getOptimisticOrdersForPdse } from "@/db/optimisticOrdersRepo";
import { dialCall, formatName } from "@/features/schedule/ScheduledVisitsScreen";
import { useAttendance } from "@/utilities/hooks/useAttendance";
import { navigateToGoogleMaps } from "@/utils/mapNavigation";
import BottomAttendanceSheet from "../schedule/components/BottomAttendenceSheet";
import { useCustomerProfile } from "./hooks/useCustomerProfile";

const TABS = [
  "Overview",
  "Schemes",
  "KPI",
  "Orders",
  "Visits",
  "Activities",
  "Notes",
  "Profile",
] as const;

type DateRange =
  | string
  | {
    startDate: Date;
    endDate: Date;
  }
  | null;

interface AppliedFilters {
  dateRange: DateRange;
  orderStatus: string[];
}

const CustomerProfileScreen = () => {
  const { customerCode } = useLocalSearchParams<{ customerCode: string }>();

  // Load customer from local DB
  const [customer, setCustomer] = useState<any>(null);
  const [isLoadingCustomer, setIsLoadingCustomer] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false)
  const [timerRefreshKey, setTimerRefreshKey] = useState(0);
  const [cantakeOrder, setCanTakeOrder] = useState<boolean>(true);

  useEffect(() => {
    if (!customerCode) {
      showError({ message: "No customer selected" });
      router.back();
      return;
    }

    const loadCustomer = async () => {
      try {
        setIsLoadingCustomer(true);
        const dbCustomer = getCustomerByCode(customerCode);
        if (!dbCustomer) {
          showError({ message: "Customer not found" });
          router.back();
          return;
        }
        setCustomer(dbCustomer);
      } catch (err) {
        console.error("Failed to load customer:", err);
        showError({ message: "Failed to load customer details" });
      } finally {
        setIsLoadingCustomer(false);
      }
    };

    loadCustomer();
  }, [customerCode]);

  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Overview");
  const [visitStatus, setVisitStatus] = useState<VisitStatus>("NOT_VISITED");
  const [showOrderStatusSheet, setShowOrderStatusSheet] = useState(false);
  const [showAttendanceSheet, setShowAttendanceSheet] = useState(false);
  const [showActivityTypeSheet, setShowActivityTypeSheet] = useState(false);
  const [showActivityStatusSheet, setShowActivityStatusSheet] = useState(false);
  const [showDateRangeSheet, setShowDateRangeSheet] = useState(false);
  const [showCustomDateSheet, setShowCustomDateSheet] = useState(false);
  const [isAttendanceMarked, setIsAttendanceMarked] = useState<boolean>(false);
  const [allNotes, setAllNotes] = useState([]);
  const [allVisits, setAllVisits] = useState([]);
  const [allActivities, setAllActivities] = useState([]);
  const [selectedRange, setSelectedRange] = useState<{
    startDate?: string;
    endDate?: string;
  }>({});
  const [orderDateRange, setOrderDateRange] = useState<{
    startDate: string;
    endDate: string;
  }>({
    startDate: new Date(new Date().setDate(new Date().getDate() - 90)).toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });
  const [orderStatus, setOrderStatus] = useState<OrderStatus[]>(["All Orders"]);
  const [dateOption, setDateOption] = useState("");
  const [recentOrder, setRecentOrder] = useState<any>(null);
  const [allOrders, setAllOrders] = useState([]);

  const [visitCheckin] = useVisitCheckinMutation();

  const [getVisits] = useGetVisitsMutation();
  const [fetchAllActivitiesApi] = useFetchAllActivitiesMutation();
  const { uploadCapturedImage } = useCustomerProfile();

  const [getBrOrderDetails] = useGetBrOrderDetailsMutation();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [optimisticOrders, setOptimisticOrders] = useState<any[]>([]);
  const { markAttendance } = useAttendance();


  const isCheckedIn = visitStatus === "CHECKED_IN";

  const {
    visible,
    checkInStatus,
    location,
    startCheckIn,
    cancelCheckIn,
    forceCheckIn,
  } = useLocationCheckIn(customer?.latitude, customer?.longitude);

  const [pdseCode, setPdseCode] = useState<string | null>(null);

  useEffect(() => {
    const pdse = getPdseCodeSync();
    if (pdse != null) {
      setPdseCode(pdse);
    }
  }, []);

  const reloadCustomer = () => {
    if (!customerCode) return;
    try {
      const dbCustomer = getCustomerByCode(customerCode);
      if (dbCustomer) {
        setCustomer(dbCustomer);
        console.log("Customer reloaded from DB:", dbCustomer.customerCode);
      } else {
        showError({ message: "Customer not found after reload" });
        router.back();
      }
    } catch (err) {
      console.error("Failed to reload customer:", err);
    }
  };

  useEffect(() => {
    if (customer) {
      getAllNotes();
    }
  }, [customer])

  useFocusEffect(
    useCallback(() => {
      reloadCustomer();
      getAllVisits();
      getAllActivities();
      getOrderDetails();
      // ✅ Read DB Orders
      const dbOrders = getOptimisticOrdersForPdse();
      dbOrders.forEach((order) => {
        order["isOptimistic"] = true;
      });
      console.log('DB ORDERS--', dbOrders);

      setOptimisticOrders(dbOrders);

      let isActive = true;

      (async () => {
        // const pdseCode = getPdseCodeSync()

        const role = await getRole();
        const orderAccessStatus = await getOrderAccess();
        setCanTakeOrder(
          orderAccessStatus ? JSON.parse(orderAccessStatus) : false
        );

        if (role === 'PDSM') {
          setOptimisticOrders(dbOrders.filter(o => o.customerCode === customer?.customerCode));
        }
        else {
          setOptimisticOrders(dbOrders);
        }
        // Fetch attendance flag locally
        try {
          const storedValue = await getUserAttendance();
          const attendanceMarked = JSON.parse(storedValue ?? "false");
          setIsAttendanceMarked(attendanceMarked);
        } catch (err) {
          console.warn("Failed to fetch user attendance locally", err);
        }

        if (pdseCode == null || !isActive || !customer?.customerCode) return;

        const today = todayKey();
        const vStatus = await getVisitStatus(pdseCode, today, customer.customerCode);
        if (isActive) {
          setVisitStatus(vStatus);
        }
      })();

      return () => {
        isActive = false;
      };
    }, [customer?.customerCode, pdseCode])
  );

  const getCurrentTime = () =>
    new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

  const performVisitAction = useCallback(async () => {
    if (!customer?.customerCode) return;

    try {
      // const pdseCode = getPdseCodeSync()
      if (!pdseCode) return;

      const checkedType = visitStatus === "CHECKED_IN" ? "CHECK_OUT" : "CHECK_IN";

      let farDistance = "";

      if (location && customer?.latitude != null && customer?.longitude != null) {
        const actualDistance = getDistanceInMeters(
          location.latitude,
          location.longitude,
          customer.latitude,
          customer.longitude
        );

        const roundedDistance = Math.round(actualDistance);

        farDistance = `${roundedDistance}`;
      }

      const payload = {
        customerCode: customer.customerCode,
        pdseCode,
        duration: getCurrentTime(),
        checkedType,
        isLocationProvided: false,
        farDistance,
      };

      if (checkedType === "CHECK_IN") {
        const activeCustomerId = await getActiveCheckinCustomer(pdseCode, todayKey());
        if (activeCustomerId && activeCustomerId !== customer.customerCode) {
          try {
            const checkoutPayload = {
              customerCode: activeCustomerId,
              pdseCode,
              duration: getCurrentTime(),
              checkedType: "CHECK_OUT",
              isLocationProvided: false,
              farDistance: farDistance,
            };
            const checkoutRes = await visitCheckin(checkoutPayload).unwrap();
            if (checkoutRes?.success) {
              await saveVisitStatus(pdseCode, activeCustomerId, "CHECKED_OUT");
              await clearCheckinTime(pdseCode, activeCustomerId);
            }
          } catch (e) {
            console.log("Auto-checkout failed for previous customer", e);
          }
        }
      }

      const res = await visitCheckin(payload).unwrap();

      if (!res?.success) {
        showError({
          title: "Action Not Allowed",
          message: res?.message || "Already completed for today",
          position: "top",
        });
        return;
      }

      const newStatus: VisitStatus = checkedType === "CHECK_IN" ? "CHECKED_IN" : "CHECKED_OUT";

      await saveVisitStatus(pdseCode, customer.customerCode, newStatus);

      setVisitStatus(newStatus);

      await getAllVisits();

      if (checkedType === "CHECK_IN") {
        const now = Date.now();
        await saveCheckinTime(pdseCode, customer.customerCode, now);
        const debug = await getCheckinTime(pdseCode, customer.customerCode);
        console.log("RAW AFTER SAVE:", debug);
        setTimerRefreshKey(prev => prev + 1);
      } else {
        await clearCheckinTime(pdseCode, customer.customerCode);  // ✅ IMPORTANT
        setTimerRefreshKey(prev => prev + 1);
      }
    } catch (error: any) {
      console.log('CHECKERR---', error);

      showError({
        title: "Visit Status",
        message: error?.data?.message || error?.message || "Something went wrong",
        position: "top",
      });
    }
  }, [visitStatus, location, customer, visitCheckin]);


  const { timingText: checkinTiming, sessionDuration } =
    useCheckinTimer(
      () =>
        pdseCode && customer?.customerCode
          ? getCheckinTime(pdseCode, customer.customerCode)
          : Promise.resolve(null),
      {
        prefix: "Checked in:",
      },
      timerRefreshKey
    );

  useEffect(() => {
    if (checkInStatus === "success") {
      performVisitAction();
    }
  }, [checkInStatus])

  const handleTogglePress = async () => {
    const storedValue = await getUserAttendance();
    const isAttendanceMarked = JSON.parse(storedValue ?? "false");

    if (!isAttendanceMarked) {
      setShowAttendanceSheet(true);
      return;
    }

    const checkedType = visitStatus === "CHECKED_IN" ? "CHECK_OUT" : "CHECK_IN";

    if (checkedType === "CHECK_OUT") {
      performVisitAction();
      return;
    }

    startCheckIn();
  };

  const getAllNotes = () => {
    console.log('customer.noteHistory raw:', customer?.noteHistory);

    if (!customer?.noteHistory) {
      setAllNotes([]);
      return;
    }

    try {
      let parsed = JSON.parse(customer.noteHistory);

      // Handle double-stringified case (common bug)
      if (typeof parsed === 'string') {
        console.warn("noteHistory was double-stringified — parsing again");
        parsed = JSON.parse(parsed);
      }

      // Final safety: must be array
      if (!Array.isArray(parsed)) {
        console.warn("noteHistory parsed but not an array:", parsed);
        setAllNotes([]);
        return;
      }

      const formatted = parsed
        .map((n: any) => {
          const noteDateStr = `${n.noteCreatedDate || '1970-01-01'}T${n.noteCreatedAt || '00:00:00'}`;
          const date = new Date(noteDateStr);

          if (Number.isNaN(date.getTime())) return null;

          return {
            id: `${n.noteCreatedDate}_${n.noteCreatedAt}_${n.noteDetail}`, // ✅ stable unique key
            date,
            text: n.noteDetail || "",
          };
        })
        .filter((n: any) => n !== null)
        .sort((a: any, b: any) => b.date.getTime() - a.date.getTime())
        .slice(0, 5);


      console.log("Formatted notes:", formatted); // debug
      setAllNotes(formatted as any);
    } catch (err) {
      console.error("Failed to parse noteHistory:", err);
      setAllNotes([]);
    }
  };

  const getAllVisits = async () => {
    console.log('customer:>');
    if (!customer?.customerCode) return;
    // const pdseCode = getPdseCodeSync()
    if (pdseCode == null) return;
    try {
      const payload = {
        customerCode: customer.customerCode,
        pdseCode,
        fromDate: "",
        toDate: "",
      };
      const res = await getVisits(payload).unwrap();
      if (res?.success) {
        setAllVisits(res?.visits || res?.data?.visits || []);
      }
    } catch (error: any) {
      console.log('error :>> ', error);
    }
  };

  const getAllActivities = async () => {
    if (!customer?.customerCode || !pdseCode) return;

    try {
      // Get current month range for consistency with ActivitiesTab
      const now = new Date();
      const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .split("T")[0];
      const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        .toISOString()
        .split("T")[0];

      const payload = {
        userCode: pdseCode,
        customerCode: customer.customerCode,
        startDate,
        endDate,
      };

      const res = await fetchAllActivitiesApi(payload).unwrap();

      if (res) {
        const transformed = transformActivityData(res as any, customer.name, customer.customerCode);
        setAllActivities(transformed as any);
      }
    } catch (error: any) {
      console.log('error fetching unified activities:>> ', error);
    }
  };


  const getOrderDetails = async () => {
    if (!customer?.customerCode) return;
    try {
      const payload = {
        code: customer.customerCode,
        type: "Customer",
        startDate: orderDateRange.startDate,
        endDate: orderDateRange.endDate,
        flag: "Creation",//"Dispatch", 
      };
      console.log(payload, "<<:payload");

      const res = await getBrOrderDetails(payload).unwrap();

      if (res?.data) {
        const orderData = Array.isArray(res?.data) ? res.data : (res?.data || []);
        setAllOrders(orderData);
      } else {
        setAllOrders([]);
      }
    } catch (error: any) {
      console.log('error :>> ', error);
    }
  };

  const handleOrderDateRangeChange = (range: any) => {
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    if (range === "Today") {
      setOrderDateRange({ startDate: todayStr, endDate: todayStr });
    } else if (range === "Yesterday") {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      setOrderDateRange({ startDate: yesterdayStr, endDate: yesterdayStr });
    } else if (range === "This Week") {
      const current = new Date();
      const first = current.getDate() - current.getDay();
      const last = first + 6;
      const firstDay = new Date(current.setDate(first)).toISOString().split("T")[0];
      const lastDay = new Date(new Date().setDate(last)).toISOString().split("T")[0];
      setOrderDateRange({ startDate: firstDay, endDate: lastDay });
    } else if (range === "Last Week") {
      const lastWeekStart = new Date();
      lastWeekStart.setDate(lastWeekStart.getDate() - 7);
      const lastWeekStartStr = lastWeekStart.toISOString().split("T")[0];
      setOrderDateRange({ startDate: lastWeekStartStr, endDate: todayStr });
    } else if (range === "Last 30 days") {
      const last30DaysStart = new Date();
      last30DaysStart.setDate(last30DaysStart.getDate() - 30);
      const last30DaysStartStr = last30DaysStart.toISOString().split("T")[0];
      setOrderDateRange({ startDate: last30DaysStartStr, endDate: todayStr });
    } else if (range === "Last 60 days") {
      const last60DaysStart = new Date();
      last60DaysStart.setDate(last60DaysStart.getDate() - 60);
      const last60DaysStartStr = last60DaysStart.toISOString().split("T")[0];
      setOrderDateRange({ startDate: last60DaysStartStr, endDate: todayStr });
    } else if (typeof range === "object" && range?.startDate && range?.endDate) {
      setOrderDateRange({
        startDate: new Date(range.startDate).toISOString().split("T")[0],
        endDate: new Date(range.endDate).toISOString().split("T")[0],
      });
    } else if (range === null) {
      const last90DaysStart = new Date();
      last90DaysStart.setDate(last90DaysStart.getDate() - 90);
      const last90DaysStartStr = last90DaysStart.toISOString().split("T")[0];
      setOrderDateRange({ startDate: last90DaysStartStr, endDate: todayStr });
    }
  };

  const handleOrderStatusChange = (status: OrderStatus[]) => {
    setOrderStatus(status);
  };

  useEffect(() => {
    if (activeTab === "Orders" || "OverView") {
      getOrderDetails();
    }
  }, [orderDateRange, activeTab]);

  useEffect(() => {
    const handleOfflineSync = () => {
      const dbOrders = getOptimisticOrdersForPdse();
      setOptimisticOrders(dbOrders);
      getOrderDetails();
    };

    appEvents.on('offline-orders-synced', handleOfflineSync);
    return () => appEvents.off('offline-orders-synced', handleOfflineSync);
  }, []);


  const normalizedApiOrders = useMemo(() => {
    if (!allOrders?.length) return [];

    return allOrders
      .filter(o => o.customerCode === customer?.customerCode) // ✅ safety
      .map((order: any) => ({
        orderId: order.orderId,
        customerName: order.customerName,
        customerCode: order.customerCode,
        placedDateTime: order.placedDateTime,
        orderValue: order.orderValue,
        orderItems: order.itemsOrdered,
        itemsDispatched: order.itemsDispatched,
        dispatchDate: order.dispatchDate,
        totalSkus: order.totalSkus || 0,
        unitsPlaced: order.unitsPlaced,
        orderStatus: order.orderStatus,
        rawStatus: order.orderStatus,
        invoiceNumber: order.invoiceNumber,
        pdseName: order.pdseName,
        pdseCode: order.pdseCode,
        isOptimistic: false,
      }));
  }, [allOrders, customer?.customerCode]);


  const normalizedOptimisticOrders = useMemo(() => {

    return optimisticOrders
      .filter(o => o.customerCode === customer?.customerCode) // ✅ IMPORTANT
      .map((o: any) => {
        const isOffline = o.raw?.order_status === 'offline';
        return {
          ...o,
          orderStatus: isOffline ? "Offline" : "Processing",
          rawStatus: isOffline ? "Offline" : "Processing",
          isOptimistic: true,
        };
      });
  }, [optimisticOrders, customer?.customerCode]);

  const mergedOrders = useMemo(() => {
    let all = [
      ...normalizedOptimisticOrders,
      ...normalizedApiOrders,
    ];

    // remove duplicates
    const seen = new Set<string>();
    all = all.filter(o => {
      if (seen.has(o.orderId)) return false;
      seen.add(o.orderId);
      return true;
    });

    // sort by latest first
    all.sort(
      (a, b) =>
        new Date(b.placedDateTime).getTime() -
        new Date(a.placedDateTime).getTime()
    );

    return all;
  }, [normalizedOptimisticOrders, normalizedApiOrders]);

  useEffect(() => {
    const latest = mergedOrders?.reduce((latest, current) => {
      if (!latest) return current;

      return new Date(current.placedDateTime) >
        new Date(latest.placedDateTime)
        ? current
        : latest;
    }, null);

    setRecentOrder(latest);
  }, [allOrders, optimisticOrders]);

  const filteredOrders = useMemo(() => {
    let orders = mergedOrders;

    // 🔹 Filter by status
    if (orderStatus.length && !orderStatus.includes("All Orders")) {
      const statusMap: Record<string, string[]> = {
        "Partially Dispatched": ["Partially Completed", "Partially Dispatched"],
        "Closed": ["Completed", "Closed"],
        "Pending": ["Pending", "Processing", "Offline"],
        "Delivered": ["Delivered"],
        "Dispatched": ["Dispatched"],
        "In transit": ["In transit"],
        "Cancelled": ["Cancelled"],
      };

      orders = orders.filter((order: any) => {
        const raw = order.rawStatus?.toLowerCase() || "";

        return orderStatus.some((status) => {
          const targets = statusMap[status] || [status];
          return targets.some(
            t => t.toLowerCase() === raw
          );
        });
      });
    }

    return orders;
  }, [mergedOrders, orderStatus]);

  const normalizedNotes = useMemo(() => {
    return allNotes.map((note) => {
      // Use the pre-parsed Date object from getAllNotes
      const noteDate = note.date; // already a Date

      return {
        id: note.id,
        date: noteDate,  // ← use the full Date
        text: note.text || "",
      };
    });
  }, [allNotes]);

  const filteredNotes = useMemo(() => {
    if (!selectedRange.startDate || !selectedRange.endDate) {
      return normalizedNotes;
    }

    const start = new Date(selectedRange.startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(selectedRange.endDate);
    end.setHours(23, 59, 59, 999);

    return normalizedNotes.filter((note) => {
      const time = note.date.getTime();  // ← note.date is already Date
      return time >= start.getTime() && time <= end.getTime();
    });
  }, [normalizedNotes, selectedRange]);

  const groupedNotes = useMemo(() => {
    return filteredNotes.reduce((acc: any, note) => {
      const key = note.date.toLocaleString("default", {
        month: "long",
        year: "numeric",
      });

      if (!acc[key]) acc[key] = [];
      acc[key].push(note);
      return acc;
    }, {});
  }, [filteredNotes]);


  const normalizedVisits = useMemo(() => {

    if (!Array.isArray(allVisits)) return [];

    return allVisits
      .map((visit: any, index) => {
        if (!visit?.checkInTime) {
          return null;
        }

        // ✅ fallback time if null
        const timeStr = visit.checkInTime || "00:00:00";
        const [h = "0", m = "0", s = "0"] = timeStr.split(":");

        const checkIn = new Date(`${visit.checkInDate}T00:00:00`);
        if (isNaN(checkIn.getTime())) {
          return null;
        }

        checkIn.setHours(+h, +m, +s);

        let checkOut: Date | null = null;

        if (visit.checkOutTime) {
          const [oh = "0", om = "0", os = "0"] = visit.checkOutTime.split(":");

          const out = new Date(`${visit.checkInDate}T00:00:00`);
          if (!Number.isNaN(out.getTime())) {
            out.setHours(+oh, +om, +os);
            checkOut = out;
          }
        }

        return {
          id: index,
          date: checkIn,
          checkIn,
          checkOut,
          todaySchedule: visit.todaySchedule ?? null,
          farDistance: visit.farDistance ?? null,
        };
      })
      .filter(Boolean);
  }, [allVisits]);


  const filteredVisits = useMemo(() => {
    if (!selectedRange.startDate || !selectedRange.endDate) {
      return normalizedVisits;
    }

    const start = new Date(selectedRange.startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(selectedRange.endDate);
    end.setHours(23, 59, 59, 999);

    return normalizedVisits.filter((v) => {
      const time = v.date.getTime();
      return time >= start.getTime() && time <= end.getTime();
    });
  }, [normalizedVisits, selectedRange]);

  const groupedVisits = useMemo(() => {
    return filteredVisits.reduce((acc: any, visit: any) => {
      const key = visit.date.toLocaleString("default", {
        month: "long",
        year: "numeric",
      });

      if (!acc[key]) acc[key] = [];
      acc[key].push(visit);
      return acc;
    }, {});
  }, [filteredVisits]);




  const onNavigateMap = async () => {
    if (!customer?.latitude || !customer?.longitude) {
      showError({
        title: "Location Not Available",
        message: "This customer does not have location coordinates saved.",
        position: "top",
      });
      return;
    }

    try {
      await navigateToGoogleMaps({
        destination: {
          latitude: customer.latitude,
          longitude: customer.longitude,
        },
        origin: location ?? undefined,
      });
    } catch (error) {
      console.log('error :>> ', error);
      showError({
        title: "Error",
        message: "Unable to open Google Maps.",
        position: "top",
      });
    }
  };


  const navigateToTakeOrder = () => {
    if (!customer?.customerCode) return;
    if (customer?.subType == 'Prospect') {
      showError({
        title: "Take Order Unavailable",
        message: "Taking orders is not available for prospect customers.",
        position: "top",
      });
      return;
    }

    router.push({
      pathname: "/pdse/(stack)/take-order/take-order-screen",
      params: {
        customerId: customer.customerCode,
        customerName: customer.name,
      },
    });
  };

  const onMarkAttendance = async () => {
    markAttendance({
      onSuccess: (message) => {
        setShowAttendanceSheet(false);
        performVisitAction();
      },
      onError: (message) => {
        showError({
          title: "Attendance Status",
          message,
          position: "top",
        });
      },
    });
  }

  // Loading / Not Found
  if (isLoadingCustomer) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text>Loading customer details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!customer) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text>Customer not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const MenuItem = ({ title, icon, onPress }) => {
    return (
      <TouchableOpacity
        style={{
          padding: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
        onPress={onPress}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name={icon} size={20} color={appTheme.COLORS.color545454} />
          <Text
            style={{
              marginLeft: 8,
              fontSize: 16,
              fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
            }}
          >
            {title}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={16}
          color={appTheme.COLORS.color000000}
        />
      </TouchableOpacity>
    );
  };

  const pickImageFromCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission required", "Camera permission is required.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: 'images',           // ← Simplest and cleanest
        quality: 0.7,
        allowsEditing: true,
      });
      if (!result.canceled && result.assets?.length) {
        const capturedUri = result.assets[0].uri;

        // Call the hook (this keeps your screen clean)
        const success = await uploadCapturedImage(capturedUri, customer?.customerCode);

        if (success) {
          setImageUri(capturedUri);   // update UI preview
        }
      }
    } catch (error) {
      console.log("Camera error:", error);
      showError({ message: "Failed to capture image" });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <ExpoImage
          source={
            imageUri
              ? { uri: imageUri }
              : customer?.retailerImagePath
                ? { uri: customer.retailerImagePath.startsWith('file://') || customer.retailerImagePath.startsWith('http') ? customer.retailerImagePath : `https://uat-apim.heromotocorp.com/sampark/${customer.retailerImagePath}` }
                : require("../../assets/images/retailer2.png")
          }
          style={styles.headerImage}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <View style={styles.headerOverlay} />

        <View style={styles.checkInPill}>
          <View style={styles.checkInTime}>
            {isCheckedIn ? (
              <MaterialCommunityIcons name="clock-time-four" size={25} color={appTheme.COLORS.color09AE35} />
            ) : (
              <Ionicons name="location-sharp" size={25} color={appTheme.COLORS.color000000} />
            )}
            <Text style={styles.checkInTimeStyle}>
              {isCheckedIn
                ? `${checkinTiming ?? ""}${sessionDuration ? `, ${sessionDuration}` : ""}`
                : "Don’t forget to check-in!"}
            </Text>
          </View>

          <CheckInOutToggle
            value={isCheckedIn}
            onPress={handleTogglePress}
            activeText="Check-Out"
            inactiveText="Check-In"
          />
        </View>

        <View style={styles.headerBtn}>
          <TouchableOpacity onPress={() => router.back()} style={styles.shareIcon}>
            <MaterialIcons name="keyboard-backspace" size={22} color={appTheme.COLORS.colorFFFFFF} />
          </TouchableOpacity>

          <View>
            <TouchableOpacity
              style={[styles.shareIcon, { marginRight: 15 }]}
              onPress={() => pickImageFromCamera()}
            >
              <Feather name="camera" size={18} color={appTheme.COLORS.colorFFFFFF} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.headerContent}>
          <Text style={styles.name}>{formatName(customer.name)}</Text>
          <Text style={styles.subText}>ID : {customer?.subType?.toLowerCase() === 'prospect' ? 'Prospect' : customer.customerCode}</Text>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.circleBtn}
              onPress={() => (customer?.contact || customer?.contact?.mobile) ? dialCall(customer?.contact?.mobile || customer?.contact) : null}
            >
              <Image source={require("../../assets/images/phone.png")} style={styles.smallIcon} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.circleBtn} onPress={onNavigateMap}>
              <Image source={require("../../assets/images/map.png")} style={styles.smallIcon} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {TABS.map((tab) => {
            const isActive = tab === activeTab;
            return (
              <TouchableOpacity
                key={tab}
                style={styles.tabItem}
                onPress={() => {
                  setActiveTab(tab);
                  setSelectedRange({});
                  setDateOption("");
                }}
              >
                <Text style={[styles.tabText, isActive && styles.activeTabText]}>{tab}</Text>
                {isActive && <View style={styles.activeIndicator} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {/* Tabs */}


        {/* Tab Content */}
        {activeTab === "Overview" && (
          <OverviewTab
            notes={allNotes}
            visits={allVisits}
            activities={allActivities}
            recentOrder={recentOrder}
            isAttendanceMarked={isAttendanceMarked}
            onNextTabChange={setActiveTab}
            customerCode={customerCode}
          />
        )}
        {activeTab === "Schemes" && (
          <SchemesTab customerId={customer.customerCode} />
        )}
        {activeTab === "KPI" && (
          <KpiTab customerCode={customer.customerCode} />
        )}
        {activeTab === "Orders" && (
          <OrdersTab
            orders={filteredOrders}
            onDateRangeChange={handleOrderDateRangeChange}
            onStatusChange={handleOrderStatusChange}
          />
        )}
        {activeTab === "Visits" && (
          <VisitsTab
            dateOption={dateOption}
            onOpenDateRange={() => setShowDateRangeSheet(true)}
            groupedVisits={groupedVisits}
          />
        )}
        {activeTab === "Activities" && (
          <ActivitiesTab customerCode={customer.customerCode} customerName={customer.name} />
        )}
        {activeTab === "Notes" && (
          <NotesTab
            dateOption={dateOption}
            onOpenDateRange={() => setShowDateRangeSheet(true)}
            groupedNotes={groupedNotes}
            onAddNotePress={() =>
              router.push({
                pathname: "/pdse/(stack)/customer-profile/add-note-screen",
                params: { customerId: customer.customerCode },
              })
            }
          />
        )}
        {activeTab === "Profile" && <ProfileTab data={customer} onNavigateMap={() => onNavigateMap()} />}
      </ScrollView>

      {/* Bottom Action Bar */}
      <SafeAreaView style={styles.bottomBarContainer}>
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[
              styles.bottomBtn,
              (!cantakeOrder || customer?.subType?.toLowerCase() === 'prospect') && styles.disabledBtn
            ]}
            onPress={navigateToTakeOrder}
            disabled={!cantakeOrder || customer?.subType?.toLowerCase() === 'prospect'}
          >
            <Ionicons name="cube-outline" size={20} color={appTheme.COLORS.colorFFFFFF} />
            <Text style={styles.bottomText}>{Strings.TAKE_ORDER}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.bottomBtn} onPress={() =>
            router.push({
              pathname: "/pdse/(stack)/customer-profile/add-note-screen",
              params: { customerId: customer.customerCode },
            })}>
            <MaterialIcons name="event-note" size={20} color={appTheme.COLORS.colorFFFFFF} />
            <Text style={styles.bottomText}>{Strings.TAKE_NOTE}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.bottomBtn} onPress={() => setMenuVisible(true)}>
            <MaterialIcons name="more-vert" size={20} color={appTheme.COLORS.colorFFFFFF} />
            <Text style={styles.bottomText}>{Strings.MORE}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Bottom Sheets */}

      {checkInStatus !== "idle" && checkInStatus !== "success" && (
        <FetchLocationBottomSheet
          visible={visible}
          type={checkInStatus}
          onCancel={cancelCheckIn}
          onClose={() => {
            if (checkInStatus === "outlet_location_missing") {
              // ✅ Directly allow check-in
              forceCheckIn();
              return;
            }

            cancelCheckIn();
          }}
          onForceCheckIn={forceCheckIn}
        />
      )}

      {showOrderStatusSheet && (
        <OrderStatusBottomSheet
          visible={showOrderStatusSheet}
          onClose={() => setShowOrderStatusSheet(false)}
          onApply={(values) => {
            setAppliedFilters((prev) => ({
              ...prev,
              orderStatus: values,
            }));
            setShowOrderStatusSheet(false);
          }}
        />
      )}

      {showAttendanceSheet && (
        <BottomAttendanceSheet
          isVisible={showAttendanceSheet}
          toggleValue={false}
          onToggle={() => {
            onMarkAttendance();
          }}
          onClose={() => setShowAttendanceSheet(false)}
        />
      )}

      {showActivityTypeSheet && (
        <ActivityTypeBottomSheet
          visible={showActivityTypeSheet}
          onClose={() => setShowActivityTypeSheet(false)}
          onApply={(option) => { setShowActivityTypeSheet(false) }}
        />
      )}

      {showActivityStatusSheet && (
        <ActivityStatusBottomSheet
          visible={showActivityStatusSheet}
          onClose={() => setShowActivityStatusSheet(false)}
          onApply={(option) => { setShowActivityStatusSheet(false) }}
        />
      )}

      {showDateRangeSheet && (
        <DateRangeBottomSheet
          visible={showDateRangeSheet}
          onClose={() => setShowDateRangeSheet(false)}
          onApply={(option) => {
            setShowDateRangeSheet(false);
            setDateOption(option);
            if (option === "Custom") {
              setShowCustomDateSheet(true);
              return;
            }

            const end = new Date();
            end.setHours(23, 59, 59, 999);

            const start = new Date(end);

            if (option === "This Week") {
              const day = end.getDay();
              const diff = day === 0 ? 6 : day - 1;
              start.setDate(end.getDate() - diff);
            }

            if (option === "Last Week") {
              const day = end.getDay();
              const lastSunday = new Date(end);
              lastSunday.setDate(end.getDate() - day);
              lastSunday.setHours(23, 59, 59, 999);

              const lastMonday = new Date(lastSunday);
              lastMonday.setDate(lastSunday.getDate() - 6);
              lastMonday.setHours(0, 0, 0, 0);

              start.setTime(lastMonday.getTime());
              end.setTime(lastSunday.getTime());
            }

            if (option === "Last 30 days") start.setDate(end.getDate() - 30);
            if (option === "Last 60 days") start.setDate(end.getDate() - 60);

            start.setHours(0, 0, 0, 0);

            setSelectedRange({
              startDate: start.toISOString(),
              endDate: end.toISOString(),
            });
          }}
        />
      )}

      {showCustomDateSheet && (
        <CustomDateBottomSheet
          visible={showCustomDateSheet}
          onClose={() => setShowCustomDateSheet(false)}
          onDone={(range) => {
            setShowCustomDateSheet(false);
            setSelectedRange(range);
          }}
        />
      )}

      <EmptyModalComponent visible={menuVisible} onClose={() => setMenuVisible(false)}>
        <View style={{ paddingHorizontal: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: appTheme.COLORS.colorEEEEEE }}>
            <Text style={{ fontSize: 20, fontFamily: appTheme.FONT_FAMILY.ArchivoBold }}>More</Text>
            <View style={{ backgroundColor: appTheme.COLORS.colorEEEEEE, borderRadius: 20, padding: 4 }}>
              <Ionicons name="close" size={12} color={appTheme.COLORS.color000000} onPress={() => setMenuVisible(false)} />
            </View>
          </View>
          <MenuItem
            title="Demo"
            icon="play-circle-outline"
            onPress={() => {
              setMenuVisible(false);
              router.push({
                pathname: "/pdse/(stack)/learnAndDemo/learn-demo-screen",
                params: { customerCode: customer.customerCode },
              });
            }}
          />

          <MenuItem
            title="Add Activity"
            icon="add-circle-outline"
            onPress={() => {
              setMenuVisible(false);
              router.push({
                pathname: "/pdse/(stack)/customer-profile/more-activities-screen",
                params: {
                  customerCode: customer.customerCode,
                  customerName: customer.name
                },
              });
            }}
          />
        </View>
      </EmptyModalComponent>
    </SafeAreaView>
  );
};

export default CustomerProfileScreen;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: appTheme.COLORS.colorF4F8FC },
  header: { height: 250, overflow: "hidden" },
  headerImage: { width: "100%", height: "100%", position: "absolute" },
  headerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.55)" },

  checkInPill: {
    marginTop: 0,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: appTheme.COLORS.colorE7FFEE,
  },

  checkInTime: { flexDirection: "row", alignItems: "center" },
  checkInTimeStyle: { marginLeft: 6, fontWeight: "600" },

  headerBtn: {
    position: "absolute",
    top: 65,
    width: "100%",
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  shareIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: appTheme.COLORS.color00030,
    alignItems: "center",
    justifyContent: "center",
  },

  headerContent: { position: "absolute", bottom: 20, left: 16 },
  name: { color: "#fff", fontSize: 20, fontWeight: "700" },
  subText: { color: "#DADADA", marginTop: 4 },

  actionRow: { flexDirection: "row", marginTop: 10 },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  smallIcon: { width: 20, height: 20 },

  tabItem: { marginHorizontal: 16, marginTop: 20 },
  tabText: { fontSize: 16, color: appTheme.COLORS.color545454 },
  activeTabText: { color: appTheme.COLORS.color1E1E1E, fontWeight: "600" },
  activeIndicator: { height: 4, backgroundColor: appTheme.COLORS.color1E1E1E, marginTop: 4 },

  achivement: {
    fontSize: 14,
    lineHeight: 17,
    color: appTheme.COLORS.color545454,
    fontWeight: "100",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  bottomBarContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },

  bottomBar: {
    flexDirection: "row",
    backgroundColor: appTheme.COLORS.color1E1E1E,
    paddingVertical: 12,
    borderRadius: 20,
  },
  bottomBtn: {
    alignItems: "center",
    flex: 1,          // 👈 Add this
  },
  bottomText: {
    fontSize: 14,
    color: appTheme.COLORS.colorFFFFFF,
    marginTop: 4,
    fontWeight: "700",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  disabledBtn: {
    opacity: 0.5,
  },
  disabledText: {
    color: "#A0A0A0",
  },
});