import { useAppSelector } from "@/hooks";
import { useFetchSubmissionDataMutation } from "@/services/campaigns.api";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  LayoutAnimation,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import appTheme from "../../constants/theme";
import { moderateScale } from "../../utils/responsive";

/* -------------------------------------------------------------------------- */
/*                                   CONFIG                                   */
/* -------------------------------------------------------------------------- */

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* -------------------------------------------------------------------------- */
/*                                    TYPES                                   */
/* -------------------------------------------------------------------------- */

type CampaignStatus = "Active" | "Upcoming" | "Ended";

interface CampaignStats {
  customersTargeted: number;
  submittedBy: number;
  totalSubmissions: number;
}

interface CustomerData {
  customerCode: string;
  customerName?: string;
  reportedOn: string;
  reportId: string;
}

interface CampaignData {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: string; // From API
  stats: CampaignStats;
  customerData: CustomerData[];
}

/* -------------------------------------------------------------------------- */
/*                                  UTILITIES                                 */
/* -------------------------------------------------------------------------- */

/**
 * Determines campaign status based on dates.
 */
const getCampaignStatus = (startDateStr: string, endDateStr: string): CampaignStatus => {
  const now = new Date();
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);

  // Set hours to zero for accurate date comparison
  now.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  if (now < start) return "Upcoming";
  if (now > end) return "Ended";
  return "Active";
};

/**
 * Formats date into "20th Mar'26" format.
 */
const formatDate = (dateStr: string): string => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const day = date.getDate();
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = monthNames[date.getMonth()];
  const year = String(date.getFullYear()).slice(-2);

  const getDaySuffix = (d: number) => {
    if (d > 3 && d < 21) return "th";
    switch (d % 10) {
      case 1: return "st";
      case 2: return "nd";
      case 3: return "rd";
      default: return "th";
    }
  };

  return `${day}${getDaySuffix(day)} ${month}'${year}`;
};

/* -------------------------------------------------------------------------- */
/*                                COMPONENTS                                  */
/* -------------------------------------------------------------------------- */

const StatRow = ({ label, value }: { label: string; value: string | number }) => (
  <View style={styles.statRow}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const CampaignCard = memo(({ item, userRole }: { item: CampaignData; userRole: string }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const status = getCampaignStatus(item.startDate, item.endDate);
  const isActive = status === "Active";

  const toggleExpand = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded((prev) => !prev);
  }, []);

  // Shared UI logic for badges
  const badgeStyles = useMemo(() => {
    const configs: Record<CampaignStatus, { bg: string; text: string }> = {
      Active: { bg: appTheme.COLORS.colorE7FFEE || "#E7FFEE", text: appTheme.COLORS.color09AE35 || "#09AE35" },
      Upcoming: { bg: "#FFF7E7", text: "#FFA412" },
      Ended: { bg: appTheme.COLORS.colorFFE9E9 || "#FFE9E9", text: appTheme.COLORS.colorE23636 || "#E23636" },
    };
    return configs[status] || configs.Active;
  }, [status]);

  const handleViewPress = () => {
    const routeBase = userRole === "PDSE" ? "/pdse/(stack)" : "/pdsm/(stack)";
    router.push({
      pathname: `${routeBase}/user-profile/submissions-screen` as any,
      params: {
        activityTitle: item.name,
        customerData: JSON.stringify(item.customerData)
      },
    });
  };

  const subTitle = useMemo(() => {
    if (status === "Upcoming") return `Starts from ${formatDate(item.startDate)}`;
    const label = status === "Ended" ? "Ended on" : "End Date:";
    return `${label} ${formatDate(item.endDate)}`;
  }, [status, item.startDate, item.endDate]);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.titleSection}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardSubTitle}>{subTitle}</Text>
        </View>

        <View style={styles.actionsSection}>
          {isActive && (
            <TouchableOpacity style={styles.viewLink} onPress={handleViewPress} activeOpacity={0.6}>
              <Text style={styles.viewLinkText}>View</Text>
            </TouchableOpacity>
          )}
          {/* <View style={[styles.statusBadge, { backgroundColor: badgeStyles.bg }]}>
            <Text style={[styles.statusBadgeText, { color: badgeStyles.text }]}>{status}</Text>
          </View> */}
        </View>
      </View>

      {isActive && (
        <View style={styles.expandableArea}>
          {isExpanded && (
            <View style={styles.statsContainer}>
              <View style={styles.divider} />
              <Text style={styles.statsTitle}>Basic Overview</Text>
              <StatRow label="No of customers targeted" value={item.stats.customersTargeted} />
              <StatRow label="Total Submissions" value={item.stats.totalSubmissions} />
            </View>
          )}

          <TouchableOpacity style={styles.expandTrigger} onPress={toggleExpand} activeOpacity={0.7}>
            <Text style={styles.expandTriggerText}>{isExpanded ? "Hide Stats" : "View Stats"}</Text>
            <Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={18} color={appTheme.COLORS.color545454} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
});

/* -------------------------------------------------------------------------- */
/*                                MAIN SCREEN                                 */
/* -------------------------------------------------------------------------- */

const CampaignsScreen = () => {
  const user = useAppSelector((state: any) => state.auth.user);
  const userRole = user?.role || "PDSE";
  const userCode = user?.user_code || "106";

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"Active" | "Inactive">("Active");

  const [fetchCampaigns, { data: campaignsData, isLoading, isError }] = useFetchSubmissionDataMutation();

  useEffect(() => {
    fetchCampaigns({
      userCode: userCode,
      source: userRole
    });
  }, [fetchCampaigns, userCode, userRole]);

  // Memoized filtered data to prevents redundant calculations on re-renders
  const filteredCampaigns = useMemo(() => {
    if (!campaignsData) return [];
    return campaignsData.filter((item) => {
      const status = getCampaignStatus(item.startDate, item.endDate);
      const matchesTab = activeTab === "Active" ? status === "Active" : (status === "Upcoming" || status === "Ended");
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [campaignsData, searchQuery, activeTab]);

  const renderItem = useCallback(({ item }: { item: CampaignData }) => (
    <CampaignCard item={item} userRole={userRole} />
  ), [userRole]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E || "#1E1E1E"} />
          <Text style={styles.loadingText}>Fetching campaigns...</Text>
        </View>
      );
    }
    if (isError) {
      return (
        <View style={styles.emptyView}>
          <Text style={styles.emptyMsg}>Error loading campaigns. Please try again.</Text>
          <TouchableOpacity onPress={() => fetchCampaigns({ userCode, source: userRole })} style={{ marginTop: 10 }}>
            <Text style={{ color: appTheme.COLORS.color1E1E1E || "#1E1E1E", fontWeight: '700', textDecorationLine: 'underline' }}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return (
      <FlatList
        data={filteredCampaigns}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyMsg}>No campaigns found</Text>
          </View>
        }
        refreshing={isLoading}
        onRefresh={() => fetchCampaigns({ userCode, source: userRole })}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="arrow-back" size={24} color={appTheme.COLORS.color1E1E1E} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Campaigns</Text>
      </View>

      <View style={styles.container}>
        {/* SEARCH BAR */}
        <View style={styles.searchBox}>
          <Feather name="search" size={20} color={appTheme.COLORS.colorA9B1BB} />
          <TextInput
            style={styles.searchField}
            placeholder="Search activity"
            placeholderTextColor={appTheme.COLORS.colorA9B1BB}
            clearButtonMode="while-editing"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* TAB FILTERS */}
        <View style={styles.tabsRow}>
          {(["Active", "Inactive"] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabBtnText, activeTab === tab && styles.tabBtnTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.noteLabel}>Note: Execute these activities at specific customers</Text>

        {renderContent()}
      </View>
    </SafeAreaView>
  );
};

export default memo(CampaignsScreen);

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    paddingHorizontal: moderateScale(16),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(14),
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    zIndex: 10,
    // Subtle shadow for header
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
      android: { elevation: 3 },
    }),
  },
  backBtn: { padding: 4 },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    marginLeft: moderateScale(12),
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 12,
    paddingHorizontal: moderateScale(12),
    marginTop: moderateScale(16),
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    height: 52,
  },
  searchField: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  tabsRow: {
    flexDirection: "row",
    marginTop: moderateScale(18),
    marginBottom: moderateScale(14),
  },
  tabBtn: {
    paddingVertical: 8,
    paddingHorizontal: 22,
    borderRadius: 8,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    marginRight: 12,
  },
  tabBtnActive: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
  },
  tabBtnText: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    fontWeight: "500",
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },
  tabBtnTextActive: {
    color: appTheme.COLORS.colorFFFFFF,
  },
  noteLabel: {
    fontSize: 13,
    color: appTheme.COLORS.color8C8C8C,
    marginBottom: moderateScale(16),
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
    fontStyle: "italic",
  },
  listContent: {
    paddingBottom: moderateScale(40),
  },
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 16,
    padding: moderateScale(16),
    marginBottom: moderateScale(16),
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
      android: { elevation: 4 },
    }),
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleSection: { flex: 1 },
  actionsSection: { alignItems: "flex-end" },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  cardSubTitle: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    marginTop: 6,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
    lineHeight: 18,
  },
  viewLink: { marginBottom: 8 },
  viewLinkText: {
    fontSize: 13,
    color: appTheme.COLORS.color1E1E1E,
    textDecorationLine: "underline",
    fontWeight: "700",
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    textTransform: "capitalize",
  },
  expandableArea: { marginTop: 10 },
  expandTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: appTheme.COLORS.colorF4F8FC,
  },
  expandTriggerText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    marginRight: 6,
    fontWeight: "600",
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  statsContainer: {
    marginTop: 10,
    backgroundColor: appTheme.COLORS.colorFAFAFA,
    padding: 12,
    borderRadius: 10,
  },
  divider: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    marginBottom: 12,
  },
  statsTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    marginBottom: 12,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },
  emptyView: { alignItems: "center", marginTop: 60 },
  emptyMsg: {
    fontSize: 16,
    color: appTheme.COLORS.colorA9B1BB,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
});
