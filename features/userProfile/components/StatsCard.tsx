import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

export default function StatsCard({ title, value, icon }: any) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.value}>{value}</Text>
        <Feather name={icon} size={18} />
      </View>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  value: {
    fontSize: 18,
    fontWeight: "600",
  },
  title: {
    marginTop: 6,
    fontSize: 12,
    color: "#777",
  },
});