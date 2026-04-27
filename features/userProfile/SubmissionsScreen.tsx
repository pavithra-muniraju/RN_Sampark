import { getCustomerNameByCode } from "@/db/customersRepo";
import { useAppSelector } from "@/hooks";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import appTheme from "../../constants/theme";
import { moderateScale } from "../../utils/responsive";

const SubmissionsScreen = () => {
  const { activityTitle, customerData, workflowId } = useLocalSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const user = useAppSelector((state: any) => state.auth.user);
  const userRole = user?.role || "PDSE";

  const enrichedCustomerData = useMemo(() => {
    try {
      const parsed = customerData ? JSON.parse(customerData as string) : [];
      return parsed.map((item: any) => {
        const localName = getCustomerNameByCode(item.customerCode);
        return {
          ...item,
          customerName: localName || item.customerName || "Unknown"
        };
      });
    } catch (e) {
      console.error("Failed to parse customerData", e);
      return [];
    }
  }, [customerData]);

  const filteredData = useMemo(() => {
    return enrichedCustomerData.filter((item: any) =>
      (item.customerName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.customerCode || "").toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [enrichedCustomerData, searchQuery]);

  /**
   * Formats API date "2026-03-30T10:01:57" to "10:01 AM, 30 Mar 2026"
   */
  const formatDateStr = (dateStr: string) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);

    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours || 12; // the hour '0' should be '12'
    const strMinutes = minutes < 10 ? '0' + minutes : minutes;

    const day = date.getDate();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${hours}:${strMinutes} ${ampm}, ${day} ${month} ${year}`;
  };

  const handleCardPress = (item: any) => {
    const routeBase =
      userRole === "PDSM" || userRole === "HGPD"
        ? "/pdsm/(stack)"
        : "/pdse/(stack)";
    router.push({
      pathname: `${routeBase}/user-profile/view-submission-form-screen` as any,
      params: {
        customerName:    item.customerName || "Customer",
        customerCode:    item.customerCode || "",
        reportedOn:      formatDateStr(item.reportedOn),
        workerName:      item.workerName   || "",
        customerAddress: item.customerAddress || "",
        role:            user?.role || "Mechanic",
        workflowId:      workflowId || "1",
      },
    });
  };

  const renderSubmissionCard = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={() => handleCardPress(item)}>
      <View style={styles.placeholderImg}>
        <MaterialCommunityIcons name="account" size={30} color={appTheme.COLORS.colorA9B1BB} />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.customerName}>{item.customerName}</Text>
        <Text style={styles.cardDetail}>Customer Code: {item.customerCode}</Text>
        <Text style={styles.cardDetail}>Reported On: {formatDateStr(item.reportedOn)}</Text>
      </View>
      <Feather name="chevron-right" size={20} color={appTheme.COLORS.color545454} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#EAF2FA" />

      {/* HEADER SECTION WITH LIGHT BLUE BACKGROUND */}
      <View style={styles.topSection}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={appTheme.COLORS.color1E1E1E} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>All Submissions</Text>
        </View>

        <View style={styles.activityBanner}>
          <View style={styles.activityInfo}>
            <Text style={styles.activityTitle}>{activityTitle || "BTL Activity"}</Text>
            <Text style={styles.activityDesc}>Building A Customer Brand Relationship</Text>
          </View>
          <TouchableOpacity style={styles.summaryBtn}>
            <MaterialCommunityIcons name="file-document-outline" size={20} color={appTheme.COLORS.color1E1E1E} />
            <Text style={styles.summaryText}>Summary Report</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {/* SEARCH & FILTER BAR */}
        <View style={styles.searchFilterRow}>
          <View style={styles.searchContainer}>
            <Feather name="search" size={18} color={appTheme.COLORS.colorA9B1BB} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search customer code"
              placeholderTextColor={appTheme.COLORS.colorA9B1BB}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity style={styles.filterBtn}>
            <Text style={styles.filterText}>Filters</Text>
            <MaterialCommunityIcons name="filter-variant" size={18} color={appTheme.COLORS.color1E1E1E} />
          </TouchableOpacity>
        </View>

        {/* LIST */}
        <FlatList
          data={filteredData}
          keyExtractor={(item, index) => item.reportId || String(index)}
          renderItem={renderSubmissionCard}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No submissions found</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
};

export default SubmissionsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  topSection: {
    backgroundColor: "#EAF2FA", // Light blue as per image
    paddingBottom: moderateScale(24),
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(14),
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    marginLeft: moderateScale(12),
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  activityBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: moderateScale(20),
    marginTop: moderateScale(10),
  },
  activityInfo: {
    flex: 1,
    marginRight: 10,
  },
  activityTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  activityDesc: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    marginTop: 4,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  summaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  summaryText: {
    fontSize: 13,
    color: appTheme.COLORS.color1E1E1E,
    textDecorationLine: "underline",
    marginLeft: 4,
    fontWeight: "600",
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  content: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
    marginTop: moderateScale(20),
  },
  searchFilterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: moderateScale(20),
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFAFAFA,
    borderRadius: 12,
    paddingHorizontal: moderateScale(12),
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    height: 48,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFAFAFA,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 48,
  },
  filterText: {
    fontSize: 14,
    marginRight: 6,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },
  listContainer: {
    paddingBottom: 40,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 14,
    padding: moderateScale(12),
    marginBottom: moderateScale(12),
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  placeholderImg: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    marginLeft: moderateScale(12),
  },
  customerName: {
    fontSize: 16,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  cardDetail: {
    fontSize: 12,
    color: appTheme.COLORS.color8C8C8C,
    marginTop: 2,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: appTheme.COLORS.colorA9B1BB,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
});
