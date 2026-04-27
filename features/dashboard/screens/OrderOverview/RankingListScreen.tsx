import appTheme from "@/constants/theme";
import FilterButton from "@/features/dashboard/components/FilterButton";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DashboardHeader from "../../components/DashboardHeader";
import RankItem from "../../components/RankItem";

const dummyData = [
  { id: "1", rank: "1st", name: "CAM Chain 23444402..", value: "899 pcs" },
  { id: "2", rank: "2nd", name: "Brake Pad 11223344..", value: "654 pcs" },
  { id: "3", rank: "3rd", name: "1200 AMP Engine", value: "455 pcs" },
  { id: "4", rank: "4th", name: "Wheel Hub Assembly 55667788..", value: "320 pcs" },
  { id: "5", rank: "5th", name: "Fuel Injector 99887766..", value: "310 pcs" },
  { id: "6", rank: "6th", name: "Ignition Coil 22334455..", value: "275 pcs" },
  { id: "7", rank: "7th", name: "Timing Belt 33445566..", value: "246 pcs" },
  { id: "8", rank: "8th", name: "Oil Filter 44556677..", value: "212 pcs" },
  { id: "9", rank: "9th", name: "Starter Motor 55667788..", value: "209 pcs" },
  { id: "10", rank: "10th", name: "Alternator 66778899..", value: "150 pcs" },
];

const RankingListScreen = () => {
  const { title } = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState("MSL");

  const [dateRange, setDateRange] = React.useState('This Month');
  return (
    <SafeAreaView style={styles.safeArea}>
        <DashboardHeader
          title={title as string}
          onBack={() => router.back()}
        />
        <View style={styles.container}>
          <FilterButton selectedValue={dateRange} onChange={setDateRange} />

        <View style={styles.tabRow}>
          {["MSL", "FSL", "CSL"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                activeTab === tab && styles.activeTab,
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab
                    ? styles.activeTabText
                    : styles.inactiveTabText,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* List */}
        <FlatList
          data={dummyData}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 40 }}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <RankItem
                rank={item.rank}
                name={item.name}
                value={item.value}
              />
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
};

export default RankingListScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  container: {
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  /* Tabs */
  tabRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  tab: {
    width: "33%",
    alignItems: "center",
    paddingBottom: 10,
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#1E1E1E",
  },
  tabText: {
    fontSize: 16,
  },
  activeTabText: {
    fontWeight: "700",
    color: "#1E1E1E",
  },
  inactiveTabText: {
    fontWeight: "400",
    color: "#545454",
  },

  /* Rank Card Wrapper */
  cardWrapper: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    marginBottom: 12,
  },
});