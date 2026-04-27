import { Feather } from "@expo/vector-icons";
import { StyleSheet, Switch, Text, View } from "react-native";

export default function StatusBanner({ isCheckedIn, onToggle }: any) {
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isCheckedIn ? "#D4F6E3" : "#FDE2E2" },
      ]}
    >
      <View style={styles.row}>
        <Feather
          name={isCheckedIn ? "check-circle" : "alert-circle"}
          size={16}
          color={isCheckedIn ? "green" : "red"}
        />
        <Text style={styles.text}>
          {isCheckedIn
            ? "Day Started at 10:45 am (3h 55m)"
            : "You forgot to start the day!"}
        </Text>
      </View>

      <Switch value={isCheckedIn} onValueChange={onToggle} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
    // borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  text: {
    fontSize: 13,
  },
});