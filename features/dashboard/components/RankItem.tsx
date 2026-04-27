import appTheme from "@/constants/theme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const RankItem = ({ rank, name, value }: any) => {
  return (
    <View style={styles.container}>
      <View style={styles.rankBox}>
        <Text style={styles.rankText}>{rank}</Text>
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>

      <Text style={styles.value}>{value}</Text>
    </View>
  );
};

export default RankItem;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    padding: 12,
    borderRadius: 12,
  },
  rankBox: {
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 12,
  },
  rankText: {
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },
  name: {
    flex: 1,
    fontSize: 14,
    color: appTheme.COLORS.color545454,
  },
  value: {
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },
});