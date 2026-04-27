import CustomersMapViewComponent from "@/components/mobile/CustomersMapViewComponent";
import { ACTIVITY_CONFIG, CATEGORY_MAP, NO_ACTIVITY_CONFIG_FILTER, optionToKeyMap, Strings } from "@/constants/Constant";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DisplayCustomer } from "@/app/GlobalTypes";
import CustomDateBottomSheet from "@/components/mobile/BottomSheetComponent/CustomDateBottomSheet";
import FilterBottomSheet from "@/components/mobile/BottomSheetComponent/FilterBottomSheet";
import CustomerCard from "@/components/mobile/CustomerCard";
import { EmptyModalComponent } from '@/components/mobile/EmptyModalComponent';
import FloatingActionButton from "@/components/mobile/FloatingActionButton";
import HomeHeader from "@/components/mobile/HomeHeader";
import appTheme from "@/constants/theme";
import { appEvents } from "@/db/cartEvents";
import { getAllCustomers, hasAnyCustomers, upsertCustomers } from "@/db/customersRepo"; // ← your repo
import { getName, getPdseCode, getRole, getUserCode, LAST_SYNC_CUSTOMERS } from "@/services/authStorage";
import { useFetchPdsmTeamMutation } from '@/services/fetchPdsmTeam';
import { getTodayDateString } from "@/services/partsSyncState";
import { useLazyGetCustomerSummaryQuery, useLazyGetTodayVisitsQuery } from "@/services/schedule.api";
import { getDateRangeForPeriod, normalize, parseToTS } from "@/utils/dateFormatter";
import { buildActivityMaps } from "@/utils/excludeCustomersByActivity";
import * as SecureStore from "expo-secure-store";


const FILTER_CONFIG: FilterSection[] = NO_ACTIVITY_CONFIG_FILTER;

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */
type Option = {
  title: string;
  option: string[];
};
type FilterSection = {
  title: string;
  type: "radio" | "checkbox" | "dropdown";
  options: string[] | Option[];
};

type FilterValues = Record<string, string | string[] | null>;

type Chip = {
  section: string;
  value: string;
  key?: string;
};

type TeamUser = {
  code: string;
  name: string;
  role: string;
  children?: any[];
};
type NoActivityFilterValue = { title: string; option: string[], range?: { startDate: string; endDate: string } } | null;


/* -------------------------------------------------------------------------- */
/*                               UTILS                                        */
/* -------------------------------------------------------------------------- */

export const dialCall = (number: string | number) => {
  const phone = String(number);
  const url = Platform.OS === "android" ? `tel:${phone}` : `telprompt:${phone}`;
  Linking.openURL(url).catch((err) => console.log("Failed to dial:", err));
};

const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): string => {
  const R = 6371; // km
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

/* -------------------------------------------------------------------------- */
/*                               COMPONENT                                    */
/* -------------------------------------------------------------------------- */

const CustomerBottomTab = () => {
  const [showFilter, setShowFilter] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<FilterValues>({});
  const [searchText, setSearchText] = useState("");
  const [customerType, setCustomerType] = useState("All");
  const [showCustomerTypeDropdown, setShowCustomerTypeDropdown] = useState(false);
  const [showCustomDateSheet, setShowCustomDateSheet] = useState(false);
  const [draftFilter, setDraftFilter] = useState<NoActivityFilterValue>(null);

  const [getAllCustomersList] = useLazyGetTodayVisitsQuery();
  const [getCustomerSummary, { data: customerSummaryData }] = useLazyGetCustomerSummaryQuery();

  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const [customers, setCustomers] = useState<DisplayCustomer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [userRole, setUserRole] = useState<string | null>(null);
  const [teamUsers, setTeamUsers] = useState<TeamUser[]>([]);
  const [pdsmSelfCode, setPdsmSelfCode] = useState<string | null>(null);
  const [pdsmSelfName, setPdsmSelfName] = useState<string | null>(null);
  const [selectedTeamMember, setSelectedTeamMember] = useState<string | null>(null); // null = Entire Team
  const [pendingTeamMember, setPendingTeamMember] = useState<string | null>(null);
  const [showTeamModal, setShowTeamModal] = useState(false);

  const [fetchPdsmTeam] = useFetchPdsmTeamMutation();



  const findUserName = (users: any[], code: string): string | null => {
    for (const user of users) {
      if (user.code === code) return user.name;

      if (user.children?.length) {
        const found = findUserName(user.children, code);
        if (found) return found;
      }
    }
    return null;
  };

  const getSelectedName = () => {
    if (!selectedTeamMember) return "Entire Team";

    const name = findUserName(teamUsers, selectedTeamMember);
    return name ?? "Team Member";
  };
  // Location permission & current position
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Location permission denied");
        return;
      }

      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setCurrentLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } catch (error) {
        console.error("Error getting location:", error);
      }
    })();
  }, []);

  // Load all customers from local DB on mount
  useEffect(() => {
    const initCustomerData = async () => {
      const today = getTodayDateString();
      const lastSync = await SecureStore.getItemAsync(LAST_SYNC_CUSTOMERS);
      const customersExist = hasAnyCustomers();

      const role = await getRole();
      setUserRole(role);

      if (role === 'PDSM' || role === 'HGPD' || role === 'TPSM') {
        const pdseCode = await getPdseCode();
        if (pdseCode) {
          setPdsmSelfCode(pdseCode);
          const savedName = await getName();
          if (savedName) setPdsmSelfName(savedName);

          try {
            const teamRes = await fetchPdsmTeam({
              userCode: pdseCode,
              role,
              fetchType: "child",
            }).unwrap();

            if (teamRes?.success && teamRes?.teamUsers) {
              let fullList: any[] = [];
              let pdseList: any[] = [];

              if (role === 'PDSM' || role === 'HGPD' || role === 'TPSM') {
                const buildTeamTree = (users: any[]): any[] => {
                  return users.map((user) => ({
                    teamCode: user.teamCode,
                    teamName: user.teamName,
                    teamRole: user.teamRole,
                    children: user.teamUsers ? buildTeamTree(user.teamUsers) : [],
                  }));
                };

                fullList = buildTeamTree(teamRes.teamUsers || []);

                const extractAllPdse = (users: any[]): any[] => {
                  let result: any[] = [];

                  users.forEach((user) => {
                    if (user.teamRole === "PDSE") {
                      result.push(user);
                    }

                    if (user.teamUsers?.length) {
                      result = result.concat(extractAllPdse(user.teamUsers));
                    }
                  });

                  return result;
                };

                pdseList = extractAllPdse(teamRes.teamUsers || []);
              } else {
                fullList = teamRes.teamUsers || [];
                pdseList = teamRes.teamUsers || [];
              }

              const mapToUIFormat = (users: any[]): any[] => {
                return users.map((u) => ({
                  code: u.teamCode,
                  name: u.teamName,
                  role: u.teamRole,
                  children: u.children ? mapToUIFormat(u.children) : [],
                }));
              };

              const users = mapToUIFormat(fullList);
              setTeamUsers(users);
              // ✅ UI list (with roles)
              // const users = fullList.map((u: any) => ({
              //   code: u.teamCode,
              //   name: u.teamName,
              //   role: u.teamRole,
              //   children: u.children || [],
              // }));

              setTeamUsers(users);

              // Optional if needed later
              // setPdseList(pdseList);
            }
          } catch (error) {
            console.error("Error fetching PDSM team list for customers", error);
          }
        }
      }

      if (!customersExist || lastSync !== today) {
        await refreshCustomerList();
      } else {
        loadCustomersFromDB();
      }
    };

    // Prevent re-fetching loop, just trigger once for data then rely on Location deps
    initCustomerData();

    const handler = () => {
      console.log('Customers DB changed → reloading list');
      loadCustomersFromDB();
    };

    appEvents.on('customers-changed', handler);

    return () => {
      appEvents.off('customers-changed', handler);
    };
  }, [currentLocation]);

  const loadCustomersFromDB = async () => {
    try {
      setIsLoading(true);
      const dbCustomers = getAllCustomers(); // your repo function
      console.log("Loaded customers from DB:", dbCustomers);
      const enriched = dbCustomers.map((c): DisplayCustomer => {
        const outletDetails = typeof c?.outletDetails === 'string'
          ? JSON.parse(c.outletDetails)
          : (c?.outletDetails ?? {});
        const isProspect = c.subType?.toLowerCase() === 'prospect'
        return {
          id: c.customerCode,
          name: c.name ?? "Unknown",
          customerCode: c.customerCode,
          pdseCode: c.pdseCode ?? undefined,
          category: c.subType ?? "Unknown",
          distance: currentLocation && c.latitude != null && c.longitude != null
            ? calculateDistance(
              currentLocation.latitude,
              currentLocation.longitude,
              c.latitude,
              c.longitude
            )
            : undefined,
          lastVisited: c.lastVisit ?? undefined,
          contact: c.contact ?? undefined,
          address: {
            addressLine1: c.addressLine1,
            addressLine2: c.addressLine2,
            city: c.city,
            state: c.state,
            pincode: c.pincode,
          },
          latitude: c.latitude ?? undefined,
          longitude: c.longitude ?? undefined,
          actualVisit: 0, // Placeholder
          plannedVisit: null,
          visitType: "NOT_VISITED",
          noteHistory: c.noteHistory ? JSON.parse(c.noteHistory) : [],
          outletDetails,
          outletStatus: isProspect
            ? "Under approval"
            : (outletDetails?.outletStatus ?? "Unknown"),
          customerCategory: c.customerCategory ?? "Unknown",
          lastOrderUpdated: c.lastOrderUpdated ?? undefined,
        };
      });

      setCustomers(enriched);
      if (enriched.length > 0) {
        console.log("DEBUG: First customer from DB -> ", JSON.stringify(enriched[0], null, 2));
      }
    } catch (err) {
      console.error("Failed to load customers from DB:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const extractPdseCodes = (users: any[]): string[] => {
    let result: string[] = [];

    users.forEach((user) => {
      if (user.role === "PDSE") {
        result.push(user.code);
      }

      if (user.children?.length) {
        result = result.concat(extractPdseCodes(user.children));
      }
    });

    return result;
  };
  // Apply search + filters + sort + distance calc
  const filteredCustomers = useMemo(() => {
    let result = [...customers];
    // ====================== ROLE-BASED TEAM FILTER (PDSM/HGPD/TPSM) ======================
    if (userRole !== 'PDSE' && selectedTeamMember !== null) {
      if (selectedTeamMember === 'SELF') {
        result = result.filter(c => c.pdseCode === pdsmSelfCode);
      } else {
        const findUser = (users: any[], code: string): any => {
          for (const user of users) {
            if (user.code === code) return user;
            if (user.children?.length) {
              const found = findUser(user.children, code);
              if (found) return found;
            }
          }
          return null;
        };

        const selectedUser = findUser(teamUsers, selectedTeamMember);

        if (selectedUser?.role === "PDSE") {
          result = result.filter(c => c.pdseCode === selectedTeamMember);
        } else {
          const pdseCodes = extractPdseCodes(selectedUser?.children || []);
          result = result.filter(c => pdseCodes.includes(c.pdseCode ?? ''));
        }
      }
    }

    // ====================== CUSTOMER TYPE FILTER ======================
    if (customerType !== "All") {
      result = result.filter((c) => c.category === customerType);
    }

    // ====================== STATUS FILTER (Active / Inactive / Under approval) ======================
    const selectedStatuses = appliedFilters["Status"] as string[] | null | undefined;

    if (selectedStatuses && selectedStatuses.length > 0) {
      result = result.filter((c) => {
        const status = c.outletStatus;

        // Active
        if (selectedStatuses.includes("Active") && status === "Active") {
          return true;
        }
        // Inactive
        if (selectedStatuses.includes("Inactive") && status === "Inactive") {
          return true;
        }
        // Under approval → Prospects
        if (selectedStatuses.includes("Under approval") && status === "Under approval") {
          return true;
        }

        return false;
      });
    }

    // ====================== SORTING (Kept exactly as in your old code) ======================
    const sortBy = appliedFilters["Sort by"] as string;
    if (sortBy && currentLocation) {
      if (sortBy.includes("Distance")) {
        result = result
          .map((c) => {
            const dist = (c.latitude != null && c.longitude != null)
              ? calculateDistance(
                currentLocation.latitude,
                currentLocation.longitude,
                c.latitude,
                c.longitude
              )
              : "";

            return { ...c, distance: dist };
          })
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
      else if (sortBy.includes("Last visit")) {
        result.sort((a, b) => {
          const dateA = a.lastVisited && !Number.isNaN(new Date(a.lastVisited).getTime())
            ? new Date(a.lastVisited).getTime()
            : 0;

          const dateB = b.lastVisited && !Number.isNaN(new Date(b.lastVisited).getTime())
            ? new Date(b.lastVisited).getTime()
            : 0;

          return sortBy.includes("Oldest")
            ? dateA - dateB
            : dateB - dateA;
        });
      }
    }

    // ====================== SEARCH ======================
    if (searchText.trim()) {
      const query = searchText.toLowerCase().trim();
      result = result.filter(
        c =>
          c.name.toLowerCase().includes(query) ||
          c.customerCode.toLowerCase().includes(query)
      );
    }
    const selectedCategories = appliedFilters["Category"] as string[] | null | undefined;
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
    // ====================== NO ACTIVITY FOR FILTER ======================
    const noActivityFilter = appliedFilters["No Activity For"] as NoActivityFilterValue | null;
    if (noActivityFilter?.title && noActivityFilter?.option?.length > 0) {
      if (noActivityFilter.title === "Custom" && noActivityFilter.range) {
        console.log(customerSummaryData, 'customerSummaryData--');
        const maps = buildActivityMaps(customerSummaryData, noActivityFilter.option);
        result = result.filter((c) => {
          for (let i = 0; i < noActivityFilter.option.length; i++) {
            const label = noActivityFilter.option[i];
            const key = optionToKeyMap[label as keyof typeof optionToKeyMap];
            const map = maps[key];
            if (map?.has(c.id)) {
              return false;
            }
          }
          return true; // ✅ KEEP CUSTOMER
        });
        console.log(`Applied No Activity filter: ${noActivityFilter.title} - ${noActivityFilter.option.join(", ")}, remaining count: ${result.length}`);
      }
      else {
        const range = getDateRangeForPeriod(noActivityFilter.title, noActivityFilter.range);
        if (range) {
          const start = normalize(range.start);
          const end = normalize(range.end);
          const selectedLabels = noActivityFilter.option;
          result = result.filter((c) => {
            for (let i = 0; i < selectedLabels.length; i++) {
              const label = selectedLabels[i];
              const config = ACTIVITY_CONFIG[label as keyof typeof ACTIVITY_CONFIG];
              if (!config) continue;
              const record = c[config.key as keyof DisplayCustomer] as any[] | undefined;
              if (!record) continue;
              const ts = parseToTS(record);
              if (ts === null) continue;
              if (ts >= start && ts <= end) {
                return false;
              }
            }
            return true; // ✅ KEEP CUSTOMER
          });
        }

        console.log(`Applied No Activity filter: ${noActivityFilter.title} - ${noActivityFilter.option.join(", ")}, remaining count: ${result.length}`);
      }
    }

    return result;
  }, [
    customers,
    searchText,
    customerType,
    appliedFilters,
    currentLocation,
    userRole,
    selectedTeamMember,
    pdsmSelfCode,
    teamUsers   // ← Added because team filtering uses it
  ]);
  console.log("Applied Filters:", appliedFilters);
  console.log("Filtered Customers:", filteredCustomers.length);
  const handleApply = (values: FilterValues) => {
    const createdOn = values["Created on"] as string;

    if (createdOn === "Custom") {
      setShowFilter(false);
      setShowCustomDateSheet(true);
      return;
    }
    const noActivityFilter = values["No Activity For"] as NoActivityFilterValue | null;
    if (noActivityFilter?.title === "Custom") {
      setShowFilter(false);
      setShowCustomDateSheet(true);
      setDraftFilter(values)
      return;
    }
    setAppliedFilters(values);
    setShowFilter(false);
  };

  const getChips = (): Chip[] => {
    const chips: Chip[] = [];
    Object.entries(appliedFilters).forEach(([key, value]) => {
      if (!value) return;
      if (Array.isArray(value)) {
        value.forEach((v) => chips.push({ section: key, value: v }));
      } else if (typeof value === 'object' && value !== null) {
        value?.option?.forEach((v: string) =>
          chips.push({ section: `${key}`, value: `No ${v} (${value?.title})`, key: v })
        );
      } else {
        chips.push({ section: key, value });
      }
    });
    return chips;
  };

  const removeChip = (chip: Chip) => {
    setAppliedFilters((prev) => {
      const updated = { ...prev };
      if (Array.isArray(prev[chip.section])) {
        updated[chip.section] = (prev[chip.section] as string[]).filter(
          (v) => v !== chip.value
        );
      } else if (typeof prev[chip.section] === 'object' && prev[chip.section] !== null) {
        prev[chip.section]?.option?.forEach((v: string) => {
          if (v === chip.key) {
            prev[chip.section]?.option?.splice(prev[chip.section]?.option?.indexOf(v), 1);
          }
        });
      }
      else {
        updated[chip.section] = null;
      }
      return updated;
    });
  };

  useFocusEffect(
    useCallback(() => {
      // Screen focused

      return () => {
        // Screen blurred (tab changed / navigated away)
        setShowCustomerTypeDropdown(false);
      };
    }, [])
  );

  const refreshCustomerList = async () => {
    const role = await getRole();
    const userCode = await getUserCode();
    try {
      const today = getTodayDateString();
      const pdseCode = await getPdseCode();
      const params: any = {
        date: null,
        visitStatus: "ALL",
        customerType: "ALL",
        sortBy: null,
        source: role, // ✅ dynamic (PDSM / PDSE / HGPD)
      };

      if (role === "PDSM" || role === "HGPD" || role === 'TPSM') {
        params.userCode = userCode;
      } else {
        params.pdseCode = pdseCode ?? "";
      }

      const result = await getAllCustomersList(params);

      // ✅ If API failed
      if ("error" in result) {
        console.log("❌ API ERROR:", result.error);
        return;
      }

      // ✅ If API succeeded
      const response = result.data;
      console.log("✅ API SUCCESS RESPONSE:", response);
      console.log('CUSTOMER DATA--', response);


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
              addressLine1: p.customerAddress?.district || null, // Using district as addressLine1 for prospects
            },
            pdseCode: p.pdseCode,
            active: p.isAvailable ? 1 : 0,
          }))
          : [];

        const allToUpsert = [...customers, ...prospectCustomers];
        console.log("👥 TOTAL CUSTOMERS COUNT:", allToUpsert.length);

        upsertCustomers(allToUpsert);
        await SecureStore.setItemAsync(LAST_SYNC_CUSTOMERS, today);

        console.log("💾 Customers saved locally");
      } else {
        console.log("⚠️ Condition failed:", response);
      }


    } catch (error) {
      console.error("Customer sync failed:", error);
      // setCustomersReady(true); // allow schedule API even if sync fails
    }
  }


  const renderTeam = (users: any[], level = 0) => {
    return users.map((user: any) => (
      <View key={user.code}>

        <TouchableOpacity
          style={[
            teamModalStyles.optionRow,
            { paddingLeft: 20 + level * 20 }
          ]}
          onPress={() => setPendingTeamMember(user.code)}
        >
          <View style={[
            teamModalStyles.radio,
            pendingTeamMember === user.code && teamModalStyles.radioSelected
          ]}>
            {pendingTeamMember === user.code && (
              <View style={teamModalStyles.radioDot} />
            )}
          </View>

          <Text style={teamModalStyles.optionText}>
            {user.name}
          </Text>

          <View style={teamModalStyles.pdseBadge}>
            <Text style={teamModalStyles.pdseBadgeText}>
              {user.role}
            </Text>
          </View>
        </TouchableOpacity>

        {/* 🔥 recursive children */}
        {user.children?.length > 0 &&
          renderTeam(user.children, level + 1)}

        <View style={teamModalStyles.divider} />
      </View>
    ));
  };


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />
      {/* HEADER */}
      <HomeHeader
        onSearchPress={() => {
          router.push("/pdse/(stack)/customer-search/customer-search-screen");
        }}
        onProfilePress={() => router.push("/pdse/(stack)/user-profile/user-profile-screen")}
      />

      {/* CUSTOMER COUNT + FILTER ROW */}
      <View style={styles.topRow}>
        <View style={styles.customerCountRow}>
          <View style={styles.countContainer}>
            <Text style={styles.customerText}>{Strings.CUSTOMER}</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{filteredCustomers.length}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.refreshContainer} onPress={() => refreshCustomerList()}>
            {/* <TouchableOpacity onPress={() => refreshCustomerList()}> */}
            <Feather name="refresh-ccw" size={18} color={appTheme.COLORS.color1E1E1E} style={{ marginRight: 5 }} />
            {/* </TouchableOpacity> */}
            <Text style={styles.refresh}>Refresh</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.filterRow}>
          <View style={styles.filterDropdownContainer}>
            <TouchableOpacity style={styles.filterContainer} onPress={() => { setShowFilter(true); setShowCustomerTypeDropdown(false) }}>
              <Text style={styles.filterText}>{Strings.FILTER}</Text>
              <Feather
                name="sliders"
                size={18}
                color={appTheme.COLORS.color000000}
                style={styles.filterIcon}
              />
            </TouchableOpacity>

            {/* Conditional Filter Display: PDSM Team Filter vs PDSE Customer Type Dropdown */}
            {userRole !== 'PDSE' ? (
              <TouchableOpacity
                style={[styles.dropdown, { marginLeft: 10 }]}
                onPress={() => {
                  setPendingTeamMember(selectedTeamMember);
                  setShowTeamModal(true);
                }}
              >
                <Text style={styles.dropdownText}>
                  {selectedTeamMember === null
                    ? 'Entire Team'
                    : selectedTeamMember === 'SELF'
                      ? `${pdsmSelfName ?? 'Me'} (Me)`
                      : getSelectedName()}
                </Text>
                <Feather name="chevron-down" size={16} color="#1E1E1E" />
              </TouchableOpacity>
            ) : (
              <View style={{ position: "relative" }}>
                <TouchableOpacity
                  style={styles.dropdown}
                  onPress={() => setShowCustomerTypeDropdown((p) => !p)}
                >
                  <Text style={styles.dropdownText}>{customerType}</Text>
                  <Image
                    source={require("../../assets/images/arrow-down2.png")}
                    style={styles.dropdownArrow}
                  />
                </TouchableOpacity>

                {showCustomerTypeDropdown && (
                  <View style={styles.dropdownMenu}>
                    {["All", "Retailer", "Mechanic", "Prospect"].map((item) => (
                      <TouchableOpacity
                        key={item}
                        style={styles.dropdownItem}
                        onPress={() => {
                          setCustomerType(item);
                          setShowCustomerTypeDropdown(false);
                        }}
                      >
                        <Text style={styles.dropdownItemText}>{item}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Menu + Map Toggle */}
          <View style={styles.menuContainer}>

            {/* MENU ICON */}
            <TouchableOpacity
              onPress={() => {
                setShowMap(false);
                setShowCustomerTypeDropdown(false);
              }}
              style={[
                styles.iconWrapper,
                !showMap && styles.activeIcon,
              ]}
            >
              <Feather
                name="menu"
                size={20}
                color={!showMap ? "#FFFFFF" : "#000000"}
              />
            </TouchableOpacity>

            {/* MAP ICON */}
            <TouchableOpacity
              onPress={() => {
                setShowMap(true);
                setShowCustomerTypeDropdown(false);
              }}
              style={[
                styles.iconWrapper,
                showMap && styles.activeIcon,
              ]}
            >
              <Feather
                name="map-pin"
                size={20}
                color={showMap ? "#FFFFFF" : "#000000"}
              />
            </TouchableOpacity>

          </View>
        </View>
      </View>

      {/* CUSTOMER LIST / MAP */}
      <View style={styles.listContainer}>
        {showMap ? (
          <CustomersMapViewComponent
            customers={filteredCustomers}
            currentLocation={currentLocation}
          />
        ) : isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E || "#000"} />
            <Text style={styles.loadingText}>Loading customers...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredCustomers}
            keyExtractor={(item) => item.customerCode}
            showsVerticalScrollIndicator={false}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={true}
            renderItem={({ item }) => (
              <CustomerCard
                visitType=""
                data={item}
                currentLocation={currentLocation}
                onCardPress={() =>
                  router.push({
                    pathname: "/pdse/(stack)/customer-profile/customer-profile-screen",
                    params: { customerCode: item.customerCode },
                  })
                }
              />
            )}

            ListHeaderComponent={
              <>
                {getChips().length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipContainer}
                  >
                    {getChips().map((chip, index) => (
                      <View key={index+1} style={styles.chip}>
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
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No customers found</Text>
              </View>
            }
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        )}
      </View>

      {/* FAB */}
      {!showMap &&
        <FloatingActionButton
          label="Add Customer"
          onPress={() => router.push("/pdse/(stack)/customer-onboarding/customer-onboarding-form-screen")}
        />
      }
      {/* Filter Sheet */}
      {showFilter && (
        <FilterBottomSheet
          visible={showFilter}
          filterConfig={FILTER_CONFIG}
          onClose={() => setShowFilter(false)}
          onApply={handleApply}
        />
      )}

      {showCustomerTypeDropdown && (
        <TouchableWithoutFeedback
          onPress={() => setShowCustomerTypeDropdown(false)}
        >
          <View style={styles.fullScreenOverlay} />
        </TouchableWithoutFeedback>
      )}

      {showCustomDateSheet && (
        <CustomDateBottomSheet
          visible={showCustomDateSheet}
          onClose={() => setShowCustomDateSheet(false)}
          initialStartDate={new Date(new Date().getFullYear(), 0, 1)}
          initialEndDate={new Date(new Date().getFullYear(), 11, 31, 23, 59, 59, 999)}
          onDone={async (range) => {
            const noActivityFilter = draftFilter["No Activity For"];
            if (noActivityFilter?.title === "Custom") {
              const userCode = await getUserCode();
              await getCustomerSummary({ userCode, from: range.startDate, to: range.endDate }).unwrap();
              setAppliedFilters((prev) => ({
                ...prev,
                "No Activity For": {
                  ...noActivityFilter,
                  range,
                },
              }));

              setShowCustomDateSheet(false);
              return;
            }
            setShowCustomDateSheet(false);
          }}
        />
      )}

      {/* Team Filter Modal */}
      <EmptyModalComponent
        visible={showTeamModal}
        onClose={() => setShowTeamModal(false)}
      >
        <View style={teamModalStyles.sheet}>
          {/* Header */}
          <View style={teamModalStyles.header}>
            <Text style={teamModalStyles.title}>View Customers Mapped To :</Text>
            <TouchableOpacity onPress={() => setShowTeamModal(false)}>
              <Ionicons name="close" size={20} color="#1E1E1E" />
            </TouchableOpacity>
          </View>

          <View style={teamModalStyles.divider} />

          {/* Entire Team option */}
          <TouchableOpacity
            style={teamModalStyles.optionRow}
            onPress={() => setPendingTeamMember(null)}
            activeOpacity={0.7}
          >
            <View style={[teamModalStyles.radio, pendingTeamMember === null && teamModalStyles.radioSelected]}>
              {pendingTeamMember === null && <View style={teamModalStyles.radioDot} />}
            </View>
            <Text style={teamModalStyles.optionText}>Entire Team</Text>
          </TouchableOpacity>

          {/* PDSM self option */}
          {/* <TouchableOpacity
            style={teamModalStyles.optionRow}
            onPress={() => setPendingTeamMember('SELF')}
            activeOpacity={0.7}
          >
            <View style={[teamModalStyles.radio, pendingTeamMember === 'SELF' && teamModalStyles.radioSelected]}>
              {pendingTeamMember === 'SELF' && <View style={teamModalStyles.radioDot} />}
            </View>
            <Text style={teamModalStyles.optionText}>
              {pdsmSelfName || 'Me'}{' '}
              <Text style={{ fontWeight: '700' }}>(Me)</Text>
            </Text>
          </TouchableOpacity> */}

          {/* Divider before PDSE list */}
          {teamUsers.length > 0 && <View style={teamModalStyles.divider} />}

          {/* PDSE members */}
          {/* Team members (PDSM + PDSE) */}
          <ScrollView style={{ maxHeight: 300 }}>
            {(userRole === "HGPD" || userRole === "TPSM")
              ? renderTeam(teamUsers) :
              teamUsers.map((user) => {
                const isPDSM = user.role === "PDSM";

                return (
                  <View key={user.code}>
                    {/* PDSM or PDSE */}
                    <TouchableOpacity
                      style={teamModalStyles.optionRow}
                      onPress={() => setPendingTeamMember(user.code)}
                    >
                      <View style={[
                        teamModalStyles.radio,
                        pendingTeamMember === user.code && teamModalStyles.radioSelected
                      ]}>
                        {pendingTeamMember === user.code && <View style={teamModalStyles.radioDot} />}
                      </View>

                      <Text style={teamModalStyles.optionText}>
                        {user.name}
                      </Text>

                      <View style={teamModalStyles.pdseBadge}>
                        <Text style={teamModalStyles.pdseBadgeText}>
                          {user.role}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    {/* 🔥 Show PDSE under PDSM */}
                    {isPDSM && user.children?.map((child: any) => (
                      <TouchableOpacity
                        key={child.teamCode}
                        style={[teamModalStyles.optionRow, { paddingLeft: 30 }]}
                        onPress={() => setPendingTeamMember(child.teamCode)}
                      >
                        <View style={[
                          teamModalStyles.radio,
                          pendingTeamMember === child.teamCode && teamModalStyles.radioSelected
                        ]}>
                          {pendingTeamMember === child.teamCode && <View style={teamModalStyles.radioDot} />}
                        </View>

                        <Text style={teamModalStyles.optionText}>
                          ↳ {child.teamName}
                        </Text>

                        <View style={teamModalStyles.pdseBadge}>
                          <Text style={teamModalStyles.pdseBadgeText}>PDSE</Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                );
              })}
          </ScrollView>

          <View style={teamModalStyles.divider} />

          {/* Apply Button */}
          <TouchableOpacity
            style={teamModalStyles.applyBtn}
            onPress={() => {
              setSelectedTeamMember(pendingTeamMember);
              setShowTeamModal(false);
            }}
          >
            <Text style={teamModalStyles.applyBtnText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </EmptyModalComponent>
    </SafeAreaView>
  );
};

export default CustomerBottomTab;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  topRow: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  customerCountRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    justifyContent: 'space-between',
  },
  countContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  customerText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1E1E1E",
  },
  countBadge: {
    backgroundColor: "#1E1E1E",
    marginLeft: 8,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  countText: {
    color: "#fff",
    fontSize: 14,
  },
  refreshContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  refresh: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontWeight: "400",
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  filterDropdownContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    gap: 4,
  },
  filterText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontWeight: "400",
  },
  filterIcon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
  },
  dropdown: {
    marginLeft: 10,
    flexDirection: "row",
    alignItems: "center",
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    gap: 4,
  },
  dropdownText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontWeight: "400",
  },
  dropdownArrow: {
    height: 16,
    width: 16,
  },
  dropdownMenu: {
    position: "absolute",
    top: 44,
    left: 0,
    width: 140,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    zIndex: 999,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  dropdownItemText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
  },
  menuContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    padding: 2,
  },

  iconWrapper: {
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 6,
  },

  activeIcon: {
    backgroundColor: "#000000",
  },
  menuIcon: {
    width: 28,
    height: 28,
    resizeMode: "contain",
  },
  locationIcon: {
    justifyContent: "center",
    height: 28,
    marginLeft: 5,
  },
  listContainer: {
    marginTop: 20,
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
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 18,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "600",
  },

  fullScreenOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "transparent",
    zIndex: 998,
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
  },

  chipClose: {
    fontSize: 14,
    color: "#555",
    marginLeft: 6,
  },
});

const teamModalStyles = StyleSheet.create({
  sheet: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 18,
    color: '#1E1E1E',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CCCCCC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: '#1E1E1E',
  },
  radioDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#1E1E1E',
  },
  optionText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 16,
    color: '#1E1E1E',
    flex: 1,
  },
  pdseBadge: {
    backgroundColor: '#FDE8DC',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  pdseBadgeText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '500',
    fontSize: 12,
    color: '#C0541A',
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 4,
  },
  applyBtn: {
    marginTop: 20,
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  applyBtnText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 16,
    color: '#FFF',
  },
});