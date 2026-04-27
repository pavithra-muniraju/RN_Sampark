import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const FooterActions = () => {
  return (
    <View style={styles.container}>

      <TouchableOpacity style={styles.reject}>
        <Text style={styles.rejectText}>
          Reject
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.approve}>
        <Text style={styles.approveText}>
          Approval
        </Text>
      </TouchableOpacity>

    </View>
  );
};

export default FooterActions;

const styles = StyleSheet.create({

  container: {
    flexDirection: "row",
    padding: 20,
    backgroundColor: "#fff",
  },

  reject: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginRight: 10,
  },

  approve: {
    flex: 1,
    backgroundColor: "#000",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },

  rejectText: {
    fontWeight: "600",
  },

  approveText: {
    color: "#fff",
    fontWeight: "600",
  },
});