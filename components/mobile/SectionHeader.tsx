import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import appTheme, { FONT_FAMILY } from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */



type Props = {
  title?: string;
  onPress: () => void;
  onMenuPress: () => void;
  onMapPress: () => void;
  showMap: boolean;   // 👈 add this
};
/* -------------------------------------------------------------------------- */

const SectionHeader = ({ title, onPress, onMenuPress, onMapPress, showMap }: Props) => {
  return (
    <View style={styles.container}>
      {/* FILTER */}
      <TouchableOpacity style={styles.filterContainer} onPress={onPress}>
        <Text style={styles.filterText}>Filter</Text>
          <Feather
            name="sliders"
            size={18}
            color={appTheme.COLORS.color000000}
            style={styles.filterIcon}
          />
    
      </TouchableOpacity>

      {/* MENU + LOCATION */}
      <View style={styles.menuContainer}>

        <TouchableOpacity
          onPress={onMenuPress}
          style={[
            styles.iconWrapper,
            !showMap && styles.activeIcon,
          ]}
        >
          <Feather
            name="menu"
            size={20}
            color={!showMap ? "#FFFFFF" : "#000000"}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onMapPress}
          style={[
            styles.iconWrapper,
            showMap && styles.activeIcon,
          ]}
        >
          <Feather
            name="map-pin"
            size={20}
            color={showMap ? "#FFFFFF" : "#000000"}
          />
        </TouchableOpacity>

      </View>
    </View>
  );
};

export default SectionHeader;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    marginBottom: 15,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 35,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    gap: 4,
  },

  filterText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: "400",
  },

  filterIcon: {
    marginLeft: 2
  },



  menuIcon: {
    width: 28,
    height: 28,
    resizeMode: "contain",
  },

  locationIcon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
    marginLeft: 5,
    marginRight: 5,
  },


  menuContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    padding: 2,
  },

  iconWrapper: {
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 6,
  },

  activeIcon: {
    backgroundColor: "#000000",
  },
});
