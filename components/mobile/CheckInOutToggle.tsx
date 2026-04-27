import appTheme from "@/constants/theme";
import { moderateScale } from "@/utils/responsive";
import React from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

interface CheckInOutToggleProps {
  value: boolean;
  onPress: () => void;
  activeText?: string;
  inactiveText?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const CheckInOutToggle: React.FC<CheckInOutToggleProps> = ({
  value,
  onPress,
  activeText,
  inactiveText,
  containerStyle,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.switchContainer,
        value && styles.switchActive,
        containerStyle,
      ]}
    >
      <Text
        style={[
          styles.switchLabel,
          value && styles.switchLabelActive,
        ]}
      >
        {value ? activeText : inactiveText}
      </Text>

      <View
        style={[
          styles.switchThumb,
          value ? styles.thumbRight : styles.thumbLeft,
        ]}
      />
    </TouchableOpacity>
  );
};

export default CheckInOutToggle;

const styles = StyleSheet.create({
  switchContainer: {
    width: 90,
    height: 20,
    borderRadius: 30,
    backgroundColor: appTheme.COLORS.color8C8C8C,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    // marginTop: moderateScale(15)
  },

  switchActive: {
    backgroundColor: appTheme.COLORS.color09AE35,
  },

  switchLabel: {
    fontSize: 12,
    color: appTheme.COLORS.colorFFFFFF,
    fontWeight: "400",
    fontFamily: "Archivo-VariableFont_wdth-wght",
    paddingLeft: moderateScale(12)
  },

  switchLabelActive: {
    color: appTheme.COLORS.colorFFFFFF,
    paddingLeft: moderateScale(0),
    paddingRight: moderateScale(10),
    fontWeight: "400",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  switchThumb: {
    width: 18,
    height: 18,
    borderRadius: 13,
    backgroundColor: "#fff",
    position: "absolute",
    top: 1,
  },

  thumbLeft: {
    left: 1,
  },

  thumbRight: {
    right: 1,
  },
});
