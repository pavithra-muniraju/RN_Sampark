import { useAppSelector } from "@/hooks";
import { Feather } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  showMap: boolean;
  onToggleMap: (val: boolean) => void;
  onOpenDateRange: () => void;
  onOpenActivityType: () => void;

  // ✅ ADD THESE
  onOpenTeamFilter: () => void;
  selectedTeamName?: string;
};

export default function ActivityFilterBar({
  showMap,
  onToggleMap,
  onOpenDateRange,
  onOpenActivityType,
  onOpenTeamFilter,
  selectedTeamName,
}: Props) {

  const user = useAppSelector((state) => state.auth.user);
  return (
    <View style={styles.menuContainer}>

      {/* LEFT SCROLLABLE */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.leftSection}
        style={styles.leftWrapper}
      >
        {/* DATE RANGE */}
        <TouchableOpacity onPress={onOpenDateRange} style={styles.chip}>
          <Text style={styles.chipText}>Date Range</Text>
          <Feather name="calendar" size={14} color="#555" />
        </TouchableOpacity>

        {/* TEAM */}
        {/* {user?.role !== 'PDSE' &&
    <TouchableOpacity onPress={onOpenTeamFilter} style={styles.chip}>
      <Text style={styles.chipText}>
        {selectedTeamName || "Entire Team"}
      </Text>
      <Feather name="chevron-down" size={14} color="#555" />
    </TouchableOpacity>
    } */}

        {/* ACTIVITY TYPE */}
        <TouchableOpacity onPress={onOpenActivityType} style={styles.chip}>
          <Text style={styles.chipText}>Activity Type</Text>
          <Feather name="chevron-down" size={14} color="#555" />
        </TouchableOpacity>


      </ScrollView>

      {/* RIGHT FIXED */}
      <View style={styles.rightWrapper}>
        <View style={styles.divider} />

        <View style={styles.rightSection}>
          {/* LIST */}
          <TouchableOpacity
            onPress={() => onToggleMap(false)}
            style={[
              styles.iconBtn,
              !showMap && styles.activeIcon,
            ]}
          >
            <Feather
              name="menu"
              size={18}
              color={!showMap ? "#fff" : "#000"}
            />
          </TouchableOpacity>

          {/* MAP */}
          <TouchableOpacity
            onPress={() => onToggleMap(true)}
            style={[
              styles.iconBtn,
              showMap && styles.activeIcon,
            ]}
          >
            <Feather
              name="map-pin"
              size={18}
              color={showMap ? "#fff" : "#000"}
            />
          </TouchableOpacity>
        </View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  menuContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },

  // ✅ LEFT WRAPPER (takes remaining space)
  leftWrapper: {
    flex: 1,
  },

  leftSection: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 10,
  },

  // ✅ RIGHT FIXED
  rightWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },

  divider: {
    width: 1,
    height: 28,
    backgroundColor: "#E5E5E5",
    marginHorizontal: 10,
  },

  rightSection: {
    flexDirection: "row",
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },

  chipText: {
    fontSize: 13,
    color: "#333",
    marginRight: 6,
  },

  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    marginLeft: 6,
  },

  activeIcon: {
    backgroundColor: "#000",
  },
});