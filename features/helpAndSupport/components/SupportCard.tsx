import React from "react";
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import appTheme, { FONT_FAMILY } from "@/constants/theme";
import { Entypo } from "@expo/vector-icons";

type Props = {
  data: any;
  onPress: () => void;
};

const SupportCard = ({ data, onPress }: Props) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.left}>
        <Image source={data.image} style={styles.avatar} />

        <View>
          <Text style={styles.name}>{data.name}</Text>
          <Text style={styles.phone}>{data.phone}</Text>
        </View>
      </View>

      <View style={styles.right}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{data.role}</Text>
        </View>

        {/* <Text style={styles.arrow}>›</Text> */}
        <Entypo name="chevron-small-right" size={22} color={appTheme.COLORS.color1E1E1E}/>
      </View>
    </TouchableOpacity>
  );
};

export default SupportCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 3,
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
  },

  name: {
    fontSize: 14,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont,
  },

  phone: {
    fontSize: 12,
    fontWeight: "400",
    color: appTheme.COLORS.color545454,
    fontFamily: FONT_FAMILY.archivoFont,
    lineHeight: 16,
    marginTop: 2,
  },

  right: {
    flexDirection: "row",
    alignItems: "center",
  },

  badge: {
    backgroundColor: "#E9EEF5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 30,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "500",
  },

  arrow: {
    fontSize: 22,
    color: "#999",
  },
});