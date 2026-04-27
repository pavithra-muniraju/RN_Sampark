import React, { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import appTheme from "../../../constants/theme";
import { EmptyModalComponent } from "../EmptyModalComponent";
import PrimaryButton from "../PrimaryButton";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface ActivityTypeBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onApply: (value: string[]) => void;
  defaultValue?: string[];
  options?: string[]; // ✅ NEW
}
/* -------------------------------------------------------------------------- */
/*                                   CONST                                    */
/* -------------------------------------------------------------------------- */
export type activityTypeOption =
  | "BTL Activity"
  | "Product Feedback Form"
  | "Saleslog"
  | "Retailer Stock"
  | "Visit Note"
  | "Demo";

const DEFAULT_ACTIVITY_TYPES: string[] = [
  "BTL Activity",
  "Product Feedback Form",
  "Saleslog",
  "Retailer Stock",
  "Visit Note",
  "Demo",
];

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const ActivityTypeBottomSheet = ({
  visible,
  onClose,
  onApply,
  defaultValue = [],
  options = DEFAULT_ACTIVITY_TYPES,
}: ActivityTypeBottomSheetProps) => {
  const activityOptions = options || DEFAULT_ACTIVITY_TYPES; // ✅ fallback
  const [selected, setSelected] = useState<string[]>(defaultValue);


    useEffect(() => {
    if (visible) {
      setSelected(defaultValue);
    }
  }, [visible]);

  if (!visible) return null;

  const toggleStatus = (status: string) => {
    setSelected((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status]
    );
  };

  return (

    <EmptyModalComponent visible={visible} onClose={onClose} scrollEnabled>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Activity Type</Text>

          <TouchableOpacity
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Image
              source={require("../../../assets/images/filter-close-circle.png")}
              style={styles.closeIcon}
            />
          </TouchableOpacity>
        </View>

        {/* Separator */}
        <View style={styles.separator} />

        {/* Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {activityOptions.map((item) => {
            const isSelected = selected.includes(item);

            return (
              <TouchableOpacity
                key={item}
                style={styles.optionRow}
                activeOpacity={0.8}
                onPress={() => toggleStatus(item)}
              >
                <Image
                  source={
                    isSelected
                      ? require("../../../assets/images/checkbox-selected.png")
                      : require("../../../assets/images/checkbox-unselected.png")
                  }
                  style={styles.checkIcon}
                />

                <Text style={styles.optionText}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Separator */}
        <View style={styles.separator} />

        {/* Footer */}
        <View style={styles.footer}>
          <PrimaryButton
            title="Apply"
            onPress={() => onApply(selected)}
          />
        </View>
      </View>
    </EmptyModalComponent>
    // </Modal>
  );
};

export default ActivityTypeBottomSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },

  sheet: {
    // width: "100%",
    // maxHeight: "70%",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: appTheme.COLORS.color000000,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 15,
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 20,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "700",
    fontFamily: "Archivo-VariableFont_wdth-wght",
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
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  checkIcon: {
    width: 20,
    height: 20,
  },

  footer: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    // paddingBottom: 28,
  },
});
