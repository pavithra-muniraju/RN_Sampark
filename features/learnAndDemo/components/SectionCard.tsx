import appTheme from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import HeroLogo from '../../../assets/images/svg/Hero-H_Logo.svg';

interface Props {
  title: string;
  onPressAllTopics: () => void;
}

const SectionCard: React.FC<Props> = ({ title, onPressAllTopics }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.row}
        onPress={() => setExpanded(!expanded)}
      >
        {/* Left Icon Placeholder */}
        <View style={styles.iconBox}>
          <HeroLogo width={13} height={21} />
        </View>

        <Text style={styles.title}>{title}</Text>

        <Ionicons
          name={expanded ? "chevron-down" : "chevron-forward"}
          size={16}
          color={appTheme.COLORS.color1E1E1E}
        />
      </TouchableOpacity>

      {expanded && (
        <TouchableOpacity onPress={onPressAllTopics}>
          <Text style={styles.link}>All Topics</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default SectionCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    color: appTheme.COLORS.color1E1E1E,
  },
  link: {
    marginTop: 12,
    marginLeft: 50,
    textDecorationLine: "underline",
    fontSize: 12,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular
  },
});