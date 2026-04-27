import ActivityTypeBottomSheet from "@/components/mobile/BottomSheetComponent/ActivityTypeBottomSheet";
import CustomDateBottomSheet from "@/components/mobile/BottomSheetComponent/CustomDateBottomSheet";
import DateRangeBottomSheet from "@/components/mobile/BottomSheetComponent/DateRangeBottomSheet";

import CustomersMapViewComponent from "@/components/mobile/CustomersMapViewComponent.native";
import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import appTheme from "@/constants/theme";
import { getCustomerNameByCode } from "@/db/customersRepo";
import { useAppSelector } from "@/hooks";
import { useFetchAllActivitiesMutation } from "@/services/activitiesApi";
import { useFetchPdsmTeamMutation } from "@/services/fetchPdsmTeam";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ActivityCard from "./components/ActivityCard";
import ActivityFilterBar from "./components/ActivityFilterBar";
import ActivityHeader from "./components/ActivityHeader";

/* ================= UI TYPE ================= */

interface ActivityItem {
    id: string;
    type: string;
    userCode: string;
    distance?: string;
    name?: string;
    date: string;
    time: string;
    timestamp: number;
    doneByName: string;
    latitude: number;
    longitude: number;
}

const MY_ACTIVITY_FILTERS = [
    "BTL Activity",
    "Product Feedback Form",
    "Visit Note",
    "Check-In",
    "Check-Out",
    "Order",
    "Demo",
];

type DateRangeType =
    | string
    | { startDate: string; endDate: string }
    | null;

interface MyActivityScreenProps {
  /** When provided, the screen is embedded as a tab for that specific team member.
   *  - Uses this code for the API call instead of the logged-in user's code
   *  - Hides the standalone header and SafeAreaView wrapper
   *  - Suppresses the team-filter modal (already scoped to one user)
   */
  targetUserCode?: string;
}

export default function MyActivityScreen({ targetUserCode }: MyActivityScreenProps = {}) {
  /** true when this screen is embedded inside TeamMemberDetailScreen */
  const isEmbedded = Boolean(targetUserCode);

    const [showMap, setShowMap] = useState(false);
    const [showActivityTypeSheet, setShowActivityTypeSheet] = useState(false);
    const [activityType, setActivityType] = useState<string[]>([]);
    const [showDateRangeSheet, setShowDateRangeSheet] = useState(false);
    const [showCustomDateSheet, setShowCustomDateSheet] = useState(false);
    const [appliedFilters, setAppliedFilters] = useState<{
        dateRange: DateRangeType;
        activityType: string[];
    }>({
        dateRange: null,
        activityType: [],
    });

    const [teamUsers, setTeamUsers] = useState<any[]>([]);
    const [selectedTeamMember, setSelectedTeamMember] = useState<string | null>(null);
    const [pendingTeamMember, setPendingTeamMember] = useState<string | null>(null);
    const [showTeamModal, setShowTeamModal] = useState(false);

    const [userRole, setUserRole] = useState<string | null>(null);
    const [pdsmSelfName, setPdsmSelfName] = useState<string | null>(null);

    const [currentLocation, setCurrentLocation] = useState<{
        latitude: number;
        longitude: number;
    } | null>(null);

    const [fetchPdsmTeam] = useFetchPdsmTeamMutation();
    const user = useAppSelector((state) => state.auth.user);
    const userCode = user?.user_code;

    /** The code used for API calls: prefer the injected one over the logged-in user */
    const effectiveUserCode = targetUserCode ?? userCode;

    const [fetchAllActivities, { data, isLoading }] =
        useFetchAllActivitiesMutation();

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



    useEffect(() => {
        // Skip team fetch entirely when viewing a specific member's activities
        if (isEmbedded) return;

        const loadTeam = async () => {
            const role = user?.role;
            const pdseCode = user?.user_code;

            if (!role || !pdseCode) return;

            try {
                const res = await fetchPdsmTeam({
                    userCode: pdseCode,
                    role,
                    fetchType: "child",
                }).unwrap();

                console.log("TEAM API RESPONSE --->", JSON.stringify(res, null, 2));
                if (res?.success && res?.teamUsers) {

                    const mapToUIFormat = (users: any[]): any[] => {
                        return users.map((u) => ({
                            code: u.teamCode,
                            name: u.teamName,
                            role: u.teamRole,
                            children: u.teamUsers ? mapToUIFormat(u.teamUsers) : [],
                        }));
                    };

                    setTeamUsers(mapToUIFormat(res.teamUsers));
                }
            } catch (e) {
                console.log("Team fetch error", e);
            }
        };

        loadTeam();
    }, []);

    useEffect(() => {
        setUserRole(user?.role || null);
        setPdsmSelfName(user?.name || "Me");
    }, [user]);

    const renderTeam = (users: any[], level = 0) => {
        return users.map((user) => (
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

                {user.children?.length > 0 &&
                    renderTeam(user.children, level + 1)}
            </View>
        ));
    };

    /* ================= DATE RANGE ================= */

    const getCurrentMonthRange = () => {
        const now = new Date();

        const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
            .toISOString()
            .split("T")[0];

        const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
            .toISOString()
            .split("T")[0];

        return { startDate, endDate };
    };

    /* ================= API CALL ================= */

    useEffect(() => {
        if (!effectiveUserCode) return;

        let startDate = "";
        let endDate = "";

        if (!appliedFilters.dateRange) {
            const range = getCurrentMonthRange();
            startDate = range.startDate;
            endDate = range.endDate;
        }
        else if (typeof appliedFilters.dateRange === "string") {
            const range = getDateRangeFromOption(appliedFilters.dateRange);
            startDate = range.startDate;
            endDate = range.endDate;
        }
        else {
            startDate = appliedFilters.dateRange.startDate;
            endDate = appliedFilters.dateRange.endDate;
        }

        fetchAllActivities({
            userCode: effectiveUserCode,
            startDate,
            endDate,
        });
    }, [effectiveUserCode, appliedFilters.dateRange]);

    /* ================= HELPERS ================= */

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

    /* ================= TRANSFORM + MERGE + SORT ================= */

    const findUser = (users: any[], code: string): any => {
        for (const u of users) {
            if (u.code === code) return u;

            if (u.children?.length) {
                const found = findUser(u.children, code);
                if (found) return found;
            }
        }
        return null;
    };


    const getAllChildCodes = (user: any): string[] => {
        let result: string[] = [];

        if (!user) return result;

        // ✅ include self FIRST
        if (user.code) result.push(user.code);

        if (user.children?.length) {
            user.children.forEach((child: any) => {
                result = result.concat(getAllChildCodes(child));
            });
        }

        return result;
    };

    const getUserNameFromTeam = (users: any[], code: string): string => {
        for (const user of users) {
            if (user.code === code) return user.name;

            if (user.children?.length) {
                const found = getUserNameFromTeam(user.children, code);
                if (found) return found;
            }
        }
        return "";
    };

    const activityData: ActivityItem[] = useMemo(() => {
        if (!data) return [];

        const result: ActivityItem[] = [];

        console.log('ALL_ACTIVITIES-->', JSON.stringify(data, null, 2));


        // ORDER
        data.Order?.forEach((item) => {
            result.push({
                id: `order-${item.id}`,
                type: "Order",
                userCode: item.userCode,
                name: getCustomerNameByCode(item?.custCode ?? '') ?? '',
                date: formatDate(item.date),
                time: formatTime(item.time),
                timestamp: getTimestamp(item.date, item.time),
                doneByName: getUserNameFromTeam(teamUsers, item?.userCode ?? ''),
                latitude: item.latitude ?? '',
                longitude: item.longitude ?? '',

            });
        });

        // CHECK-IN
        data.Checkin?.forEach((item, index) => {
            result.push({
                id: `checkin-${index}`,
                type: "Check-In", // ✅ UI match
                userCode: item.userCode,
                name: getCustomerNameByCode(item?.custCode ?? '') ?? '',
                distance: formatDistance(item.farDistance),
                date: formatDate(item.date),
                time: formatTime(item.time),
                timestamp: getTimestamp(item.date, item.time),
                doneByName: getUserNameFromTeam(teamUsers, item?.userCode ?? ''),
                latitude: item.latitude ?? '',
                longitude: item.longitude ?? '',
            });
        });

        // CHECK-OUT
        data.CheckOut?.forEach((item, index) => {
            result.push({
                id: `checkout-${index}`,
                type: "Check-Out", // ✅ UI match
                userCode: item.userCode,
                name: getCustomerNameByCode(item?.custCode ?? '') ?? '',
                distance: formatDistance(item.farDistance),
                date: formatDate(item.date),
                time: formatTime(item.time),
                timestamp: getTimestamp(item.date, item.time),
                doneByName: getUserNameFromTeam(teamUsers, item?.userCode ?? ''),
                latitude: item.latitude ?? '',
                longitude: item.longitude ?? '',
            });
        });

        // DEMO
        data.Demo?.forEach((item, index) => {
            result.push({
                id: `demo-${index}`,
                type: "Demo",
                userCode: item.userCode,
                name: getCustomerNameByCode(item?.custCode ?? '') ?? '',
                date: formatDate(item.date),
                time: formatTime(item.time),
                timestamp: getTimestamp(item.date, item.time),
                doneByName: getUserNameFromTeam(teamUsers, item?.userCode ?? ''),
                latitude: item.latitude ?? '',
                longitude: item.longitude ?? '',
            });
        });

        // ✅ VISIT NOTE (Notes → Visit Note)
        data.Notes?.forEach((item, index) => {
            result.push({
                id: `notes-${index}`,
                type: "Visit Note", // 🔥 FIX
                userCode: item.userCode,
                name: getCustomerNameByCode(item?.custCode ?? '') ?? '',
                date: formatDate(item.date),
                time: formatTime(item.time),
                timestamp: getTimestamp(item.date, item.time),
                doneByName: getUserNameFromTeam(teamUsers, item?.userCode ?? ''),
                latitude: item.latitude ?? '',
                longitude: item.longitude ?? '',
            });
        });

        // ✅ BTL Activity
        data.BTL?.forEach((item, index) => {
            result.push({
                id: `btl-${index}`,
                type: "BTL Activity", // 🔥 FIX
                userCode: item.userCode,
                name: getCustomerNameByCode(item?.custCode ?? '') ?? '',
                date: formatDate(item.date),
                time: formatTime(item.time),
                timestamp: getTimestamp(item.date, item.time),
                doneByName: getUserNameFromTeam(teamUsers, item?.userCode ?? ''),
                latitude: item.latitude ?? '',
                longitude: item.longitude ?? '',
            });
        });

        // SORT
        return result.sort((a, b) => b.timestamp - a.timestamp);
    }, [data]);

    /* ================= FILTER ================= */

    const filteredData = useMemo(() => {
        let result = activityData;

        if (selectedTeamMember === "SELF") {
            result = result.filter(item => item.userCode === userCode);
        }

        else if (selectedTeamMember) {
            result = result.filter(
                item => item.userCode && item.userCode === selectedTeamMember
            );
        }

        // DATE FILTER
        if (appliedFilters.dateRange && typeof appliedFilters.dateRange !== "string") {
            const start = new Date(appliedFilters.dateRange.startDate).getTime();

            const endObj = new Date(appliedFilters.dateRange.endDate);
            endObj.setHours(23, 59, 59, 999);
            const end = endObj.getTime();

            result = result.filter(
                item => item.timestamp >= start && item.timestamp <= end
            );
        }

        // TYPE FILTER
        if (appliedFilters.activityType.length > 0) {
            result = result.filter(item =>
                appliedFilters.activityType.includes(item.type)
            );
        }

        return result;

    }, [activityData, appliedFilters, selectedTeamMember]);

    const activityMapData = useMemo(() => {
        return filteredData
            .filter(item => item.latitude && item.longitude)
            .map(item => ({
                customerCode: item.id, // ✅ required for Marker key
                name: item.name || item.type, // ✅ title
                latitude: item.latitude,
                longitude: item.longitude,
            }));
    }, [filteredData]);


    const formatDateAPI = (date: Date) =>
        date.toISOString().split("T")[0];

    const getDateRangeFromOption = (option: string) => {
        const today = new Date();

        const end = new Date(today);
        end.setHours(23, 59, 59, 999);

        const start = new Date(today);

        switch (option) {
            case "Last Week": {
                const day = today.getDay();
                const lastSunday = new Date(today);
                lastSunday.setDate(today.getDate() - day - 7);

                const lastSaturday = new Date(lastSunday);
                lastSaturday.setDate(lastSunday.getDate() + 6);

                return {
                    startDate: formatDateAPI(lastSunday),
                    endDate: formatDateAPI(lastSaturday),
                };
            }

            case "This Week": {
                const day = today.getDay();
                const startOfWeek = new Date(today);
                startOfWeek.setDate(today.getDate() - day);

                return {
                    startDate: formatDateAPI(startOfWeek),
                    endDate: formatDateAPI(end),
                };
            }

            case "Last 30 days": {
                start.setDate(today.getDate() - 30);
                return {
                    startDate: formatDateAPI(start),
                    endDate: formatDateAPI(end),
                };
            }

            case "Last 60 days": {
                start.setDate(today.getDate() - 60);
                return {
                    startDate: formatDateAPI(start),
                    endDate: formatDateAPI(end),
                };
            }

            default:
                return getCurrentMonthRange();
        }
    };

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

    const getSelectedTeamName = () => {
        if (!selectedTeamMember) return "Entire Team";

        const name = findUserName(teamUsers, selectedTeamMember);
        return name || "Team Member";
    };



    // Render root: SafeAreaView for standalone screen, View when embedded as a tab
    const Root = isEmbedded ? View : SafeAreaView;

    return (
        <Root style={styles.container}>
            {/* Header only shown in standalone mode; parent handles it in embedded mode */}
            {!isEmbedded && <ActivityHeader title="My Activity" />}

            <ActivityFilterBar
                showMap={showMap}
                onToggleMap={setShowMap}
                onOpenDateRange={() => {
                    setShowDateRangeSheet(true);
                    setShowMap(false);
                }}
                onOpenActivityType={() => {
                    setShowActivityTypeSheet(true);
                    setShowMap(false);
                }}
                onOpenTeamFilter={() => {
                    setPendingTeamMember(selectedTeamMember);
                    setShowTeamModal(true);
                }}

                selectedTeamName={getSelectedTeamName()}
            />

            <Text style={styles.month}>Current Month</Text>

            <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 10 }}>

                {/* Date Chip */}
                {appliedFilters.dateRange && (
                    <View style={styles.filterChip}>
                        <Text style={styles.filterText}>
                            {typeof appliedFilters.dateRange === "string"
                                ? appliedFilters.dateRange
                                : "Custom Date"}
                        </Text>
                        <Text
                            style={{ marginLeft: 6 }}
                            onPress={() =>
                                setAppliedFilters((prev) => ({ ...prev, dateRange: null }))
                            }
                        >
                            ✕
                        </Text>
                    </View>
                )}

                {/* Activity Type Chips */}
                {appliedFilters.activityType.map((type) => (
                    <View key={type} style={styles.filterChip}>
                        <Text style={styles.filterText}>{type}</Text>
                        <Text
                            style={{ marginLeft: 6 }}
                            onPress={() => {
                                const updated = appliedFilters.activityType.filter(
                                    (t) => t !== type
                                );

                                setAppliedFilters((prev) => ({
                                    ...prev,
                                    activityType: updated,
                                }));

                                setActivityType(updated);
                            }}
                        >
                            ✕
                        </Text>
                    </View>
                ))}
            </View>

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" />
                    <Text style={styles.loadingText}>Loading activities...</Text>
                </View>
            ) : showMap ? (
                <CustomersMapViewComponent
                    customers={activityMapData}
                    currentLocation={currentLocation}
                />

            ) : (
                <FlatList
                    data={filteredData}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => <ActivityCard item={item} />}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No activities found</Text>
                        </View>
                    }
                />
            )}

            {/* Bottom Sheets */}
            {showDateRangeSheet && (
                <DateRangeBottomSheet
                    visible={showDateRangeSheet}
                    onClose={() => setShowDateRangeSheet(false)}
                    onApply={(value: any) => {
                        if (value === "Custom") {
                            setShowDateRangeSheet(false);
                            setShowCustomDateSheet(true);
                        } else {
                            setAppliedFilters((prev) => ({
                                ...prev,
                                dateRange: value,
                            }));

                            setShowDateRangeSheet(false);
                        }
                    }}
                />
            )}

            {showCustomDateSheet && (
                <CustomDateBottomSheet
                    visible={showCustomDateSheet}
                    onClose={() => setShowCustomDateSheet(false)}
                    onDone={(value) => {
                        setAppliedFilters((prev) => ({
                            ...prev,
                            dateRange: value,
                        }));

                        setShowCustomDateSheet(false);
                    }}
                />
            )}

            {showActivityTypeSheet && (
                <ActivityTypeBottomSheet
                    defaultValue={activityType as any}
                    visible={showActivityTypeSheet}
                    options={MY_ACTIVITY_FILTERS}
                    onClose={() => setShowActivityTypeSheet(false)}
                    onApply={(value: string[]) => {
                        setActivityType(value);

                        setAppliedFilters((prev) => ({
                            ...prev,
                            activityType: value,
                        }));

                        setShowActivityTypeSheet(false);
                    }}
                />
            )}




            {showTeamModal && (
                <EmptyModalComponent
                    visible={showTeamModal}
                    onClose={() => setShowTeamModal(false)}
                >
                    <View style={teamModalStyles.sheet}>

                        {/* ✅ HEADER */}
                        <View style={teamModalStyles.header}>
                            <Text style={teamModalStyles.title}>
                                View Activities By:
                            </Text>

                            <TouchableOpacity onPress={() => setShowTeamModal(false)}>
                                <Ionicons name="close" size={20} color="#1E1E1E" />
                            </TouchableOpacity>
                        </View>

                        {/* ✅ DIVIDER */}
                        <View style={teamModalStyles.divider} />

                        {/* Entire Team */}
                        {/* <TouchableOpacity
                            style={teamModalStyles.optionRow}
                            onPress={() => setPendingTeamMember(null)}
                        >
                            <Ionicons
                                name={
                                    pendingTeamMember === null
                                        ? "radio-button-on"
                                        : "radio-button-off"
                                }
                                size={18}
                                color={pendingTeamMember === null ? "#000" : "#999"}
                                style={{ marginRight: 10 }}
                            />
                            <Text style={teamModalStyles.optionText}>
                                Entire Team
                            </Text>
                        </TouchableOpacity> */}

                        {/* Recursive Team */}
                        {renderTeam(teamUsers)}

                        {/* ✅ DIVIDER */}
                        <View style={teamModalStyles.divider} />

                        {/* APPLY BUTTON */}
                        <TouchableOpacity
                            style={teamModalStyles.applyBtn}
                            onPress={() => {
                                setSelectedTeamMember(pendingTeamMember);
                                setShowTeamModal(false);
                            }}
                        >
                            <Text style={teamModalStyles.applyBtnText}>
                                Apply
                            </Text>
                        </TouchableOpacity>

                    </View>
                </EmptyModalComponent>
            )}
        </Root>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F4F6F8",
        paddingHorizontal: 16,
    },
    month: {
        marginTop: 16,
        marginBottom: 8,
        fontSize: 16,
        fontWeight: "600",
        color: "#444",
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

    filterChip: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
        marginRight: 6,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
    },

    filterText: {
        marginLeft: 4,
        fontSize: 12,
        color: "#000",
    },
});

const teamModalStyles = StyleSheet.create({
    sheet: {
        backgroundColor: "#FFF",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 30,
    },

    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    title: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1E1E1E",
    },

    divider: {
        height: 1,
        backgroundColor: "#EEEEEE",
        marginVertical: 12,
    },

    optionRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
    },

    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: "#CCCCCC",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },

    radioSelected: {
        borderColor: "#1E1E1E",
    },

    radioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: "#1E1E1E",
    },

    optionText: {
        flex: 1,
        fontSize: 15,
        color: "#1E1E1E",
    },

    pdseBadge: {
        backgroundColor: "#FDE8DC",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },

    pdseBadgeText: {
        fontSize: 11,
        color: "#C0541A",
        fontWeight: "500",
    },

    applyBtn: {
        marginTop: 10,
        backgroundColor: "#1E1E1E",
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: "center",
    },

    applyBtnText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "700",
    },
});