import CustomersMapViewComponent from "@/components/mobile/CustomersMapViewComponent";
import { CATEGORY_MAP, COMMON_FILTER_CONFIG, Strings } from "@/constants/Constant";
import {
  getPdseCode,
  getPdseCodeSync,
  getRole,
  getUserAttendance,
  getUserCode,
  getVisitStatus,
  LAST_SYNC_CUSTOMERS,
  saveMaxDistanceMeters
} from "@/services/authStorage";
import { useLazyGetProductListQuery } from "@/services/getPartsFile.api";
import { importPartsCatalog } from "@/services/partsCatalogImport.service";
import { getLastSyncDate, getTodayDateString, setLastSyncDate } from "@/services/partsSyncState";
import {
  useGetTodayVisitsQuery,
  useLazyGetTodayVisitsQuery,
} from "@/services/schedule.api";
import { useAttendance } from "@/utilities/hooks/useAttendance";
import { showError, showSuccess } from "@/utils/toast";
import * as Location from "expo-location";
import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DisplayCustomer, VisitCustomer } from "@/app/GlobalTypes";
import CustomerDetailsBottomSheet from "@/components/mobile/BottomSheetComponent/CustomerDetailsBottomSheet";
import FilterBottomSheet from "@/components/mobile/BottomSheetComponent/FilterBottomSheet";
import CustomerCard from "@/components/mobile/CustomerCard";
import DateSwitcher from "@/components/mobile/DateSwitcher";
import FloatingActionButton from "@/components/mobile/FloatingActionButton";
import HomeHeader from "@/components/mobile/HomeHeader";
import SectionHeader from "@/components/mobile/SectionHeader";
import appTheme from "@/constants/theme";
import { appEvents } from "@/db/cartEvents";
import {
  getCustomerByCode,
  hasAnyCustomers,
  updateCustomerNoteHistory,
  upsertCustomers
} from "@/db/customersRepo";
import { useAppDispatch, useAppSelector } from "@/hooks";
import { setUnreadCount } from "@/redux/slices/notificationSlice";
import { devLog } from "@/services/EncryptionHelper";
import { navigateToGoogleMaps } from "@/utils/mapNavigation";
import BottomAttendanceSheet from "./components/BottomAttendenceSheet";
import CreateScheduleActionSheet from "./components/CreateScheduleActionSheet";
import CreateScheduleForBottomSheet from "./components/CreateScheduleForBottomSheet";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */



type TabKey = "NotVisited" | "Visited" | "Unverified";
type FilterValues = Record<string, string | string[] | null>;

type FilterType = "radio" | "checkbox" | "dropdown";

export type FilterSection = {
  title: string;
  type: FilterType;
  options: string[];
  dropdownOptions?: string[];
  dropdownOptionsType?: FilterType;
};

export type Chip = {
  section: string;
  value: string;
};

interface TeamMember {
  teamCode: string;
  teamName: string;
  teamRole: string;
}

export const dialCall = async (number: number | string) => {
  const phone = String(number).replaceAll(/\s+/g, "");
  const url = `tel:${phone}`;
  try {
    await Linking.openURL(url);
  } catch (err) {
    if (Platform.OS === "ios") {
      console.log("Dial not supported in iOS Simulator");
    } else {
      console.log("Dial failed:", err);
    }
  }
};


export const formatName = (name?: string) => {
  if (!name) return "";

  return name
    .toLowerCase()
    .trim()
    .split(/\s+/) // handles multiple spaces
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

/* -------------------------------------------------------------------------- */
/*                               COMPONENT                                    */
/* -------------------------------------------------------------------------- */

interface ScheduledVisitsScreenProps {
  /**
   * When provided the screen runs in embedded mode (inside TeamMemberDetailScreen):
   * - Uses this as the pdseCode for the visits API (scoped to that member)
   * - Skips the customer DB sync & parts sync (already done for the logged-in user)
   * - Hides HomeHeader, FAB, attendance sheet and create-schedule actions
   * - Wraps in View instead of SafeAreaView
   */
  targetUserCode?: string;
}

const ScheduledVisitsScreen = ({ targetUserCode }: ScheduledVisitsScreenProps = {}) => {
  /** true when used as a tab inside TeamMemberDetailScreen */
  const isEmbedded = Boolean(targetUserCode);

  const [showAttendenceSheet, setShowAttendenceSheet] = useState(false);
  const [dutyOn, setDutyOn] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("NotVisited");
  const [appliedFilters, setAppliedFilters] = useState<FilterValues>({});
  const [showDetailsSheet, setShowDetailsSheet] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<DisplayCustomer | null>(null);
  const [customersReady, setCustomersReady] = useState(false);
  const [rebuildKey, setRebuildKey] = useState(0);
  const [showCreateScheduleForSheet, setShowCreateScheduleForSheet] = useState(false);
  const [showCreateScheduleActionSheet, setShowCreateScheduleActionSheet] = useState(false);
  const [selectedUser, setSelectedUser] = useState<TeamMember | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const dispatch = useAppDispatch();
  const { markAttendance } = useAttendance();

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  const [currentLocation, setCurrentLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isLocationLoading, setIsLocationLoading] = useState(true);

  const user = useAppSelector((state) => state?.auth?.user);
  const role = user?.role;

  const FILTER_CONFIG: FilterSection[] = COMMON_FILTER_CONFIG;

  const handleApply = (values: FilterValues) => {
    const cleanFilters: FilterValues = {};

    Object.entries(values).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        if (Array.isArray(value)) {
          if (value.length > 0) {
            cleanFilters[key] = [...value];        // clean copy
          }
        } else {
          cleanFilters[key] = value;
        }
      }
    });

    setAppliedFilters(cleanFilters);
    setShowFilter(false);
  };

  const getChips = (): Chip[] => {
    const chips: Chip[] = [];
    Object.entries(appliedFilters).forEach(([key, value]) => {
      if (!value) return;

      if (Array.isArray(value)) {
        value.forEach((v) => chips.push({ section: key, value: v }));
      } else {
        chips.push({ section: key, value: String(value) });
      }
    });
    return chips;
  };

  const removeChip = (chip: Chip) => {
    setAppliedFilters((prev) => {
      const updated = { ...prev };

      if (Array.isArray(prev[chip.section])) {
        const newArray = (prev[chip.section] as string[]).filter(
          (v) => v !== chip.value
        );
        updated[chip.section] = newArray.length > 0 ? newArray : null;
      } else {
        updated[chip.section] = null;
      }

      return updated;
    });
  };

  const [getProductList] = useLazyGetProductListQuery();

  useEffect(() => {
    // Parts catalog sync is only relevant for the logged-in user's own session
    if (isEmbedded) return;

    (async () => {
      try {
        const today = getTodayDateString();
        const lastSyncDate = await getLastSyncDate();

        const shouldSync = !lastSyncDate || lastSyncDate < today;

        if (!shouldSync) {
          console.log(`Parts data up-to-date for ${today}`);
          return;
        }

        console.log(`Syncing parts master → ${today}`);

        const productListResponse = await getProductList().unwrap();

        let fileUrl: string | null = null;
        if (typeof productListResponse === "string") {
          const regex = /productMasterFileUrl=(https?:\/\/[^,)]+)/;
          const match = regex.exec(productListResponse);
          fileUrl = match ? match[1] : null;
        } else if (productListResponse?.data?.productMasterFileUrl) {
          fileUrl = productListResponse.data.productMasterFileUrl;
        }

        if (!fileUrl) {
          console.warn("No product master file URL found");
          return;
        }

        await importPartsCatalog(fileUrl);
        await setLastSyncDate(today);
        console.log("Parts master synced successfully");
      } catch (err) {
        console.error("Parts sync failed:", err);
      }
    })();
  }, []);

  // Full customers sync (once per day, date=null)
  const [getAllCustomers] = useLazyGetTodayVisitsQuery();

  useEffect(() => {
    // Skip DB sync when embedded — the logged-in user's local DB is already up-to-date
    // and we only need the remote API data for the selected team member
    if (isEmbedded) {
      setCustomersReady(true);
      return;
    }

    const prepareCustomers = async () => {
      try {
        const today = getTodayDateString();
        const lastSyncCustomers = await SecureStore.getItemAsync(LAST_SYNC_CUSTOMERS);

        const customersExist = hasAnyCustomers();

        // ✅ If customers exist and already synced today → allow schedule API immediately
        // No need to re-sync, DB is fresh for today
        if (customersExist && lastSyncCustomers === today) {
          setCustomersReady(true);
          return;
        }

        // 🔥 Sync required (first login OR 24hr refresh)
        // Wait for sync to complete before allowing visits query
        // This prevents 'Unknown' names from appearing on schedule screen
        const role = await getRole();
        const userCode = await getUserCode();

        const pdseCode = await getPdseCode();

        const response = await getAllCustomers({
          ...(role !== "PDSM" && { pdseCode: pdseCode ?? "" }),
          ...(role !== "PDSE" && { userCode: userCode }),
          date: null, // Full customer sync
          visitStatus: "ALL",
          customerType: "ALL",
          sortBy: null,
          // source: role === "PDSM" ? "PDSM" : "PDSE",
          source: role,
        }).unwrap();
        if (response?.success) {
          const customers = Array.isArray(response.customers) ? response.customers : [];
          const prospectCustomers = Array.isArray(response.prospectCustomers)
            ? response.prospectCustomers.map((p: any) => ({
              ...p,
              customerCode: p.customerCode,
              subType: "Prospect",
              address: {
                city: p.customerAddress?.city,
                state: p.customerAddress?.state,
                pincode: p.customerAddress?.pincode,
                addressLine1: p.customerAddress?.district || null,
              },
              pdseCode: p.pdseCode,
              active: p.isAvailable ? 1 : 0,
            }))
            : [];

          const allToUpsert = [...customers, ...prospectCustomers];
          upsertCustomers(allToUpsert);
          await SecureStore.setItemAsync(LAST_SYNC_CUSTOMERS, today);
          console.log(`[Schedule] Synced ${allToUpsert.length} customers successfully`);
        } else {
          console.warn("[Schedule] API response not successful", response);
        }

        setCustomersReady(true);

      } catch (error) {
        console.error("Customer sync failed:", error);
        setCustomersReady(true); // allow schedule API even if sync fails
      }
    };

    prepareCustomers();
  }, []);

  // Location permission & current position
  useEffect(() => {
    (async () => {
      setIsLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Location permission denied");
        setIsLocationLoading(false);
        return;
      }

      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setCurrentLocation({
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        });
      } catch (error) {
        console.error("Error getting location:", error);
      } finally {
        setIsLocationLoading(false);
      }
    })();
  }, []);



  const sortMap: Record<string, string> = {
    "Distance : Nearest first": "DISTANCE_NEAREST",
    "Distance : Furthest first": "DISTANCE_FARTHEST",
    "Last visit : Oldest first": "LAST_VISIT_OLDEST",
    "Last visit : Recent first": "LAST_VISIT_RECENT",
  };

  const getRequestPayload = useCallback(() => {
    // In embedded mode use the selected member's code directly;
    // in standalone mode fall back to the logged-in user's pdseCode from secure storage
    const pdseCode = isEmbedded ? targetUserCode : (getPdseCodeSync() ?? null);
    const sortByValue = sortMap[appliedFilters["Sort by"] as string] ?? null;

    return {
      pdseCode,
      date: selectedDate,
      visitStatus: "ALL",
      customerType: "ALL",
      sortBy: sortByValue,
      ...(sortByValue?.includes("DISTANCE") && currentLocation
        ? { latitude: currentLocation.lat.toString(), longitude: currentLocation.lng.toString() }
        : {}),
    };
  }, [selectedDate, appliedFilters["Sort by"], currentLocation, targetUserCode]);

  const { data, isLoading: isVisitsLoading, refetch, isFetching, error } =
    useGetTodayVisitsQuery(getRequestPayload() as any, {
      skip: !customersReady,   // 🔥 VERY IMPORTANT
      refetchOnMountOrArgChange: true,
    });

  const getVisitTypeCount = (type: string) => {
    if (!data?.customers) return 0;
    return data.customers.filter((c) => {
      const vt = (c.visitType ?? "").trim().toUpperCase();
      if (type === "NotVisited") return vt === "NOT_VISITED";
      if (type === "Visited") return vt === "VISITED";
      if (type === "Unverified") return vt !== "NOT_VISITED" && vt !== "VISITED";
      return 0;
    }).length;
  };

  useEffect(() => {
    if (!data?.customers) return;
    data.customers.forEach(apiCustomer => {
      if (
        Array.isArray(apiCustomer.noteHistory) &&
        apiCustomer.noteHistory.length > 0
      ) {
        updateCustomerNoteHistory(
          apiCustomer.customerCode,
          apiCustomer.noteHistory
        );
      }
    });
  }, [data?.customers]);


  useEffect(() => {
    if (!data || !("notification" in data)) return;
    dispatch(setUnreadCount(Number(data.notification)));
  }, [data]);


  const tabs = useMemo(
    () => [
      {
        key: "NotVisited" as TabKey,
        label: "Not Visited",
        count: getVisitTypeCount("NotVisited").toString().padStart(2, "0"),
        bg: appTheme.COLORS.colorFFE2E2,
        text: appTheme.COLORS.colorF03726,
      },
      {
        key: "Visited" as TabKey,
        label: "Visited",
        count: getVisitTypeCount("Visited").toString().padStart(2, "0"),
        bg: appTheme.COLORS.colorE7FFEE,
        text: appTheme.COLORS.color09AE35,
      },
      {
        key: "Unverified" as TabKey,
        label: "Unverified",
        count: getVisitTypeCount("Unverified").toString().padStart(2, "0"),
        bg: appTheme.COLORS.colorFFFBE0,
        text: appTheme.COLORS.colorD9C01B,
      },
    ],
    [data?.customers]
  );

  useEffect(() => {
    if (!customersReady) return;  // 👈 prevent early refetch
    refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedFilters, customersReady]);

  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
  };

  // Show loader until customers are synced + visits are fetched + location is ready
  const isDataLoading = !customersReady || isVisitsLoading || isFetching || isLocationLoading;

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): string => {
    if (!currentLocation) return "";
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance.toFixed(1) + " km";
  };

  // Synchronously derive allCustomers from API data + local DB in one shot.
  // Using useMemo means no extra render cycle, no race conditions.
  // rebuildKey forces recompute when customers-changed fires.
  const allCustomers = useMemo(() => {
    if (!data?.customers) return [];

    return data.customers.map((apiCustomer: VisitCustomer) => {
      const local = getCustomerByCode(apiCustomer.customerCode);
      const isProspect = local?.subType?.toLowerCase() === "prospect";

      return {
        id: apiCustomer.customerCode,
        name: local?.name || apiCustomer.customerCode,
        customerCode: apiCustomer.customerCode,
        pdseCode: local?.pdseCode || apiCustomer.pdseCode || undefined,
        category: local?.subType || "",
        distance:
          local?.latitude && local?.longitude && currentLocation
            ? calculateDistance(
              currentLocation.lat,
              currentLocation.lng,
              local.latitude,
              local.longitude
            )
            : "",
        lastVisited: apiCustomer.lastVisit,
        // local?.lastVisit ?? apiCustomer.visits?.[0]?.checkInDate ?? "",
        retailerImagePath: local?.retailerImagePath,
        contact: local?.contact ?? "",
        latitude: local?.latitude ?? undefined,
        longitude: local?.longitude ?? undefined,
        visitType: apiCustomer.visitType ?? "UNVERIFIED",
        actualVisit: apiCustomer.actualVisit || 0,
        plannedVisit: apiCustomer.scheduledVisit ?? null,
        noteHistory: local?.noteHistory
          ? JSON.parse(local.noteHistory)
          : apiCustomer.noteHistory ?? [],
        activities: local?.activities
          ? JSON.parse(local.activities)
          : apiCustomer.activities ?? [],
        outletStatus: isProspect ? "Under approval" : (local?.outletStatus || "Active"),
        customerCategory: local?.customerCategory || "Unknown",
      };
    });
    // rebuildKey is intentionally in deps: customers-changed fires setRebuildKey
    // so useMemo re-reads fresh DB data without any async intermediate state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.customers, currentLocation, rebuildKey]);

  // Register a single customers-changed listener on mount.
  // When DB is updated (upsertCustomers), increment rebuildKey to force a fresh
  // useMemo computation that reads the newly saved names from local DB.
  useEffect(() => {
    const handler = () => {
      console.log('[Schedule] customers-changed → forcing rebuild');
      setRebuildKey(k => k + 1);
    };
    appEvents.on('customers-changed', handler);
    return () => appEvents.off('customers-changed', handler);
  }, []);

  const filteredCustomers = useMemo(() => {
    let result = [...allCustomers];
    // 1. Tab Filter
    result = result.filter((c) => {
      const vt = (c.visitType ?? "").trim().toUpperCase();
      if (activeTab === "NotVisited") return vt === "NOT_VISITED";
      if (activeTab === "Visited") return vt === "VISITED";
      if (activeTab === "Unverified") return vt !== "NOT_VISITED" && vt !== "VISITED";
      return true;
    });

    // 2. Status Filter
    const selectedStatuses = appliedFilters["Status"] as string[] | undefined;
    if (selectedStatuses?.length) {
      result = result.filter((c) => {
        const status = c.outletStatus || "";
        return (
          (selectedStatuses.includes("Active") && status === "Active") ||
          (selectedStatuses.includes("Inactive") && status === "Inactive") ||
          (selectedStatuses.includes("Under approval") && status === "Under approval")
        );
      });
    }

    // 3. Category Filter
    const selectedCategories = appliedFilters["Category"] as string[] | undefined;
    if (selectedCategories?.length) {
      if (selectedCategories?.length) {
        const mappedCategories = selectedCategories
          .map((cat) => CATEGORY_MAP[cat])
          .filter(Boolean); // remove undefined
        result = result.filter((c) => {
          const cat = (c.customerCategory || "").toUpperCase();
          return mappedCategories.some(m => m.toUpperCase() === cat || `CATEGORY ${m}`.toUpperCase() === cat) ||
                 selectedCategories.some(s => s.toUpperCase() === cat);
        });
      }
    }

    // 4. Sorting (Distance)
    const sortBy = appliedFilters["Sort by"] as string | undefined;
    if (sortBy && currentLocation) {
      if (sortBy.includes("Distance")) {
        result = result
          .map((c) => ({
            ...c,
            distance: c.latitude && c.longitude
              ? calculateDistance(currentLocation.lat, currentLocation.lng, c.latitude, c.longitude)
              : "",
          }))
          .sort((a, b) => {
            const distA = Number.parseFloat(a.distance || "0");
            const distB = Number.parseFloat(b.distance || "0");
            if (Number.isNaN(distA)) return 1;
            if (Number.isNaN(distB)) return -1;
            return sortBy.includes("Nearest") ? distA - distB : distB - distA;
          });
      }
    }
    return result;
  }, [allCustomers, activeTab, appliedFilters, currentLocation]);

  const onMarkAttendance = () => {
    markAttendance({
      onSuccess: (message) => {
        setDutyOn(true);
        showSuccess({
          title: 'Attendance Status',
          message,
          position: 'top',
        });
      },
      onError: (message) => {
        showError({
          title: "Attendance Status",
          message,
          position: "top",
        });
      },
    });
  };

  useFocusEffect(
    useCallback(() => {
      const checkAttendance = async () => {
        try {
          const storedValue = await getUserAttendance();
          if (!storedValue) return;
          const attendance = JSON.parse(storedValue);
          setDutyOn(attendance);
          setShowAttendenceSheet(!attendance);
          if (data?.alignedDistance != null) {
            await saveMaxDistanceMeters(data?.alignedDistance);
          }
          // show sheet if duty is OFF
        } catch (error) {
          console.error("Attendance error:", error);
        }
      };
      checkAttendance();
      return () => {
      };
    }, [])
  );


  const navigateToCustomer = () => {
    setShowDetailsSheet(false);
    if (selectedCustomer?.customerCode) {
      router.push({
        pathname: "/pdse/(stack)/customer-profile/customer-profile-screen",
        params: { customerCode: selectedCustomer.customerCode },
      });
    }
  };

  const customerCheckInOut = async () => {
    if (!dutyOn) {
      setShowDetailsSheet(false);
      setShowAttendenceSheet(true);
      return;
    }
    if (!selectedCustomer?.customerCode) return;

    const pdseCode = getPdseCodeSync()
    if (pdseCode == null) return;

    const today = new Date().toISOString().split("T")[0];
    const status = await getVisitStatus(pdseCode, today, selectedCustomer.customerCode);

    if (status === "CHECKED_IN") {
      showError({
        title: "Checkin Status",
        message: "Checkin Already Done for today",
        position: "top",
      });
    } else {
      navigateToCustomer();
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (customersReady) {
        refetch();
      }
    }, [customersReady])
  );


  const onNavigateMap = async (customer: any) => {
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
        origin: currentLocation,
      });
    } catch (error) {
      devLog('error :>> ', error);
      showError({
        title: "Error",
        message: "Unable to open Google Maps.",
        position: "top",
      });
    }
  };

  const renderContent = () => {
    let emptyMessage = "No visits awaiting verification";

    if (activeTab === "NotVisited") {
      emptyMessage = "All planned visits are completed or no visits scheduled";
    } else if (activeTab === "Visited") {
      emptyMessage = "No visits marked as completed yet";
    }
    return (
      <>
        {showMap ? (
          <CustomersMapViewComponent
            customers={filteredCustomers}
            currentLocation={currentLocation}
          />
        ) : (
          <FlatList
            data={filteredCustomers}
            extraData={filteredCustomers}
            keyExtractor={(item) => item.customerCode.toString()}
            showsVerticalScrollIndicator={false}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={true}
            renderItem={({ item }) => (
              <CustomerCard
                visitType={item.visitType}
                data={item}
                currentLocation={currentLocation}
                hideMappedTo={isEmbedded}
                onCardPress={!isEmbedded ? () => {
                  setSelectedCustomer(item);
                  setShowDetailsSheet(true);
                } : () => { }}
              />
            )}
            ListHeaderComponent={
              <>
                {!isDataLoading && error && (
                  <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Failed to load visits</Text>
                    <TouchableOpacity onPress={() => refetch()}>
                      <Text style={styles.retryText}>Retry</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {!isDataLoading && !error && getChips().length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipContainer}
                  >
                    {getChips().map((chip, index) => (
                      <View key={index + chip?.value} style={styles.chip}>
                        <Text style={styles.chipText}>{chip.value}</Text>
                        <TouchableOpacity onPress={() => removeChip(chip)}>
                          <Text style={styles.chipClose}>✕</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>
                )}
              </>
            }
            ListEmptyComponent={
              !isDataLoading && !error ? (
                <View style={styles.emptyContainer}>
                  {allCustomers.length === 0 && (
                    <Text style={styles.emptyText}>
                      No visits found for {selectedDate.split("-").reverse().join("-")}
                    </Text>
                  )}
                  <Text style={styles.emptySubText}>
                    {emptyMessage}
                  </Text>
                </View>
              ) : null
            }
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        )}
      </>
    )
  }

  // Render root: SafeAreaView for standalone screen, View when embedded as a tab
  const Root = isEmbedded ? View : SafeAreaView;

  return (
    <Root style={styles.container}>
      {!isEmbedded && <StatusBar translucent barStyle="dark-content" />}

      {/* HomeHeader only shown in standalone mode */}
      {!isEmbedded && (
        <HomeHeader
          onSearchPress={() => {
            router.push("/pdse/(stack)/customer-search/customer-search-screen");
          }}
          onProfilePress={() => isDataLoading ? null : router.push("/pdse/(stack)/user-profile/user-profile-screen")}
        />
      )}

      <View style={styles.dateSwithContainer}>
        <DateSwitcher value={selectedDate} onChange={handleDateChange} />
        {!showMap && <Text style={styles.title}>{Strings.SCHEDULE_VISITS}</Text>}
      </View>

      {!showMap && (
        <View style={styles.tabBarContainer}>
          <View style={styles.tabsContainer}>
            {tabs.map((item) => {
              const isActive = item.key === activeTab;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[
                    styles.tabItemContainer,
                    isActive && styles.activeTabItemContainer,
                  ]}
                  onPress={() => setActiveTab(item.key)}
                >
                  <Text
                    style={[
                      styles.tabStyle,
                      isActive && styles.activeTabStyle,
                    ]}
                  >
                    {item.label}
                  </Text>

                  <Text
                    style={[
                      styles.countStyle,
                      { backgroundColor: item.bg, color: item.text },
                    ]}
                  >
                    {item.count}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      <SectionHeader
        onPress={() => setShowFilter(true)}
        onMenuPress={() => setShowMap(false)}
        onMapPress={() => setShowMap(true)}
        showMap={showMap}
      />

      <View style={styles.listContainer}>
        {isDataLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E} />
            <Text style={styles.loadingText}>
              Loading Schedule...
            </Text>
          </View>
        ) :
          renderContent()}
      </View>
      {/* FAB and attendance sheet are only relevant in standalone mode */}
      {!isEmbedded && !showAttendenceSheet && !showMap && !isLocationLoading && (
        <FloatingActionButton
          label={role === 'PDSE' ? Strings.SCHEDULE_VISIT_CALL : ''}
          onPress={() => role === 'PDSE' ? router.push("/pdse/(stack)/schedule/schedule-customer-list-screen") : setShowCreateScheduleForSheet(true)}
        />
      )}

      {!isEmbedded && showAttendenceSheet && (
        <BottomAttendanceSheet
          isVisible={showAttendenceSheet}
          toggleValue={dutyOn}
          onToggle={() => onMarkAttendance()}
          onClose={() => setShowAttendenceSheet(false)}
        />
      )}

      {showDetailsSheet && selectedCustomer && (
        <CustomerDetailsBottomSheet
          visible={showDetailsSheet}
          onClose={() => {
            setShowDetailsSheet(false);
            setSelectedCustomer(null);
          }}
          onViewProfile={() => navigateToCustomer()}
          onMapPress={() => onNavigateMap(selectedCustomer)}
          onCheckin={() => {
            customerCheckInOut();
            setShowDetailsSheet(false);
          }}
          data={selectedCustomer} // ← now enriched from filteredCustomers
        />
      )}

      {!isEmbedded && showCreateScheduleForSheet &&
        <CreateScheduleForBottomSheet
          visible={showCreateScheduleForSheet}
          onClose={() => setShowCreateScheduleForSheet(false)}
          onApply={(user, teamList) => {
            setSelectedUser(user as TeamMember);
            setTeam(teamList || []);
            setShowCreateScheduleActionSheet(true);
            setShowCreateScheduleForSheet(false);
          }}
        />
      }

      {!isEmbedded && showCreateScheduleActionSheet &&
        <CreateScheduleActionSheet
          visible={showCreateScheduleActionSheet}
          onClose={() => setShowCreateScheduleActionSheet(false)}
          onEditSchedule={() => { }}
          // onEditSchedule={() => { setShowCreateScheduleActionSheet(false); router.push("/pdsm/(stack)/create-schedule/add-customer-screen") }}
          onCreateSchedule={() => {
            setShowCreateScheduleActionSheet(false); router.push({
              pathname: "/pdsm/(stack)/create-schedule/create-schedule-screen",
              params: {
                selectedUser: JSON.stringify(selectedUser),
                team: JSON.stringify(team),
              },
            });
          }}
          // onUploadSchedule={() => { setShowCreateScheduleActionSheet(false); }}
          onUploadSchedule={() => { }}
          onDraftSchedules={() => console.log("Draft")}
        // onGroupLibrary={() => console.log("Library")}
        />
      }

      {FILTER_CONFIG.length > 0 && (
        <FilterBottomSheet
          visible={showFilter}
          filterConfig={FILTER_CONFIG}
          appliedFilters={appliedFilters}
          onClose={() => setShowFilter(false)}
          onApply={handleApply}
        />
      )}
    </Root>
  );
};

export default ScheduledVisitsScreen;
export { ScheduledVisitsScreen };

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  dateSwithContainer: {
    width: "100%",
    paddingHorizontal: 20,
    marginTop: 24,
  },
  title: {
    fontSize: 20,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 15,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  tabBarContainer: {
    marginTop: 20,
    width: "100%",
  },

  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
  },

  tabItemContainer: {
    flex: 1, // ✅ Equal width tabs
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center", // ✅ Center content
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },

  activeTabItemContainer: {
    borderBottomColor: appTheme.COLORS.color1E1E1E,
  },

  tabStyle: {
    fontSize: 15,
    color: appTheme.COLORS.color545454,
    fontWeight: "500",
  },

  activeTabStyle: {
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "700",
  },

  countStyle: {
    fontSize: 12,
    fontWeight: "600",
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginLeft: 6,
    borderRadius: 20,
    overflow: "hidden",
  },
  chipContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.color8C8C8C,
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 8,
    marginRight: 10,
  },
  chipText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  chipClose: {
    fontSize: 14,
    color: "#555",
    marginLeft: 6,
  },
  listContainer: {
    marginTop: 10,
    flex: 1,
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: appTheme.COLORS.color545454,
  },
  errorContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#d32f2f",
    marginBottom: 12,
  },
  retryText: {
    fontSize: 16,
    color: "#1976d2",
    fontWeight: "600",
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 18,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "600",
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    textAlign: "center",
  },
});