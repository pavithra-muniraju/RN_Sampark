import appTheme, { FONT_FAMILY } from '@constants/theme';
import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type Props = {
  title: string;
  onPress: (event: GestureResponderEvent) => void;
  count?: number;
};

/* -------------------------------------------------------------------------- */

const ListHeader = ({ title, onPress, count = 0 }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.headingContainer}>
        <Text style={styles.title}>{title} {count ? `(${count})` : ""}</Text>
      </View>

      <View style={styles.filterContainer}>
        <Text style={styles.filterText}>Filter</Text>
        <TouchableOpacity onPress={onPress}>
          {/* <Image
            source={require("../assets/images/filter.png")}
            style={styles.filterIcon}
          /> */}
          <Feather
            name="sliders"
            size={18}
            color={appTheme.COLORS.color000000}
            style={styles.filterIcon}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ListHeader;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headingContainer: {
    paddingVertical: 15,
  },

  title: {
    color: appTheme.COLORS.color1E1E1E,
    fontSize: 20,
    fontWeight: "600",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 32,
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
    marginLeft: 10,
  },
});

