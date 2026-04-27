import { Feather } from "@expo/vector-icons";
import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import appTheme from "../../../constants/theme";


/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface RemoveCustomerBottomSheetProps {
  visible: boolean;
  onCancel: () => void;
  onRemove: () => void;
}

/* -------------------------------------------------------------------------- */

const RemoveCustomerBottomSheet = ({
  visible,
  onCancel,
  onRemove,
}: RemoveCustomerBottomSheetProps) => {
  return (
    <EmptyModalComponent
      visible={visible}
      onClose={onCancel}
      scrollEnabled
    >
      <View style={styles.sheet}>

        {/* ICON */}
        <View style={styles.iconBox}>
          <Feather
            name="trash-2"
            size={28}
            color={appTheme.COLORS.colorAC2929}
          />
        </View>

        {/* TITLE */}
        <Text style={styles.title}>Remove Customer</Text>

        {/* DESCRIPTION */}
        <Text style={styles.subTitle}>
          Are you sure you want to remove this customer
          from this group?
        </Text>

        {/* BUTTONS */}
       <View style={styles.buttonsWrapper}>

  <View style={styles.divider} />

  <View style={styles.buttonsContainer}>
    <TouchableOpacity
      style={styles.outlineButton}
      onPress={onCancel}
    >
      <Text style={styles.outlineButtonText}>Cancel</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.primaryButton}
      onPress={onRemove}
    >
      <Text style={styles.primaryButtonText}>Remove</Text>
    </TouchableOpacity>
  </View>

</View>

      </View>
    </EmptyModalComponent>
  );
};

export default RemoveCustomerBottomSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({

  sheet: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: appTheme.COLORS.color000000,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
    paddingVertical: 20,
    alignItems: "center",
  },

  iconBox: {
    height: 56,
    width: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: appTheme.COLORS.colorFFE2E2,
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    textAlign: "center",
    marginTop: 20,
  },

  subTitle: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    textAlign: "center",
    marginTop: 6,
    paddingHorizontal: 30,
    lineHeight: 20,
  },

buttonsWrapper: {
  width: "100%",
  marginTop: 20,
},

divider: {
  height: 1,
  backgroundColor: appTheme.COLORS.colorEEEEEE,
},

buttonsContainer: {
  flexDirection: "row",
  paddingHorizontal: 20,
  marginTop: 20, // 👈 space from border
  gap: 12,
},

outlineButton: {
  flex: 1,
  borderWidth: 1,
  borderColor: appTheme.COLORS.color1E1E1E,
  borderRadius: 10,
  paddingVertical: 14,
  alignItems: "center",
},

outlineButtonText: {
  fontSize: 16,
  fontWeight: "600",
  color: appTheme.COLORS.color1E1E1E,
},


primaryButton: {
  flex: 1,
  backgroundColor: appTheme.COLORS.color1E1E1E,
  borderRadius: 10,
  paddingVertical: 14,
  alignItems: "center",
},

primaryButtonText: {
  color: appTheme.COLORS.colorFFFFFF,
  fontSize: 14,
  fontWeight: "600",
},
});