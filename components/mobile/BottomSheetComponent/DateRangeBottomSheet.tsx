import React, { useEffect, useMemo, useState } from "react";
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

export type DefaultDateRangeOption =
  | "Last Week"
  | "This Week"
  | "Last 30 days"
  | "Last 60 days"
  | "Custom";

interface DateRangeBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onApply?: (value: string) => void;

  /** OPTIONAL */
  title?: string;
  options?: string[];
  defaultSelected?: string;
}

/* -------------------------------------------------------------------------- */
/*                                   DEFAULTS                                 */
/* -------------------------------------------------------------------------- */

const DEFAULT_TITLE = "Date Range";

const DEFAULT_OPTIONS: DefaultDateRangeOption[] = [
  "Last Week",
  "This Week",
  "Last 30 days",
  "Last 60 days",
  "Custom",
];

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const DateRangeBottomSheet = ({
  visible,
  onClose,
  onApply,
  title,
  options,
  defaultSelected,
}: DateRangeBottomSheetProps) => {
  /**
   * Fallback Logic
   */
  const sheetTitle = title ?? DEFAULT_TITLE;
  const sheetOptions = useMemo(
    () => options ?? DEFAULT_OPTIONS,
    [options]
  );

  const [selected, setSelected] = useState<string>(
    defaultSelected ?? sheetOptions[0]
  );

  useEffect(() => {
    if (visible) {
      setSelected(defaultSelected ?? sheetOptions[0]);
    }
  }, [visible, defaultSelected, sheetOptions]);

  return (
    <EmptyModalComponent visible={visible} onClose={onClose} scrollEnabled>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {sheetTitle}
          </Text>

          <TouchableOpacity
            onPress={onClose}
            hitSlop={{
              top: 10,
              bottom: 10,
              left: 10,
              right: 10,
            }}
          >
            <Image
              source={require("../../../assets/images/filter-close-circle.png")}
              style={styles.closeIcon}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.separator} />

        {/* Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {sheetOptions.map(item => {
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

                <Text style={styles.optionText}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.separator} />

        {/* Footer */}
        <View style={styles.footer}>
          <PrimaryButton
            title="Apply"
            onPress={() => onApply?.(selected)}
          />
        </View>
      </View>
    </EmptyModalComponent>
  );
};

export default DateRangeBottomSheet;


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

  radioIcon: {
    width: 20,
    height: 20,
  },

  footer: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    // paddingBottom: 28,
  },
});

