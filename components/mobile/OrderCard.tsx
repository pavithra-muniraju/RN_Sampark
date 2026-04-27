import { Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import appTheme from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export type OrderStatusType = "completed" | "dispatched" | "partial" | "pending" | "synced" | "Not Synced";

interface StatusConfig {
  bg: string;
  dot: ImageSourcePropType;
}

const STATUS_COLORS: Record<OrderStatusType, StatusConfig> = {
  completed: {
    bg: appTheme.COLORS.colorE7FFEE,
    dot: require("../../assets/images/dot_green.png"),
  },
  dispatched: {
    bg: appTheme.COLORS.color767BF1,
    dot: require("../../assets/images/dot_blue.png"),
  },
  partial: {
    bg: appTheme.COLORS.colorFFFBE0,
    dot: require("../../assets/images/dot_yellow.png"),
  },
  pending: {
    bg: appTheme.COLORS.colorFFFBE0,
    dot: require("../../assets/images/dot_yellow.png"),
  },
  synced: {
    bg: appTheme.COLORS.colorE7FFEE,
    dot: require("../../assets/images/dot_green.png"),
  },
  "Not Synced": {
    bg: appTheme.COLORS.colorB2B6E9,
    dot: require("../../assets/images/dot_yellow.png"),
  },
};

interface StatusPillProps {
  label: string;
  type: OrderStatusType;
}

export const StatusPill = ({ label, type }: StatusPillProps) => {
  const config = STATUS_COLORS[type] || STATUS_COLORS.pending;

  return (
    <View style={[styles.pill, { backgroundColor: config.bg }]}>
      <Image source={config.dot} style={styles.dot} />
      <Text style={styles.pillText}>{label}</Text>
    </View>
  );
};

/* -------------------------------------------------------------------------- */
/*                                ORDER CARD                                  */
/* -------------------------------------------------------------------------- */

interface OrderCardProps {
  order: any;                       // full order object (real or optimistic)
  onViewOrder: () => void;
}

const OrderCard = ({ order, onViewOrder }: OrderCardProps) => {
  const isOptimistic =
    order.orderStatus === "Processing" ||
    order.rawStatus === "Processing" ||
    order.isOptimistic === true;

  let statusLabel = "Pending";
  let statusType: OrderStatusType = "pending";

  if (isOptimistic) {
    if (order.orderStatus === "Processing" || order.rawStatus === "Processing") {
      statusLabel = "Synced";
      statusType = "synced";
    } else if (order.orderStatus === "Offline" || order.rawStatus === "Offline") {
      statusLabel = "Not Synced";
      statusType = "Not Synced" as OrderStatusType;
    }
  } else if (order.orderStatus) {
    const lowerStatus = order.orderStatus.toLowerCase();

    if (lowerStatus === "completed") {
      statusLabel = "Completed";
      statusType = "completed";
    } else if (
      lowerStatus.includes("partial") ||
      lowerStatus === "partially completed"
    ) {
      statusLabel = "Partially Completed";
      statusType = "partial";
    } else if (lowerStatus === "open" || lowerStatus === "pending") {
      // ✅ nothing needed (defaults already set)
    } else if (lowerStatus === "closed") {
      statusLabel = "Closed";
      statusType = "completed";
    } else {
      statusLabel = order.orderStatus;
      // statusType stays "pending"
    }
  }

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";

    const datePart = dateStr.split("T")[0]; // 2026-03-03
    if (!datePart) return "—";

    const [, month, day] = datePart.split("-");

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    return `${day} ${monthNames[Number(month) - 1]}`;
  };

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return "—";

    const timePart = dateStr.split("T")[1]; // 15:55:27.001Z
    if (!timePart) return "—";

    const cleanTime = timePart.replace("Z", "");
    const [hourStr, minuteStr] = cleanTime.split(":");

    let hour = Number.parseInt(hourStr, 10);
    const minute = minuteStr;

    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  };

  const amountFormatted = order.orderValue
    ? `₹${Number(order.orderValue).toFixed(2)}`
    : "₹0.00";

  const customerDisplay = order.customerName || "Unknown Customer";

  return (
    <View style={styles.card}>
      <Text style={styles.customerName} numberOfLines={1}>
        {customerDisplay}
      </Text>

      <View style={styles.topRow}>
        <Text style={styles.orderId} numberOfLines={2}>
          Order ID: {order.orderId || "—"}
        </Text>

        <Text style={styles.dateTime}>
          {formatDate(order.placedDateTime)}
          <Text style={styles.verticalLine}> | </Text>
          {formatTime(order.placedDateTime)}
        </Text>
      </View>

      <View style={styles.statusRow}>
        <StatusPill label={statusLabel} type={statusType} />
      </View>

      <View style={styles.devider} />

      <View style={styles.bottomRow}>
        <Text style={styles.amountLabel}>
          Order value <Text style={styles.amountValue}>{amountFormatted}</Text>
        </Text>
        <TouchableOpacity onPress={onViewOrder}>
          <Text style={styles.viewOrder}>View Order</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default OrderCard;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },

  customerName: {
    fontSize: 15,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    marginBottom: 6,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },

  orderId: {
    flex: 1,
    fontSize: 14,
    fontWeight: "400",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    marginRight: 8,
  },

  dateTime: {
    fontSize: 12,
    fontWeight: "400",
    color: appTheme.COLORS.color545454,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    flexShrink: 0,
  },

  statusRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },

  devider: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    marginBottom: 10,
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  amountLabel: {
    fontSize: 12,
    fontWeight: "400",
    color: appTheme.COLORS.color545454,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  amountValue: {
    fontSize: 14,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  viewOrder: {
    fontSize: 12,
    fontWeight: "500",
    color: appTheme.COLORS.color1E1E1E,
    textDecorationLine: "underline",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  dot: {
    width: 6,
    height: 6,
  },

  pillText: {
    marginLeft: 5,
    fontSize: 12,
    lineHeight: 12,
    fontWeight: "400",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  verticalLine: {
    color: appTheme.COLORS.colorDEDEDE,
  },

  optimisticHint: {
    marginTop: 8,
    fontSize: 11,
    color: appTheme.COLORS.color545454,
    fontStyle: "italic",
    // textAlign: "center",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
});