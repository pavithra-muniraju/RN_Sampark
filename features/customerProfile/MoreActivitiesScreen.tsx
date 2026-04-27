import appTheme from "@/constants/theme";
import { useAppSelector } from "@/hooks";
import { useFetchSubmittedDetailMutation } from "@/services/campaigns.api";
import { useGetListAllActivityMutation } from "@/services/listAllActivity.api";
import { showError } from "@/utils/toast";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface ActivityItem {
  workflowId: number;
  workflowName: string;
  workflowStartDate: string;
  workflowEndDate: string;
  section: any[];
}

/* -------------------------------------------------------------------------- */

const MoreActivitiesScreen = () => {
  const params = useLocalSearchParams();
  const user = useAppSelector((state) => state?.auth?.user);
  const customerCode = (params.customerCode as string) || "";
  const customerName = (params.customerName as string) || "";

  const [getListAllActivity, { isLoading, data }] = useGetListAllActivityMutation();
  const [fetchSubmittedDetail, { isLoading: isCheckingDetail }] = useFetchSubmittedDetailMutation();

  useEffect(() => {
    const payload = {
      userCode: user?.user_code ?? "",
      customerCode: customerCode,
      source: user?.role,
    };
    getListAllActivity(payload);
  }, []);

  const handleFillForm = async (item: ActivityItem) => {
    try {
      const payload = {
        userCode: user?.user_code ?? "",
        customerCode: customerCode,
        workflowId: item.workflowId,
      };

      const res = await fetchSubmittedDetail(payload).unwrap();

      // Check if BTL activity has already been done (represented by data in answeredOptions or answeredResponseText)
      const hasAnswers =
        res?.answeredOptions?.length > 0 ||
        (res?.answeredResponseText && res.answeredResponseText.trim() !== "") ||
        res?.section?.some((sec: any) =>
          sec?.field?.some(
            (f: any) =>
              f?.answeredOptions?.length > 0 ||
              (f?.answeredResponseText && f.answeredResponseText.trim() !== "")
          )
        );

      if (hasAnswers) {
        showError({
          title: "Activity Done",
          message: "BTL activity has already been done for this user",
        });
        return;
      }

      // If no data, proceed with navigation
      router.push({
        pathname: "/pdse/(stack)/customer-profile/add-activity-screen",
        params: {
          activityData: JSON.stringify(item),
          customerCode: params.customerCode,
          customerName: customerName,
        },
      });
    } catch (error) {
      console.error("Error fetching activity detail:", error);
      showError({
        title: "Error",
        message: "Something went wrong while checking activity status.",
      });
    }
  };

  // Safely derive activities list from API response
  const activities: ActivityItem[] = Array.isArray(data) ? data : [];

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" });
  };

  const renderActivityCard = ({ item }: { item: ActivityItem }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.activityTitle}>{item.workflowName}</Text>
        <TouchableOpacity onPress={() => handleFillForm(item)}>
          <Text style={styles.fillFormText}>Fill Form</Text>
        </TouchableOpacity>
      </View>
      {item.workflowEndDate ? (
        <Text style={styles.deadlineText}>Submit by {formatDate(item.workflowEndDate)}</Text>
      ) : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          {/* <Image
            source={require("../../assets/images/back-arrow.png")}
            style={styles.backIcon}
          /> */}
          <Ionicons name="arrow-back" size={20} color={appTheme.COLORS.color1E1E1E} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>More Activities</Text>
      </View>

      {/* ACTIVITIES LIST */}
      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E} />
        </View>
      ) : activities.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No activities available</Text>
        </View>
      ) : (
        <FlatList
          data={activities}
          keyExtractor={(item) => String(item.workflowId)}
          renderItem={renderActivityCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* LOADING OVERLAY FOR DETAIL FETCH */}
      <Modal visible={isCheckingDetail} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E} />
            <Text style={styles.loadingText}>Checking status...</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default MoreActivitiesScreen;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    paddingTop: 50,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 15,
  },

  backButton: {
    marginRight: 15,
  },

  backIcon: {
    width: 24,
    height: 24,
    tintColor: appTheme.COLORS.color000000,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },

  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyText: {
    fontSize: 15,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },

  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  activityTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    flex: 1,
    marginRight: 10,
  },

  fillFormText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    textDecorationLine: "underline",
    fontWeight: "600",
  },

  deadlineText: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
    marginTop: 4,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingCard: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    padding: 30,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
});
