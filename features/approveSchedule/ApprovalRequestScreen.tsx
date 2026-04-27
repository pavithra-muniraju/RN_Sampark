import CustomDateBottomSheet from "@/components/mobile/BottomSheetComponent/CustomDateBottomSheet";
import DateRangeBottomSheet from "@/components/mobile/BottomSheetComponent/DateRangeBottomSheet";
import FilterChip from "@/components/mobile/FilterChip";
import appTheme from "@/constants/theme";
import { getPdseCode, getRole } from "@/services/authStorage.native";
import { useFetchPdsmApprovalsMutation } from "@/services/fetchApprovals";
import { useFetchPdsmTeamMutation } from "@/services/fetchPdsmTeam";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CreateScheduleHeader from "../createSchedule/components/CreateScheduleHeader";
import ApprovalCard from "./components/ApprovalCard";
import ApprovalFilters from "./components/ApprovalFilters";
import ApprovalSectionHeader from "./components/ApprovalSectionHeader";
import ApprovalStatusBottomSheet from "./components/ApprovalStatusBottomSheet";
import ApprovalTabs from "./components/ApprovalTabs";
import ApprovalTypeBottomSheet from "./components/ApprovalTypeBottomSheet";

interface TeamMember {
  teamCode: string | null;
  teamName: string | null;
  teamRole: string;
}

type DateRange =
  | string
  | {
    startDate: Date;
    endDate: Date;
  }
  | null;

/* ---------------- DATE PARSER ---------------- */

const parseApprovalDate = (dateKey: string, year: number) => {
  const day = parseInt(dateKey.replace(/[^\d]/g, ""), 10);
  const monthName = dateKey.replace(/[0-9]/g, "");

  const months: Record<string, number> = {
    January: 0,
    February: 1,
    March: 2,
    April: 3,
    May: 4,
    June: 5,
    July: 6,
    August: 7,
    September: 8,
    October: 9,
    November: 10,
    December: 11,
  };

  return new Date(year, months[monthName], day);
};

export default function ApprovalRequestScreen() {
  const [tab, setTab] = useState("received");

  const [team, setTeam] = useState<TeamMember[]>([]);
  const [approvals, setApprovals] = useState<Record<string, any>>({});
  const [overallStatus, setOverallStatus] = useState("");

  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const [dateRange, setDateRange] = useState<DateRange>(null);

  const [showApprovalTypeSheet, setShowApprovalTypeSheet] = useState(false);
  const [showApprovalStatusSheet, setShowApprovalStatusSheet] = useState(false);
  const [showDateRangeSheet, setShowDateRangeSheet] = useState(false);
  const [showCustomDateSheet, setShowCustomDateSheet] = useState(false);

  const [fetchPdsmApprovals] = useFetchPdsmApprovalsMutation();
  const [fetchPdsmTeam, { isLoading }] = useFetchPdsmTeamMutation();

  /* ---------------- TEAM API ---------------- */

  const getPdsmTeam = async () => {
    try {
      const pdseCode = await getPdseCode();
      const role = await getRole();

      const res = await fetchPdsmTeam({
        userCode: pdseCode,
        role,
        fetchType: "child",
      }).unwrap();

      const flattenTeam = (users: any[]): any[] => {
        let result: any[] = [];

        users.forEach((user) => {
          result.push({
            teamCode: user.teamCode,
            teamName: user.teamName,
            teamRole: user.teamRole,
          });

          if (user.teamUsers?.length) {
            result = result.concat(flattenTeam(user.teamUsers));
          }
        });

        return result;
      };

      if (res?.success) {
        const normalizedTeam = flattenTeam(res.teamUsers || []);
        console.log("FULL TEAM--", normalizedTeam);
        setTeam(normalizedTeam);
      }
    } catch (error) {
      console.log("TEAM ERROR:", error);
    }
  };

  /* ---------------- APPROVAL API ---------------- */

  const getApprovals = async () => {
    try {
      const res = await fetchPdsmApprovals({
        userCode: await getPdseCode(),
        month: new Date().getMonth() + 1,
      }).unwrap();

      if (res?.success) {
        console.log('HGPD APPR--', JSON.stringify(res.approvals, null, 2));

        setApprovals(res.approvals || {});
        setOverallStatus(res.overallStatus);
      }
    } catch (e) {
      console.log("Approval fetch error", e);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getPdsmTeam();
      getApprovals();
    }, [])
  );

  /* ---------------- BUILD CARDS ---------------- */

  const DATA = useMemo(() => {
    // ✅ If Sent tab → no data yet
    if (tab === "sent") return [];

    const cards: any[] = [];
    let id = 1;

    let start: number | null = null;
    let end: number | null = null;

    if (dateRange && typeof dateRange === "object") {
      start = new Date(dateRange.startDate).setHours(0, 0, 0, 0);
      end = new Date(dateRange.endDate).setHours(23, 59, 59, 999);
    }

    const year =
      dateRange && typeof dateRange === "object"
        ? new Date(dateRange.startDate).getFullYear()
        : new Date().getFullYear();

    Object.entries(approvals).forEach(([empCode, empData]: any) => {
      const member = team.find((t) => t.teamCode === empCode);

      const name = member?.teamName || empCode;
      const role = member?.teamRole || "UNKNOWN";


      const pdseOverallStatus = empData?.overallStatus || "pending";

      const months = new Set<string>();
      let hasMatchingDate = false;

      Object.entries(empData).forEach(([key]: any) => {
        if (key === "overallStatus") return;

        const parsedDate = parseApprovalDate(key, year).getTime();

        if (start !== null && end !== null) {
          if (parsedDate < start || parsedDate > end) return;
        }

        hasMatchingDate = true;

        const month = key.replace(/[0-9]/g, "");
        months.add(month);
      });

      if (!hasMatchingDate) return;

      months.forEach((month) => {
        cards.push({
          id: String(id++),
          title: "Schedule Modification",
          // name: member.teamName,
          // role: member.teamRole,
          name,
          role,
          empCode,
          status: pdseOverallStatus,
          description: "Modified For:",
          month,
          type: "schedule",
        });
      });
    });

    if (!statusFilter) return cards;

    return cards.filter(
      (card) => card.status?.toLowerCase() === statusFilter.toLowerCase()
    );

  }, [approvals, team, statusFilter, dateRange, tab]);

  /* ---------------- FILTER APPROVALS ---------------- */

  const filterApprovals = (
    approvals: Record<string, any>,
    empCode: string,
    month: string
  ) => {
    const empApprovals = approvals?.[empCode] || {};
    const filtered: Record<string, any> = {};

    Object.entries(empApprovals).forEach(([key, value]) => {

      if (key === "overallStatus") return; // 🚨 skip status

      if (key.endsWith(month)) {
        filtered[key] = value;
      }

    });

    return filtered;
  };
  /* ---------------- RENDER ---------------- */

  const renderItem = ({ item }: any) => {
    const filteredApprovals = filterApprovals(
      approvals,
      item.empCode,
      item.month
    );

    return (
      <ApprovalCard
        data={item}
        approvals={filteredApprovals}
        teamName={item.name}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <CreateScheduleHeader title="Approvals" />

      <ApprovalTabs tab={tab} setTab={setTab} />

      <ApprovalFilters
        onStatusPress={() => setShowApprovalStatusSheet(true)}
        onTypePress={() => setShowApprovalTypeSheet(true)}
        onDatePress={() => setShowDateRangeSheet(true)}
      />

      {(dateRange || statusFilter) && (
        <View style={styles.appliedFiltersContainer}>
          {dateRange && (
            <FilterChip
              label={typeof dateRange === "string" ? dateRange : "Custom Date"}
              onRemove={() => setDateRange(null)}
            />
          )}

          {statusFilter && (
            <FilterChip
              label={statusFilter}
              onRemove={() => setStatusFilter(null)}
            />
          )}
        </View>
      )}

      <FlatList
        data={DATA}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          !isLoading && DATA.length > 0 ? (
            <ApprovalSectionHeader title="This Month" />
          ) : null
        }
        ListEmptyComponent={() => {
          if (isLoading) {
            return (
              <View style={styles.emptyContainer}>
                <ActivityIndicator size="large" color="#000" />
              </View>
            );
          }

          return (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {tab === "sent"
                  ? "No sent approvals yet"
                  : "No approvals found"}
              </Text>
            </View>
          );
        }}

        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 40, flexGrow: 1 }}
      />

      {/* STATUS SHEET */}
      <ApprovalStatusBottomSheet
        visible={showApprovalStatusSheet}
        onClose={() => setShowApprovalStatusSheet(false)}
        onApply={(status: string) => {
          setStatusFilter(status.toLowerCase());
          setShowApprovalStatusSheet(false);
        }}
      />

      {/* TYPE SHEET */}
      <ApprovalTypeBottomSheet
        visible={showApprovalTypeSheet}
        onClose={() => setShowApprovalTypeSheet(false)}
        onApply={() => console.log("type")}
      />

      {/* DATE RANGE */}
      {showDateRangeSheet && (
        <DateRangeBottomSheet
          visible={showDateRangeSheet}
          onClose={() => setShowDateRangeSheet(false)}
          onApply={(value) => {
            if (value === "Custom") {
              setShowDateRangeSheet(false);
              setShowCustomDateSheet(true);
            } else {
              setDateRange(value);
              setShowDateRangeSheet(false);
            }
          }}
        />
      )}

      {/* CUSTOM DATE */}
      {showCustomDateSheet && (
        <CustomDateBottomSheet
          visible={showCustomDateSheet}
          onClose={() => setShowCustomDateSheet(false)}
          onDone={(value: any) => {
            setDateRange(value);
            setShowCustomDateSheet(false);
          }}
          allowFutureDates={true}
        />
      )}
    </SafeAreaView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 120,
  },
  emptyText: {
    fontSize: 16,
    color: "#8A8A8A",
  },
  appliedFiltersContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 5,
  },
});