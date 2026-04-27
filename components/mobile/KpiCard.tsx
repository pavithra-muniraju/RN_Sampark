import { useState } from "react";
import {
  Image,
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";
import appTheme from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                           ANDROID LAYOUT ANIMATION                          */
/* -------------------------------------------------------------------------- */

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface KpiCardProps {
  title: string;
  achieved?: number;
  target?: number;   // kept for compatibility
  overAllBgColor: string;
  percentage?: number;
}

/* -------------------------------------------------------------------------- */

const KpiCard = ({
  title,
  achieved = 3500,
  target = 11000,
  overAllBgColor,
  percentage
}: KpiCardProps) => {
  const [open, setOpen] = useState<boolean>(true);

  const toggle = (): void => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((prev) => !prev);
  };

  return (
    <View style={styles.card}>
      {/* HEADER */}
      <TouchableOpacity
        style={styles.header}
        onPress={toggle}
        activeOpacity={0.8}
      >
        <Text style={styles.title}>{title}</Text>
        <Image
          source={
            open
              ? require("../../assets/images/arrow-up.png")
              : require("../../assets/images/arrow-down2.png")
          }
          style={styles.arrow}
        />
      </TouchableOpacity>

      {/* BODY */}
      <View style={styles.body}>
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${percentage}%`,
                backgroundColor: overAllBgColor,
              },
            ]}
          />
        </View>

        {open && (
          <View style={styles.row}>
            <View>
              <View style={styles.incentive}>
                <Image
                  source={require("../../assets/images/dot_yellow.png")}
                  style={styles.dot}
                />
                <Text style={styles.label}>Target Achieved</Text>
              </View>
              <Text style={styles.value}>
                ₹{achieved.toLocaleString()} ({percentage}%)
              </Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <View style={styles.incentive}>
                <Image
                  source={require("../../assets/images/gray_blue_dot.png")}
                  style={styles.dot}
                />
                <Text style={styles.label}>Overall Target</Text>
              </View>
              <Text style={styles.value}>
                ₹{target.toLocaleString()}
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

export default KpiCard;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 14,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  arrow: {
    height: 16,
    width: 16,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  progressContainer: {
    height: 8,
    backgroundColor: appTheme.COLORS.colorE1EBF5,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 16,
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
    marginLeft: 5,
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    marginTop: 5,
  },
  incentive: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    height: 6,
    width: 6,
  },
});
