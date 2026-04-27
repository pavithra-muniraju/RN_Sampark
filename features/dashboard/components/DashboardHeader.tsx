import appTheme, { FONT_FAMILY } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  title: string;
  onBack?: () => void;
  rightComponent?: React.ReactNode;
  showDownloadButton?: boolean;
  onPressRightComponent?: () => void;
}

const DashboardHeader = ({ title, onBack, rightComponent, showDownloadButton, onPressRightComponent }: Props) => {
  return (
    <View style={styles.container}>
      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
      <TouchableOpacity onPress={onBack} style={styles.iconContainer}>
        <Ionicons name="arrow-back" size={24} color="#1E1E1E" />
      </TouchableOpacity>
      <Text style={styles.heading}>{title}</Text>
      </View>

      {showDownloadButton && (
        <TouchableOpacity onPress={onPressRightComponent}>
          <Text style={styles.downloadText}>Download</Text>
        </TouchableOpacity>
      )}

      {rightComponent && <View style={styles.right}>{rightComponent}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    // justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  heading: {
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: "500",
    fontSize: 20,
    lineHeight: 20,
    letterSpacing: 0,
    color: appTheme.COLORS.color1E1E1E,
    marginLeft: 20,
    marginRight: 30
  },
  right: {
    width: 24,
    height: 24,
  },
      downloadText: {
        textDecorationLine: "underline",
        fontSize: 16,
    },
});

export default DashboardHeader;
