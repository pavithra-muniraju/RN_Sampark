import appTheme from "@/constants/theme";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  item: {
    title: string;
    subtitle: string;
    date: string;
  };
  onPress: (title: string) => void;
  customCardStyle?: object;
  customImageBackground?: string;
}

const TopicCard: React.FC<Props> = ({ item, onPress, customCardStyle, customImageBackground }) => {
  return (
    <TouchableOpacity onPress={() => onPress(item.title)} style={[styles.card, customCardStyle]}>
      {/* Banner */}
      <View style={[styles.banner, { backgroundColor: customImageBackground }]}>
        {/* <Text style={styles.heroText}>Hero</Text> */}
        <Image source={require('../../../assets/images/Logo2.png')} style={styles.heroImage} resizeMode="contain" />
      </View>

      <Text style={styles.date}>{item.date}</Text>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>
    </TouchableOpacity>
  );
};

export default TopicCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  banner: {
    borderRadius: 12,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    paddingVertical: 50
  },
  date: {
    fontSize: 10,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    marginBottom: 4,
  },
  
  title: {
    fontSize: 16,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    color: appTheme.COLORS.color1E1E1E,
    marginTop: 8
  },
  subtitle: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    marginTop: 6,
    marginBottom: 4
  },
  heroImage: {
    height: 52,
  }
});