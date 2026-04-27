import { Ionicons } from "@expo/vector-icons";
import { Image as ExpoImage } from "expo-image";
import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import appTheme from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export type CustomerVisitCardData = {
  name: string;
  customerCode: string;
  image: any;
  icon?: string;
};

type Props = {
  data: CustomerVisitCardData;
  onPress: () => void;
  icon?: string;
  selected?: boolean;
};

/* -------------------------------------------------------------------------- */

const CustomerVisitCard: React.FC<Props> = ({
  data,
  onPress,
  icon,
  selected = false,
}) => {

   const getCustomerImage = () => {
    if (data.image && data.image !== "null" && data.image.trim() !== "") {
      const isAbsolute = data.image.startsWith("http") || data.image.startsWith("file://");
      // Prevent double slashes if retailerImagePath starts with /
      const path = data.image.startsWith("/") ? data.image.slice(1) : data.image;
      const uri = isAbsolute
        ? data.image
        : `https://uat-apim.heromotocorp.com/sampark/${path}`;
      return { uri, cache: "force-cache" }; // added cache properly
    }
    // ensure fallback if it's missing entirely (e.g. schedule tab)
    return data.image || require("../../assets/images/retailer.jpg");
  };

  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.selected]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.row}>
        {/* <Image source={data.image} style={styles.image} /> */}
          <ExpoImage
                      source={getCustomerImage()}
                      style={styles.image}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                    />

        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {data.name}
          </Text>

          <Text style={styles.subtitle} numberOfLines={1}>
            {data?.customerCode}
          </Text>
        </View>

        {/* <Image source={icon} style={styles.arrow} /> */}
           <Ionicons
                name={icon}
                size={20}
                color="#1E1E1E"
              />
      </View>
    </TouchableOpacity>
  );
};

export default CustomerVisitCard;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },

  selected: {
    borderColor: appTheme.COLORS.color1E1E1E,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  image: {
    width: 48,
    height: 48,
    borderRadius: 14,
    marginRight: 12,
  },

  title: {
    fontSize: 15,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },

  subtitle: {
    marginTop: 2,
    fontSize: 14,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    color: appTheme.COLORS.color545454,
  },

  arrow: {
    width: 24,
    height: 24,
  },
});
