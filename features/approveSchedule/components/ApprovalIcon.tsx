import appTheme from "@/constants/theme";
import { Feather, FontAwesome6 } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";

const ApprovalIcon = ({ type }: any) => {
  let icon = "user";

  if (type === "leave") icon = "log-out";
  if (type === "schedule") icon = "repeat";

  return (
    <View style={styles.container}>
      {
        type == "leave" ? (
          <Feather name="log-out" size={22} />
        ) : type == "schedule" ? (
          <FontAwesome6 name="arrow-right-to-bracket" size={20} color={appTheme.COLORS.color1E1E1E}/> 
        ) : (
          <Feather name="user" size={22} />
        )
      }
      {/* <Feather name={icon} size={22} /> */}
    </View>
  );
};

export default ApprovalIcon;

const styles = StyleSheet.create({
  container: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#EAF1F7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
});