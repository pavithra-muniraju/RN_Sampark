
import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  visible: boolean;
  selectedDates?: number[];
  month?: number;
  year?: number;
  selectedUser?: string;
  selectedUserName?: string;
  allSchedules?: string;
  role?: string;
}

const ScheduleFooter = ({ visible, selectedDates, month, year, selectedUser, selectedUserName, allSchedules, role }: Props) => {
  if (!visible) return null;

  return (
    <View style={styles.footer}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push({
          pathname: "/pdsm/(stack)/create-schedule/add-customer-screen",
          params: {
            selectedDates: JSON.stringify(selectedDates || []),
            month,
            year,
            selectedUser,
            selectedUserName,
            allSchedules,
            role
          }
        })}
      >
        <Text style={styles.buttonText}>
          Schedule Customers
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default ScheduleFooter;

const styles = StyleSheet.create({

  footer: {
    position: "absolute",
    bottom: 50,
    left: 20,
    right: 20,
  },

  button: {
    backgroundColor: "#1E1E1E",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

});