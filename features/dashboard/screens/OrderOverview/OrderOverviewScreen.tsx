
import OrderSummaryScreen from "@/app/(mobile)/pdse/(stack)/dashboard/screens/order-overview/order-summary-screen";
import appTheme from "@/constants/theme";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DashboardHeader from "../../components/DashboardHeader";

type OrderTab = "summary" | "trends"

const OrderOverviewScreen = () => {
  const activeTab: OrderTab = 'summary';
  const { targetUserCode } = useLocalSearchParams<{ targetUserCode?: string }>();

  return (
    <SafeAreaView style={styles.safeArea}>
      <DashboardHeader
        title="Orders Overview"
        onBack={() => router.back()}
      />
      <View style={styles.container}>
        {/* Tabs */}
        <View style={{ backgroundColor: '#F4F8FC', flex: 1, paddingHorizontal: 16 }}>
          {activeTab === "summary" && <OrderSummaryScreen targetUserCode={targetUserCode} />}
          {/* {/* Suggestion =* {activeTab === "trends" && <OrderTrendsScreen />}/} */}
        </View>

      </View>
    </SafeAreaView>
  );
};

export default OrderOverviewScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC
  },

  /* Tabs */
  tabContainer: {
    flexDirection: "row",
    marginTop: 12,
  },
  tab: {
    width: "50%",
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 8,
    paddingLeft: 8,
    alignItems: 'center'
  },
  activeTab: {
    borderBottomWidth: 4,
    borderBottomColor: "#1E1E1E",
  },
  tabText: {
    fontFamily: "Archivo",
    fontSize: 16,
    lineHeight: 16,
  },
  activeTabText: {
    fontWeight: "700",
    color: "#1E1E1E",
  },
  inactiveTabText: {
    fontWeight: "400",
    color: "#545454",
  },
});
