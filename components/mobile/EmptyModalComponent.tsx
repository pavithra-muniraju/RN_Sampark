

import React from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Props {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  disableOutsideTap: boolean;
}

export const EmptyModalComponent = ({
  visible,
  onClose,
  children,
  disableOutsideTap = false,
}: Props) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Overlay */}
        <TouchableWithoutFeedback 
          onPress={() => {
            if (!disableOutsideTap) {
              Keyboard.dismiss();
              onClose();
            }
          }}
        >
          <View style={styles.overlay}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <SafeAreaView edges={["bottom"]} style={styles.sheetContainer}>
              {children}
            </SafeAreaView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.3)",
  },

  // sheetContainer: {
  //   width: "100%",
  // },

  sheetContainer: {
  width: "100%",
  backgroundColor: "#fff",
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  paddingBottom: 20,
  maxHeight: "80%",
}
});