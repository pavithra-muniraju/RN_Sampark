import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import appTheme from "../../../constants/theme";
import { CustomLoaderPillsType } from "../CustomLoaderPillsType";
import { EmptyModalComponent } from "../EmptyModalComponent";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type FetchLocationType =
  | "loading"
  | "error"
  | "out_of_range"
  | "outlet_location_missing";

interface FetchLocationBottomSheetProps {
  type: FetchLocationType;
  visible: boolean;
  onCancel: () => void;
  onClose: () => void;
  onForceCheckIn?: () => void;
}

/* -------------------------------------------------------------------------- */

const FetchLocationBottomSheet = ({
  type,
  visible,
  onCancel,
  onClose,
  onForceCheckIn,
}: FetchLocationBottomSheetProps) => {
  const isLoading = type === "loading";
  const isError = type === "error";
  const isOutOfRange = type === "out_of_range";
  const isOutletMissing = type === "outlet_location_missing";

  return (
    <EmptyModalComponent visible={visible} onClose={onClose}>
      <SafeAreaView style={styles.sheet}>
        <View style={styles.content}>
          {/* ---------------- ICON / LOADER ---------------- */}
          {isLoading ? (
            <CustomLoaderPillsType color={appTheme.COLORS.color000000} />
          ) : (
            <View style={styles.iconWrapper}>
              <Image
                source={require("../../../assets/images/location-error.png")}
                style={styles.locationIcon}
              />
            </View>
          )}

          {/* ---------------- TITLE ---------------- */}
          <Text style={styles.title}>
            {isLoading && "Fetching your location..."}
            {isError && "Can’t fetch location"}
            {isOutOfRange && "Not at the outlet?"}
            {isOutletMissing && "Outlet location not available"}
          </Text>

          {/* ---------------- SUBTITLE ---------------- */}
          <Text style={styles.subTitle}>
            {isLoading && "Please wait..."}
            {isError &&
              "We can’t detect your location. Please ensure that location services are enabled, or try again later."}
            {isOutOfRange &&
              "Your location seems to be away from the outlet. You can still proceed with check-in."}
            {isOutletMissing &&
              "Outlet coordinates are not configured. You can still proceed with check-in."}
          </Text>
        </View>

        {/* ---------------- ACTIONS ---------------- */}
        <View style={styles.footer}>
          {/* Loading */}
          {isLoading && (
            <TouchableOpacity
              style={styles.outlineButton}
              onPress={onCancel}
            >
              <Text style={styles.outlineButtonText}>
                Cancel Check-In
              </Text>
            </TouchableOpacity>
          )}

          {/* Error */}
          {isError && (
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={onClose}
            >
              <Text style={styles.primaryButtonText}>Got it</Text>
            </TouchableOpacity>
          )}

          {/* Out of Range */}
          {isOutOfRange && (
            <>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={onForceCheckIn}
              >
                <Text style={styles.primaryButtonText}>
                  Check-in Anyway
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.outlineButton, { marginTop: 12 }]}
                onPress={onCancel}
              >
                <Text style={styles.outlineButtonText}>
                  Cancel Check-In
                </Text>
              </TouchableOpacity>
            </>
          )}

          {/* Outlet Location Missing */}
          {isOutletMissing && (
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={onClose}
            >
              <Text style={styles.primaryButtonText}>Got it</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </EmptyModalComponent>
  );
};

export default FetchLocationBottomSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 24,
    paddingBottom: 16,
  },

  content: {
    alignItems: "center",
    paddingHorizontal: 24,
  },

  iconWrapper: {
    padding: 12,
    marginBottom: 20,
  },

  locationIcon: {
    width: 56,
    height: 56,
    resizeMode: "contain",
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    textAlign: "center",
    marginBottom: 6,
  },

  subTitle: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    textAlign: "center",
    lineHeight: 20,
  },

  footer: {
    marginTop: 28,
    paddingHorizontal: 16,
  },

  primaryButton: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },

  primaryButtonText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: 16,
    fontWeight: "600",
  },

  outlineButton: {
    borderWidth: 1,
    borderColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },

  outlineButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },
});

