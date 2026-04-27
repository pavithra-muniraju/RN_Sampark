import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface Props {
  name: string;
  role: string;
}

const ScheduleUserInfo = ({ name, role }: Props) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Creating Schedule for {name}
      </Text>

      <View style={styles.badge}>
        <Text style={styles.badgeText}>{role}</Text>
      </View>
    </View>
  );
};

export default ScheduleUserInfo;

const styles = StyleSheet.create({

  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 16,
  },

  text: {
    fontSize: 14,
    color: "#545454",
  },

  badge: {
    marginLeft: 10,
    backgroundColor: "#F5E7D6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  badgeText: {
    fontSize: 12,
    color: "#7A5C2E",
  },

});