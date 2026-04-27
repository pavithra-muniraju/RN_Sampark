import React from "react";
import {
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";

import appTheme from "../../constants/theme";

type Props = {
  title: string;
  onPress: (event: GestureResponderEvent) => void;
  disabled?: boolean;
};

const PrimaryButton: React.FC<Props> = ({
  title,
  onPress,
  disabled = false,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        disabled ? styles.disabledBtn : null,
      ]}
    >
      <Text
        style={[
          styles.text,
          disabled ? styles.disabledText : null,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

export default PrimaryButton;

const styles = StyleSheet.create({
  button: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    // marginTop: 10,
  },
  text: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: 16,
    fontWeight: "600",
  },
  disabledBtn: {
    backgroundColor: appTheme.COLORS.color8C8C8C,
  },
  disabledText: {
    color: appTheme.COLORS.colorFFFFFF,
  },
});
