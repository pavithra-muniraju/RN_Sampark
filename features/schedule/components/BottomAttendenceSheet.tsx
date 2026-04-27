


import appTheme from "@/constants/theme";
import { getName } from "@/services/authStorage";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView } from "react-native-safe-area-context";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type Props = {
  profileImage?: ImageSourcePropType;
  toggleValue: boolean;
  onToggle: (value: boolean) => void;
  isVisible: boolean;
  onClose: () => void;
};

/* -------------------------------------------------------------------------- */

const BottomAttendanceSheet = ({
  profileImage = require("../../../assets/images/user.jpg"),
  toggleValue,
  onToggle,
  isVisible,
  onClose,
}: Props) => {

const [name, setName] = useState<string | null>(null);

   useEffect(() => {
      (async () => {
        const userName = await getName();
        setName(userName);
      })();
    }, []);
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.7}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      animationInTiming={450}
      animationOutTiming={300}
      useNativeDriver
      style={styles.modal}
      statusBarTranslucent
    >
      <SafeAreaView style={styles.container}>
        {/* Drag Bar */}
        <View style={styles.barLine} />

        {/* Close Button */}
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={onClose}
        >
          {/* <Image
            source={require("../../../assets/images/close-circle.png")}
            style={{ width: 24, height: 24 }}
          /> */}
          <MaterialCommunityIcons name="close-circle-outline" size={24} color={appTheme.COLORS.color000000} />
        </TouchableOpacity>

        {/* Profile */}
        <Image
          source={profileImage}
          style={styles.profileImage}
        />

        {/* Greeting */}
        <Text style={styles.greeting}>
          Hi {name} 👋
        </Text>

        {/* Title */}
        <Text style={styles.title}>
          Mark your attendance
        </Text>

        {/* Custom Switch */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onToggle(!toggleValue)}
          style={[
            styles.switchContainer,
            toggleValue && styles.switchActive,
          ]}
        >
          <Text
            style={[
              styles.switchLabel,
              toggleValue &&
                styles.switchLabelActive,
            ]}
          >
            {toggleValue ? "Duty On" : "Duty Off"}
          </Text>

          <View
            style={[
              styles.switchThumb,
              toggleValue
                ? styles.thumbRight
                : styles.thumbLeft,
            ]}
          />
        </TouchableOpacity>
      </SafeAreaView>
    </Modal>
  );
};

export default BottomAttendanceSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },

  container: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    width: "100%",
    paddingHorizontal: 22,
    paddingBottom: 35,
    paddingTop: 55,
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    alignItems: "center",
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: -4 },
    // shadowOpacity: 0.06,
    // shadowRadius: 12,
    // elevation: 10,
  },

  barLine: {
    width: "20%",
    height: 4,
    backgroundColor: appTheme.COLORS.colorD3D3D3,
    alignSelf: "center",
    position: "absolute",
    top: 15,
    borderRadius: 3,
  },

  closeBtn: {
    position: "absolute",
    right: 20,
    top: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  profileImage: {
    width: 48,
    height: 48,
    borderRadius: 90,
    marginBottom: 10,
  },

  greeting: {
    fontSize: 16,
    lineHeight: 16,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontWeight: "400",
    marginBottom: 10,
  },

  title: {
    fontSize: 20,
    lineHeight: 24,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontWeight: "700",
    color: appTheme.COLORS.colorAC2929,
    marginBottom: 18,
  },

  /* ---------------- CUSTOM SWITCH ---------------- */

  switchContainer: {
    width: 90,
    height: 25,
    borderRadius: 30,
    backgroundColor: appTheme.COLORS.color8C8C8C,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    marginTop: 15,
  },

  switchActive: {
    backgroundColor: appTheme.COLORS.color09AE35,
  },

  switchLabel: {
    fontSize: 12,
    color: appTheme.COLORS.colorFFFFFF,
    fontWeight: "600",
  },

  switchLabelActive: {
    color: appTheme.COLORS.colorFFFFFF,
  },

  switchThumb: {
    width: 18,
    height: 18,
    borderRadius: 13,
    backgroundColor: "#fff",
    position: "absolute",
    top: 3,
  },

  thumbLeft: {
    left: 1,
  },

  thumbRight: {
    right: 1,
  },
});
