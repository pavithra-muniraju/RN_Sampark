import React from "react";
import { StyleSheet, View } from "react-native";
import FilterChip from "../../createSchedule/components/FilterChip";

interface Props {
  onStatusPress: () => void;
  onTypePress: () => void;
  onDatePress: () => void;
}

const ApprovalFilters = ({
  onStatusPress,
  onTypePress,
  onDatePress,
}: Props) => {
  return (
    <View style={styles.container}>
    <FilterChip
  title="Status"
  icon="dropdown"
  onPress={onStatusPress}
/>

<FilterChip
  title="Type"
  icon="dropdown"
  onPress={onTypePress}
/>

<FilterChip
  title="Date range"
  icon="calendar"
  onPress={onDatePress}
/>
    </View>
  );
};

export default ApprovalFilters;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginVertical: 16,
  },
});