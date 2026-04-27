import ActivityTypeBottomSheet from "@/components/mobile/BottomSheetComponent/ActivityTypeBottomSheet";
import CustomDateBottomSheet from "@/components/mobile/BottomSheetComponent/CustomDateBottomSheet";
import DateRangeBottomSheet from "@/components/mobile/BottomSheetComponent/DateRangeBottomSheet";
import appTheme from "@/constants/theme";
import ActivityCard from "@/features/userProfile/components/ActivityCard";
import { useAppSelector } from "@/hooks";

import { ActivityItem, transformActivityData, useFetchAllActivitiesMutation } from "@/services/activitiesApi";
import { getPdseCodeSync } from "@/services/authStorage";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import FilterChip from "./FilterChip";



type DateRangeType =
  | string
  | { startDate: string; endDate: string }
  | null;


interface Props {
  customerCode: string;
  customerName: string;
}

export default function ActivitiesTab({ customerCode, customerName }: Readonly<Props>) {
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

  const user = useAppSelector((state) => state.auth.user);
  const userCode = user?.user_code ?? getPdseCodeSync();

  const [fetchAllActivities, { data, isLoading }] = useFetchAllActivitiesMutation();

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

  const formatDateAPI = (date: Date) => date.toISOString().split("T")[0];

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
        return { startDate: formatDateAPI(start), endDate: formatDateAPI(end) };
      }
      case "Last 60 days": {
        start.setDate(today.getDate() - 60);
        return { startDate: formatDateAPI(start), endDate: formatDateAPI(end) };
      }
      default:
        return getCurrentMonthRange();
    }
  };

  /* ================= API CALL ================= */

  useEffect(() => {
    if (!userCode || !customerCode) return;

    let startDate = "";
    let endDate = "";

    if (!appliedFilters.dateRange) {
      const range = getCurrentMonthRange();
      startDate = range.startDate;
      endDate = range.endDate;
    } else if (typeof appliedFilters.dateRange === "string") {
      const range = getDateRangeFromOption(appliedFilters.dateRange);
      startDate = range.startDate;
      endDate = range.endDate;
    } else {
      startDate = appliedFilters.dateRange.startDate;
      endDate = appliedFilters.dateRange.endDate;
    }

    fetchAllActivities({
      userCode,
      startDate,
      endDate,
      customerCode,
    });
  }, [userCode, customerCode, appliedFilters.dateRange]);



  /* ================= TRANSFORM + MERGE + SORT ================= */

  const activityData: ActivityItem[] = useMemo(() => {
    return transformActivityData(data as any, customerName, customerCode);
  }, [data, customerName, customerCode]);

  const filteredData = useMemo(() => {
    let result = activityData;
    if (appliedFilters.activityType.length > 0) {
      result = result.filter((item) =>
        appliedFilters.activityType.includes(item.type)
      );
    }
    return result;
  }, [activityData, appliedFilters.activityType]);

  const groupedActivities = useMemo(() => {
    return filteredData.reduce((acc: any, act) => {
      const dateObj = new Date(act.timestamp);
      const key = dateObj.toLocaleString("default", {
        month: "long",
        year: "numeric",
      });
      if (!acc[key]) acc[key] = [];
      acc[key].push(act);
      return acc;
    }, {});
  }, [filteredData]);

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Activities History</Text>

        {/* FILTER CHIPS */}
        {(appliedFilters.dateRange || appliedFilters.activityType.length > 0) && (
          <View style={styles.appliedFiltersContainer}>
            {appliedFilters.dateRange && (
              <FilterChip
                label={
                  typeof appliedFilters.dateRange === "string"
                    ? appliedFilters.dateRange
                    : "Custom Date"
                }
                onRemove={() =>
                  setAppliedFilters((prev) => ({ ...prev, dateRange: null }))
                }
              />
            )}

            {appliedFilters.activityType.map((type) => (
              <FilterChip
                key={type}
                label={type}
                onRemove={() => {
                  const updated = appliedFilters.activityType.filter(
                    (t) => t !== type
                  );
                  setAppliedFilters((prev) => ({
                    ...prev,
                    activityType: updated,
                  }));
                  setActivityType(updated);
                }}
              />
            ))}
          </View>
        )}

        {/* FILTER BUTTONS */}
        <View style={styles.filtersGrid}>
          {!appliedFilters.dateRange && (
            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setShowDateRangeSheet(true)}
            >
              <Text style={styles.filterText}>Date Range</Text>
              <Image
                source={require("../../assets/images/calendar.png")}
                style={styles.icon}
              />
            </TouchableOpacity>
          )}

          {activityType.length === 0 && (
            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setShowActivityTypeSheet(true)}
            >
              <Text style={styles.filterText}>Activity Type</Text>
              <Image
                source={require("../../assets/images/arrow-down2.png")}
                style={styles.icon}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* LIST */}
      {(() => {
        if (isLoading) {
          return (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={appTheme.COLORS.colorF03726} />
              <Text style={styles.loadingText}>Loading activities...</Text>
            </View>
          );
        }

        if (Object.keys(groupedActivities).length === 0) {
          return <Text style={styles.emptyText}>No activities found</Text>;
        }

        return (
          <View style={{ paddingBottom: 20 }}>
            {Object.entries(groupedActivities).map(([month, activities]: any) => (
              <View key={month}>
                <Text style={styles.monthTitle}>{month}</Text>
                {activities.map((act: any) => (
                  <View key={act.id} style={{ marginHorizontal: 20 }}>
                    <ActivityCard item={act} from={'customerProfile'} />
                  </View>
                ))}
              </View>
            ))}
          </View>
        );
      })()}

      {/* BOTTOM SHEETS */}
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
          visible={showActivityTypeSheet}
          options={[
            "BTL Activity",
            "Product Feedback Form",
            "Check-In",
            "Check-Out",
            "Demo",
          ]}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    marginHorizontal: 20,
    marginTop: 15,
  },
  title: {
    fontSize: 18,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "500",
  },
  filtersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
    marginBottom: 5,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 10,
    marginBottom: 8,
  },
  filterText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
  },
  icon: {
    width: 16,
    height: 16,
    marginLeft: 5,
  },
  monthTitle: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
    fontSize: 14,
    fontWeight: "700",
    color: appTheme.COLORS.color545454,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 30,
    color: appTheme.COLORS.color545454,
  },
  appliedFiltersContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
    marginBottom: 10,
  },
  loadingContainer: {
    marginTop: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 10,
    color: appTheme.COLORS.color545454,
  },
});