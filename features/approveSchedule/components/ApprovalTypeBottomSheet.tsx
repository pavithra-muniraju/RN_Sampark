import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import React, { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import appTheme from "../../../constants/theme";


/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */



interface ApprovalStatusBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onApply: (value?: approvalTypeOption) => void;
}

/* -------------------------------------------------------------------------- */
/*                                   CONST                                    */
/* -------------------------------------------------------------------------- */




export type approvalTypeOption =
  | "LeaveRequest"
  | "Schedule Approval"
  | "Customer Onboarding Request"


const ACTIVITY_STATUSES: approvalTypeOption[] = [
  "LeaveRequest",
  "Schedule Approval",
  "Customer Onboarding Request",
];



/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const ApprovalTypeBottomSheet = ({
  visible,
  onClose,
  onApply,
}: ApprovalStatusBottomSheetProps) => {
  const [selected, setSelected] = useState<approvalTypeOption | null>(null);

  if (!visible) return null;

  return (
    <EmptyModalComponent visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Activity Status</Text>

          <TouchableOpacity onPress={onClose}>
            <Image
              source={require("../../../assets/images/filter-close-circle.png")}
              style={styles.closeIcon}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.separator} />

        {/* Options */}
        <ScrollView contentContainerStyle={styles.content}>
          {ACTIVITY_STATUSES.map(item => {
            const isSelected = selected === item;

            return (
              <TouchableOpacity
                key={item}
                style={styles.optionRow}
                activeOpacity={0.8}
                onPress={() => setSelected(item)}
              >
                <Image
                  source={
                    isSelected
                      ? require("../../../assets/images/radio-selected.png")
                      : require("../../../assets/images/radio-unselected.png")
                  }
                  style={styles.radioIcon}
                />
                <Text style={styles.optionText}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.separator} />

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.applyBtn,
              !selected && { opacity: 0.5 },
            ]}
            disabled={!selected}
            onPress={() => {
              if (selected) {
                onApply(selected);
                onClose();
              }
            }}
          >
            <Text style={styles.applyText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </View>
    </EmptyModalComponent>
  );
};

export default ApprovalTypeBottomSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 18,
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
  },

  closeIcon: {
    width: 24,
    height: 24,
  },

  separator: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
  },

  content: {
    paddingHorizontal: 18,
    paddingVertical: 10,
  },

  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },

  optionText: {
    fontSize: 15,
    color: appTheme.COLORS.color545454,
    marginLeft: 14,
  },

  radioIcon: {
    width: 20,
    height: 20,
  },

  footer: {
    paddingVertical: 8,
    paddingHorizontal: 18,
  },

  applyBtn: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },

  applyText: {
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
