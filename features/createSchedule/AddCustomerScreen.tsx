import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  ListRenderItem,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { CATEGORY_MAP, COMMON_FILTER_CONFIG, Strings } from "@/constants/Constant";
import * as Location from "expo-location";

import { getAllCustomers } from "@/db/customersRepo";
import { router, useFocusEffect, useLocalSearchParams, useSegments } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import FilterBottomSheet, {
  FilterSection,
} from "../../components/mobile/BottomSheetComponent/FilterBottomSheet";
import CustomerVisitCard from "../../components/mobile/CustomerVisitCard";
import ListHeader from "../../components/mobile/ListHeader";
import PrimaryButton from "../../components/mobile/PrimaryButton";
import appTheme from "../../constants/theme";
import CreateScheduleHeader from "./components/CreateScheduleHeader";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type Customer = {
  id: number | string;
  name: string;
  category: string;
  distance?: string;
  contact?: number;
  latitude?: number;
  longitude?: number;
  customerCode: string,
  retailerImagePath: string,
  visitType: "NOT_VISITED" | "VISITED" | "UNVERIFIED";
  outletStatus?: string;
  customerCategory?: string;
};

type FilterValues = Record<string, string | string[] | null>;

type Chip = {
  section: string;
  value: string;
};

/* -------------------------------------------------------------------------- */

const AddCustomerScreen = () => {
  const [searchText, setSearchText] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<
    Array<number | string>
  >([]);
  const [appliedFilters, setAppliedFilters] = useState<FilterValues>({});
  const [dbCustomers, setDbCustomers] = useState<any[]>([]);

  const [currentLocation, setCurrentLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const params = useLocalSearchParams<{
    updatedCustomers?: string;
    selectedUser?: string;
    selectedUserName?: string;
    role?: string;
    selectedDates?: string;
    month?: string;
    year?: string;
    allSchedules?: string;
  }>();

  const updatedCustomers = params.updatedCustomers;
  const selectedUser = params.selectedUser;
  const selectedUserName = params.selectedUserName;
  const role = params.role;
  const selectedDates = params.selectedDates;
  const month = params.month;
  const year = params.year;
  const allSchedules = params.allSchedules;

  const segments = useSegments();


  useFocusEffect(
    useCallback(() => {
      const data = getAllCustomers();
      console.log("FOCUS DB --->", data);

      setDbCustomers(data || []);
    }, [segments])   // ✅ IMPORTANT
  );

  useEffect(() => {
    if (!updatedCustomers) return;

    const parsed = JSON.parse(updatedCustomers);

    // ✅ FIX: use customerCode instead of id
    setSelectedCustomerIds(
      parsed.map((c: any) => String(c.customerCode || c.id))
    );
  }, [updatedCustomers]);


  /* ----------------------------- LOCATION -------------------------------- */

  useEffect(() => {
    (async () => {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") return;

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setCurrentLocation({
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      });
    })();
  }, []);



  /* -------------------------- DISTANCE UTILITY ---------------------------- */

  const calculateDistance = useCallback(
    (lat: number, lng: number) => {
      if (!currentLocation) return "";

      const R = 6371;
      const dLat = (lat - currentLocation.lat) * (Math.PI / 180);
      const dLon = (lng - currentLocation.lng) * (Math.PI / 180);

      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(currentLocation.lat * Math.PI / 180) *
        Math.cos(lat * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;

      return (
        R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      ).toFixed(1) + " km";
    },
    [currentLocation]
  );

  /* ----------------------- NORMALIZED CUSTOMERS --------------------------- */

const customers: Customer[] = useMemo(() => {
  const normalizedRole = String(role ?? "").trim().toUpperCase();

  let filteredCustomers: any[] = dbCustomers;

  if (normalizedRole === "PDSE") {
    filteredCustomers = dbCustomers.filter((c: any) => {
      if (!selectedUser) return true;

      return (
        String(c.pdseCode || "").trim().toLowerCase() ===
        String(selectedUser || "").trim().toLowerCase()
      );
    });
  }

  return filteredCustomers.map((c: any) => {
    const isProspect =
      String(c.subType || "").toLowerCase() === "prospect";

    let outletStatus: string;

    if (isProspect) {
      outletStatus = "Under approval";
    } else if (c?.outletDetails?.outletstatus === "Approved") {
      outletStatus = "Active";
    } else {
      outletStatus = "Inactive";
    }

    return {
      id: c.customerCode,
      name: c.name || "Unknown",
      customerCode: c.customerCode,
      category: c.subType || "Unknown",
      retailerImagePath: c.retailerImagePath,
      distance:
        currentLocation && c.latitude && c.longitude
          ? calculateDistance(c.latitude, c.longitude)
          : "",
      contact: c.contact,
      latitude: c.latitude,
      longitude: c.longitude,
      visitType: c.visitType,
      outletStatus, // ✅ ADD THIS
      customerCategory: c.customerCategory || "Unknown",
    };
  });
}, [dbCustomers, calculateDistance, selectedUser, role]);


const filteredCustomers = useMemo(() => {
  let result = [...customers];
  // 1️⃣ Search
  if (searchText.trim()) {
    const q = searchText.toLowerCase().trim();

    result = result.filter((c) => {
      return (
        c.name?.toLowerCase().includes(q) ||
        c.customerCode?.toLowerCase().includes(q) ||
        String(c.id).toLowerCase().includes(q)
      );
    });
  }

  // 2️⃣ Status Filter ✅ SAME AS PREVIOUS SCREEN
  const selectedStatuses = appliedFilters["Status"] as string[] | null | undefined;

  if (selectedStatuses?.length) {
    result = result.filter((c: any) => {
      if (selectedStatuses.includes("Active") && c.outletStatus === "Active") return true;
      if (selectedStatuses.includes("Inactive") && c.outletStatus === "Inactive") return true;
      if (selectedStatuses.includes("Under approval") && c.outletStatus === "Under approval") return true;
      return false;
    });
  }

  // 3️⃣ Category Filter
  const selectedCategories = appliedFilters["Category"] as string[] | undefined;
  if (selectedCategories?.length) {
    if (selectedCategories?.length) {
      const mappedCategories = selectedCategories
          .map((cat) => CATEGORY_MAP[cat])
          .filter(Boolean);

      result = result.filter((c) => {
        const cat = (c.customerCategory || "").toUpperCase();
        return mappedCategories.some(m => m.toUpperCase() === cat || `CATEGORY ${m}`.toUpperCase() === cat) ||
               selectedCategories.some(s => s.toUpperCase() === cat);
      });
    }
  }

  // 4️⃣ Sort
  const sortBy = appliedFilters["Sort by"] as string;

  if (sortBy && currentLocation) {
    if (sortBy.includes("Distance")) {
      result = result
        .map((c) => ({
          ...c,
          distance:
            c.latitude != null && c.longitude != null
              ? calculateDistance(c.latitude, c.longitude)
              : "-",
        }))
        .sort((a, b) => {
          const distA = Number.parseFloat(a.distance || "0");
          const distB = Number.parseFloat(b.distance || "0");

          if (Number.isNaN(distA)) return 1;
          if (Number.isNaN(distB)) return -1;

          return sortBy.includes("Nearest")
            ? distA - distB
            : distB - distA;
        });
    }
  }

  return result;
}, [customers, searchText, appliedFilters, currentLocation]);
  /* ---------------------------- SELECTION -------------------------------- */

  const onSelectCustomer = useCallback((item: Customer) => {
    setSelectedCustomerIds(prev =>
      prev.includes(item.id)
        ? prev.filter(id => id !== item.id)
        : [...prev, item.id]
    );
  }, []);

  const selectedCustomersData = useMemo(() => {
    const selected = customers.filter(c =>
      selectedCustomerIds.includes(c.id)
    );

    let previous = [];

    if (updatedCustomers) {
      try {
        previous = JSON.parse(updatedCustomers);
      } catch { }
    }

    // ✅ MERGE OLD + NEW
    const map = new Map();

    [...previous, ...selected].forEach((c: any) => {
      map.set(c.id || c.customerCode, c);
    });

    return Array.from(map.values());

  }, [customers, selectedCustomerIds, updatedCustomers]);

  /* ---------------------------- FILTER UI -------------------------------- */

  const FILTER_CONFIG: FilterSection[] = COMMON_FILTER_CONFIG;

  const handleApply = (values: FilterValues) => {
    setAppliedFilters(values);
    setShowFilter(false);
  };

  /* ----------------------------- RENDER ---------------------------------- */

  const renderItem: ListRenderItem<Customer> = ({ item }) => {
    const selected = selectedCustomerIds.includes(item.id);

    return (
      <CustomerVisitCard
        data={{
          name: item.name,
          customerCode: item?.category == 'Prospect' ? 'Prospect' : item.id as any,
          image: item.retailerImagePath,
        }}
        selected={selected}
        onPress={() => onSelectCustomer(item)}
        icon={
          selected
            ? 'checkbox'
            : 'square-outline'
        }
      />
    );
  };

  const getChips = (): Chip[] => {
    const chips: Chip[] = [];

    Object.entries(appliedFilters).forEach(([key, value]) => {
      if (!value) return;

      if (Array.isArray(value)) {
        value.forEach(v => chips.push({ section: key, value: v }));
      } else {
        chips.push({ section: key, value });
      }
    });

    return chips;
  };

  const removeChip = (chip: Chip) => {
    setAppliedFilters(prev => {
      const updated = { ...prev };

      if (Array.isArray(prev[chip.section])) {
        updated[chip.section] = (prev[chip.section] as string[]).filter(
          v => v !== chip.value
        );
      } else {
        updated[chip.section] = null;
      }

      return updated;
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent barStyle="dark-content" />
      <CreateScheduleHeader title={'Add Customers'} />

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Image
            source={require("../../assets/images/search-visit.png")}
            style={styles.searchIcon}
          />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search by outlet name or customer ID"
            placeholderTextColor={appTheme.COLORS.color8C8C8C}
            style={styles.searchField}
          />
        </View>
      </View>

      {/* Header (NOT SCROLLABLE) */}
      <ListHeader
        title={Strings.SELECT_CUSTOMER}
        onPress={() => setShowFilter(true)}
        count={selectedCustomerIds.length}
      />

      {getChips().length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipContainer}
        >
          {getChips().map((chip, index) => (
            <View key={`${chip.section}-${chip.value}`} style={styles.chip}>
              <Text style={styles.chipText}>{chip.value}</Text>
              <TouchableOpacity onPress={() => removeChip(chip)}>
                <Text style={styles.chipClose}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}


      {/* List */}
      <FlatList
        data={filteredCustomers}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        extraData={filteredCustomers}
        removeClippedSubviews
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      />

      {/* Filter */}
      <FilterBottomSheet
        visible={showFilter}
        filterConfig={FILTER_CONFIG}
        onClose={() => setShowFilter(false)}
        onApply={handleApply}
        appliedFilters={appliedFilters}   // ✅ MUST
      />

      {/* Footer */}
      {!showFilter && (
        <View style={styles.footerBtn}>
          <PrimaryButton
            title="Add Customers"
            disabled={selectedCustomerIds.length === 0}
            onPress={() =>
              router.push({
                pathname: "/pdsm/(stack)/create-schedule/edit-customer-screen",
                params: {
                  selectedCustomers: JSON.stringify(
                    selectedCustomersData
                  ),
                  selectedDates,
                  month,
                  year,
                  selectedUser,
                  selectedUserName,
                  allSchedules,
                  role
                },
              })
            }
          />
        </View>
      )}
    </SafeAreaView>
  );
};

export default AddCustomerScreen;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },

  searchRow: {
    flexDirection: "row",
    paddingTop: 22,
    paddingHorizontal: 20,
  },

  searchBox: {
    flexDirection: "row",
    flex: 1,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    elevation: 3,
  },

  searchIcon: {
    width: 18,
    height: 18,
    marginRight: 10,
  },

  searchField: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    color: appTheme.COLORS.color1E1E1E,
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

  footerBtn: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    justifyContent: 'center',
  },

  chipContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 10,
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
  },

  chipClose: {
    fontSize: 14,
    color: "#555",
    marginLeft: 6,
  },
});
