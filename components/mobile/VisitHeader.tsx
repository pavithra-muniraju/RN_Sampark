import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import appTheme from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type Props = {
  title: string;
  onBack: (event: GestureResponderEvent) => void;
};

/* -------------------------------------------------------------------------- */

const VisitHeader = ({ title, onBack }:Props) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={onBack}
        style={styles.backBtn}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
     <Ionicons name="arrow-back" size={20} color={appTheme.COLORS.color1E1E1E}/>
      </TouchableOpacity>

      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

export default VisitHeader;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  header: {
    width: "100%",
    // paddingTop: 50,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  backBtn: {
    paddingRight: 20,
  },

  backIcon: {
    width: 12,
    height: 12,
    tintColor: appTheme.COLORS.color1E1E1E,
  },

  title: {
    fontSize: 20,
    fontWeight: "500",
    fontFamily: "Archivo-VariableFont_wdth-wght",
    color: appTheme.COLORS.color1E1E1E,
  },
});

