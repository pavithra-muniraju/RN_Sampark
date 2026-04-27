import { Image, ImageSourcePropType, StyleSheet, Text, View } from "react-native";
import appTheme from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface StatusConfig {
  bg: string;
  dot: ImageSourcePropType;
}

export interface ActivityStatus {
  label: string;
  type: ActivityStatusType;
}

interface StatusPillProps {
  label: string;
  type: ActivityStatusType;
}

interface ActivityCardProps {
  title?: string;
  status?: ActivityStatus;
  date?: string;
}

export type ActivityStatusType =
  | "draft"
  | "submitted"
  | "approved"
  | "rejected";

/* -------------------------------------------------------------------------- */
/*                               STATUS CONFIG                                */
/* -------------------------------------------------------------------------- */



const STATUS_COLORS: Record<ActivityStatusType, StatusConfig> = {
  draft: {
    bg: "#FFFBE0",
    dot: require("../../assets/images/dot_yellow.png"),
  },
  submitted: {
    bg: "#E7FFEE",
    dot: require("../../assets/images/dot_green.png"),
  },
  approved: {
    bg: "#E7FFEE",
    dot: require("../../assets/images/dot_green.png"),
  },
  rejected: {
    bg: "#FFE2E2",
    dot: require("../../assets/images/dot_red.png"),
  },
};

export const getStatusConfig = (status: string): ActivityStatus => {
  const normalized = status?.toUpperCase();

  switch (normalized) {
    case "DRAFT":
      return { label: "Draft", type: "draft" };

    case "SUBMITTED":
      return { label: "Submitted", type: "submitted" };

    case "APPROVE":
      return { label: "Approved", type: "approved" };

    case "REJECTED":
      return { label: "Rejected", type: "rejected" };

    default:
      return { label: normalized, type: "draft" };
  }
};


/* -------------------------------------------------------------------------- */
/*                               STATUS PILL                                  */
/* -------------------------------------------------------------------------- */

const StatusPill = ({ label, type }: StatusPillProps) => {

    console.log("STATUS TYPE:", label, type);
  const colors = STATUS_COLORS[type];

  return (
    <View style={[styles.pill, { backgroundColor: colors.bg }]}>
      <Image source={colors.dot} style={styles.dot} />
      <Text style={styles.pillText}>{label}</Text>
    </View>
  );
};

/* -------------------------------------------------------------------------- */
/*                               ACTIVITY CARD                                */
/* -------------------------------------------------------------------------- */

const ActivityCard = ({ title, status, date }: ActivityCardProps) => {
  return (
    <View style={styles.card}>
      {/* Top Row */}
      <View style={styles.topRow}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Status */}
      <View style={styles.statusRow}>
        {status && (
          <StatusPill label={status.label} type={status.type} />
        )}
      </View>
    </View>
  );
};

export default ActivityCard;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    marginHorizontal: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 16,
    fontWeight: "500",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  date: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
  },

  divider: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    marginVertical: 8,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 30,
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
});
