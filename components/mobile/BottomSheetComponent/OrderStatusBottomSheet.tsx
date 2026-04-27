
import { EmptyModalComponent } from '@components/mobile/EmptyModalComponent';
import PrimaryButton from '@components/mobile/PrimaryButton';
import appTheme from '@constants/theme';
import React, { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export type OrderStatus =
  | "All Orders"
  | "Pending"
  | "Partially Dispatched"
  | "Closed"
// | "Delivered"
// | "Dispatched"
// | "In transit"
// | "Cancelled";

interface OrderStatusBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onApply?: (selected: OrderStatus[]) => void;
  defaultSelected?: OrderStatus[];
}

/* -------------------------------------------------------------------------- */
/*                                   CONST                                    */
/* -------------------------------------------------------------------------- */

const ORDER_STATUS: OrderStatus[] = [
  "All Orders",
  "Pending",
  "Partially Dispatched",
  "Closed",
  // "Delivered",
  // "Dispatched",
  // "In transit",
  // "Cancelled",
];

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const OrderStatusBottomSheet = ({
  visible,
  onClose,
  onApply,
  defaultSelected = [],
}: OrderStatusBottomSheetProps) => {
  const [selected, setSelected] = useState<OrderStatus[]>(defaultSelected);

  useEffect(() => {
    if (visible) {
      setSelected(defaultSelected);
    }
  }, [visible]);

  const toggleStatus = (status: OrderStatus) => {
    if (status === "All Orders") {
      setSelected((prev) => prev.includes("All Orders") ? [] : ["All Orders"]);
      return;
    }

    setSelected((prev) => {
      // Remove "All Orders" if selecting a specific status
      const newSelection = prev.filter((item) => item !== "All Orders");

      if (newSelection.includes(status)) {
        return newSelection.filter((item) => item !== status);
      } else {
        return [...newSelection, status];
      }
    });
  };

  return (
    <EmptyModalComponent visible={visible} onClose={onClose} scrollEnabled>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Order Status</Text>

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

        <View style={styles.separator} />

        {/* Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {ORDER_STATUS.map(item => {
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

        <View style={styles.separator} />

        {/* Footer */}
        <View style={styles.footer}>
          <PrimaryButton
            title="Apply"
            onPress={() => onApply?.(selected)}
            disabled={selected.length === 0}
          />
        </View>
      </View>
    </EmptyModalComponent>
  );
};

export default OrderStatusBottomSheet;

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
  },
});

