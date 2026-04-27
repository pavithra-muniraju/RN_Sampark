import appTheme from "@/constants/theme";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  title: string;
};

const HelpSupportHeader = ({ title }: Props) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
           <Feather
          name="arrow-left"
          size={22}
          color={appTheme.COLORS.color1E1E1E}
        />
      </TouchableOpacity>

      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

export default HelpSupportHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 10,
  },

  back: {
    fontSize: 20,
    marginRight: 12,
  },

  title: {
    fontSize: 20,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    marginLeft: 5,
  },
});