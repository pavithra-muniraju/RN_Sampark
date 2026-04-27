import DashboardCard from "@/features/dashboard/components/DashboardCard";
import { router } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import RankItem from "./RankItem";

interface Props {
  title: string;
  subtitle: string;
  showTabs?: boolean;
}

const tabList = ["MSL", "FSL", "CSL"];

const RankedListCard = ({
  title,
  subtitle,
  showTabs = true,
}: Props) => {
  const [activeTab, setActiveTab] = useState(tabList[0]);

  return (
    <DashboardCard>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/pdse/(stack)/dashboard/screens/order-overview/ranking-list-screen",
              params: { title },
            })
          }
        >
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>

      {showTabs && (
        <View style={styles.tabsRow}>
          {tabList.map((tab) => (
            <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tab, activeTab === tab && styles.activeTab]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={{ marginTop: 12, gap: 12 }}>
        <RankItem rank="1st" name="CAM Chain 23444402.." value="899 pcs" />
        <RankItem rank="2nd" name="Engine 12300 AMP" value="654 pcs" />
        <RankItem rank="3rd" name="Brake Pad AA998765.." value="455 pcs" />
      </View>
    </DashboardCard>
  );
};

export default RankedListCard;

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E1E",
  },
  subtitle: {
    fontSize: 13,
    color: "#545454",
    marginTop: 4,
  },
  viewAll: {
    textDecorationLine: "underline",
    fontSize: 14,
    color: "#1E1E1E",
  },
  tabsRow: {
    flexDirection: "row",
    marginTop: 12,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
    paddingBottom: 6,
    // gap: 24,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  activeTab: {
    fontWeight: "700",
    color: "#1E1E1E",
    borderBottomWidth: 3,
    borderBottomColor: "#1E1E1E",
  },
  tab: {
    fontWeight: "400",
    color: "#545454",
    paddingHorizontal: 16,
    paddingBottom: 4,

  },
});