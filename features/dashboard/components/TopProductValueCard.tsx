
import DashboardCard from "@/features/dashboard/components/DashboardCard";
import DonutChart from "@/features/dashboard/components/DonutChart";
import { COLORS } from "@/features/dashboard/constants";
import { StyleSheet, Text, View } from "react-native";

const TopProductValueCard = () => {
  return (
    <DashboardCard>
      <Text style={styles.title}>Top Product Value</Text>
      <Text style={styles.subtitle}>Most Sold Products</Text>

      <View style={styles.chartRow}>
        {/* Replace with your circular chart component */}
        <DonutChart
          values={[
            { value: 76543, color: COLORS.green },
            { value: 32444, color: COLORS.blue },
            { value: 23543, color: COLORS.warning },
          ]}
          total={76543 + 32444 + 23543}
          centerText=""
          centerSubText=""
        />

        <View style={styles.legend}>
          <LegendItem color={COLORS.green} label="Must Sells" value="₹76,543" />
          <LegendItem color={COLORS.blue} label="Focus Sells" value="₹32,444" />
          <LegendItem color={COLORS.warning} label="Cross Sells" value="₹23,543" />
        </View>
      </View>
    </DashboardCard>
  );
};

const LegendItem = ({ color, label, value }: any) => (
  <View style={styles.legendRow}>
    <View style={[styles.dot, { backgroundColor: color }]} />
    <Text style={styles.legendLabel}>{label}:</Text>
    <Text style={styles.legendValue}>{value}</Text>
  </View>
);

export default TopProductValueCard;

const styles = StyleSheet.create({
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
  chartRow: {
    flexDirection: "row",
    marginTop: 16,
    alignItems: "center",
  },
  chartPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#E5E7EB",
  },
  legend: {
    marginLeft: 20,
    gap: 12,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendLabel: {
    fontSize: 14,
    color: "#545454",
    marginRight: 6,
  },
  legendValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E1E1E",
  },
});