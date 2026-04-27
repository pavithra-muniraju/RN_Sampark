import { SlabDetail } from "@/services/retailerSchemeApi";
import { AntDesign } from "@expo/vector-icons";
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
import { EmptyModalComponent } from "../mobile/EmptyModalComponent";

/* -------------------------------------------------------------------------- */
/*                           ANDROID LAYOUT ANIMATION                          */
/* -------------------------------------------------------------------------- */

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface SchemeCardProps {
  title: string;
  achieved?: number;
  target?: number;
  incentiveAchieved?: number;
  maxIncentive?: number;
  slabdetails?: SlabDetail[];
}

/* -------------------------------------------------------------------------- */

const SchemeCard = ({
  title,
  achieved = 3500,
  target = 11000,
  incentiveAchieved = 0,
  maxIncentive = 1200,
  slabdetails = [],
}: SchemeCardProps) => {
  const [open, setOpen] = useState<boolean>(true);
  const [modalVisible, setModalVisible] = useState<boolean>(false);

  const cleanedTitle = title.replace(/part\s*group/gi, "").trim();
  const percentage = target > 0 ? Math.round((achieved / target) * 100) : 0;
  const isParts = title.toLowerCase().includes("part");

  const toggle = (): void => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((prev) => !prev);
  };

  const getProgressColor = (percent: number) => {
    if (percent <= 25) return appTheme.COLORS.colorAC2929; // Red
    if (percent <= 50) return appTheme.COLORS.colorFFE229; // Yellow
    return appTheme.COLORS.color09AE35; // Green
  };

  const renderSlab = (slab: SlabDetail, index: number) => {
    const titleLower = title.toLowerCase();
    const isEarlyBird =
      titleLower.includes("early") || titleLower.includes("cutoff");
    const isParts = titleLower.includes("part");

    let label = `Slab ${index + 1} : `;
    let value = "";

    if (isEarlyBird) {
      // Format: CutOff Date 1: 2026-02-12 -Min 40.0%
      const formattedDate = slab.slabEndDate?.split(/[T\s]/)[0] || "N/A";
      label = `CutOff Date ${index + 1}: `;
      value = `${formattedDate} -Min ${slab.retailFromPercent}%`;

      // If there's an incentive payout in the slab, show it
      if (slab.payoutAmount && slab.payoutAmount !== "0") {
        const payoutSuffix = slab.payoutAmount.includes("%") ? "" : "%";
        value += ` (${slab.payoutAmount}${payoutSuffix})`;
      }
    } else {
      const from = slab.retailFromPercent;
      const till = slab.retailTillPercent;
      const payout = slab.payoutAmount;
      const payoutSuffix =
        payout.includes("%") || payout.toLowerCase().includes("rs") ? "" : "%";

      const isGreaterOrEqual = !till || till === "0" || parseFloat(till) >= 999;

      // Label for PartGroup uses the cleaned title itself as per requirements
      if (isParts) {
        label = `${cleanedTitle}: `;
      }

      // Format like the image: >=100.0%=1.0% or 100.0-109.99%=1.0%
      if (isGreaterOrEqual) {
        value = `>=${from}%=${payout}${payoutSuffix}`;
      } else {
        value = `${from}-${till}%=${payout}${payoutSuffix}`;
      }
    }

    return (
      <View key={slab.slabMatrixId || index} style={styles.slabItem}>
        <View style={styles.slabHeaderRow}>
          <Text style={styles.slabLabel}>{label}</Text>
          <Text style={styles.slabValue}>{value}</Text>
        </View>
        {(!isEarlyBird || index === slabdetails.length - 1) && (
          <View style={styles.slabHeaderRow}>
            <Text style={styles.slabLabel}>Target : </Text>
            <Text style={styles.slabValue}>
              {isParts ? `₹${slab.payoutAmount}` : `${slab.retailerTarget}`}
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.card}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={toggle}
          activeOpacity={0.8}
          style={styles.headerTitleArea}
        >
          <Text style={styles.title}>{title}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.infoIconContainer}
          onPress={() => setModalVisible(true)}
        >
          <AntDesign name="info-circle" size={20} color="black" />
        </TouchableOpacity>

        <TouchableOpacity onPress={toggle} activeOpacity={0.8} style={styles.arrowContainer}>
          <Image
            source={
              open
                ? require("../../assets/images/arrow-up.png")
                : require("../../assets/images/arrow-down2.png")
            }
            style={styles.arrow}
          />
        </TouchableOpacity>
      </View>

      {/* BODY */}
      <View style={styles.body}>
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${percentage}%`,
                backgroundColor: getProgressColor(percentage),
              },
            ]}
          />
        </View>

        {open && (
          <>
            {/* Target Row */}
            <View style={styles.row}>
              <View>
                <View style={styles.incentive}>
                  <Image
                    source={require("../../assets/images/dot_yellow.png")}
                    style={styles.dot}
                  />
                  <Text style={styles.label}>Target Achieved</Text>
                </View>
                {isParts ? (
                  <Text style={styles.value}>
                    {achieved.toLocaleString()} ({percentage}%)
                  </Text>
                ) : (
                  <Text style={styles.value}>
                    ₹{achieved.toLocaleString()} ({percentage}%)
                  </Text>
                )}
              </View>

              <View style={{ alignItems: "flex-end" }}>
                <View style={styles.incentive}>
                  <Image
                    source={require("../../assets/images/gray_blue_dot.png")}
                    style={styles.dot}
                  />
                  <Text style={styles.label}>Overall Target</Text>
                </View>
                {isParts ? (
                  <Text style={styles.value}>{target.toLocaleString()}</Text>
                ) : (
                  <Text style={styles.value}>₹{target.toLocaleString()}</Text>
                )}
              </View>
            </View>

            {/* Secondary Progress */}
            <View style={styles.progressContainer}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${percentage}%`,
                    backgroundColor: getProgressColor(percentage),
                  },
                ]}
              />
            </View>

            {/* Incentive Row */}
            <View style={styles.row}>
              <View>
                <View style={styles.incentive}>
                  <Image
                    source={require("../../assets/images/dot_red.png")}
                    style={styles.dot}
                  />
                  <Text style={styles.label}>Incentive Achieved</Text>
                </View>
                <Text style={styles.value}>₹{incentiveAchieved}</Text>
              </View>

              <View style={{ alignItems: "flex-end" }}>
                <View style={styles.incentive}>
                  <Image
                    source={require("../../assets/images/gray_blue_dot.png")}
                    style={styles.dot}
                  />
                  <Text style={styles.label}>Max Incentive Achievable</Text>
                </View>
                <Text style={styles.value}>₹{maxIncentive}</Text>
              </View>
            </View>
          </>
        )}
      </View>

      <EmptyModalComponent
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        disableOutsideTap={false}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title} Scheme</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Image
                source={require("../../assets/images/close-circle.png")}
                style={styles.closeIcon}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <Text style={styles.modalSubtitle}>
              The slabs for the scheme are as follows:
            </Text>

            {slabdetails && slabdetails.length > 0 ? (
              slabdetails.map((slab, index) => renderSlab(slab, index))
            ) : (
              <Text style={styles.noSlabsText}>No slab details available</Text>
            )}
          </View>
        </View>
      </EmptyModalComponent>
    </View>
  );
};

export default SchemeCard;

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
  headerTitleArea: {
    flex: 1,
    paddingVertical: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  infoIconContainer: {
    padding: 8,
    marginHorizontal: 4,
  },
  infoIcon: {
    height: 18,
    width: 18,
    tintColor: appTheme.COLORS.color707070,
  },
  arrowContainer: {
    padding: 4,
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
    marginBottom: 12,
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
  modalContent: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  closeIcon: {
    height: 24,
    width: 24,
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  modalSubtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color545454,
    marginBottom: 24,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  slabItem: {
    marginBottom: 24,
  },
  slabHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  slabLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color545454,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  slabValue: {
    fontSize: 14,
    fontWeight: "400",
    color: appTheme.COLORS.color545454,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  noSlabsText: {
    fontSize: 18,
    color: appTheme.COLORS.color545454,
    textAlign: "center",
    marginTop: 20,
  },
});
