import appTheme, { FONT_FAMILY } from "@/constants/theme";
import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

interface VisitCardProps {
  date?: Date;
  checkIn?: Date;
  checkOut?: Date | null;
  farDistance?: number | null;
}

const formatDate = (date?: Date) => {
  if (!date) return "";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const formatTime = (date?: Date) => {
  if (!date) return "";
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const formatDistance = (distance?: number | null) => {
  if (distance === null || distance === undefined) {
    return "";
  }
  if (distance > 500) {
    return `${(distance / 1000).toFixed(2)}km Away From Outlet`;
  }
  return `${Math.floor(distance)}m Away From Outlet`;
};

const VisitCard = ({
  date,
  checkIn,
  checkOut,
  farDistance,
}: VisitCardProps) => {
  const isCompleted = !!checkOut;
  const displayTime = isCompleted ? checkOut : checkIn;

  return (
    <View style={styles.card}>
      {/* Left Icon */}
      <View style={styles.iconContainer}>
        <Feather name="map-pin" size={24} color={appTheme.COLORS.color1E1E1E} />
      </View>

      {/* Middle Content */}
      <View style={styles.content}>
        <View style={styles.timingContainer}>
          <Text style={styles.title}>
            {isCompleted ? "Checked-Out" : "Checked-In"}
          </Text>

          <View style={styles.rightSection}>
            <Text style={styles.dateTime}>
              {formatDate(date)} {"  |  "}
              {formatTime(displayTime)}
            </Text>
          </View>

        </View>

        {farDistance && <Text style={styles.subText}>
          {formatDistance(farDistance)}
        </Text>}
      </View>

      {/* Right Date & Time */}

    </View>
  );
};

export default VisitCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 14,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#F0F0F0",

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: appTheme.COLORS.colorE1EBF5,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  content: {
    flex: 1,
  },

  timingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E1E",
  },

  subText: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '400',
    color: appTheme.COLORS.color545454,
    fontFamily: FONT_FAMILY.archivoFont,
  },

  rightSection: {
  },

  dateTime: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    fontFamily: FONT_FAMILY.archivoFont,
  },
});