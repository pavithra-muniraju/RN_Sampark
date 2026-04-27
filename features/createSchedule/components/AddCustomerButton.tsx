import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";

interface Props {
  onPress?: () => void;
}

const AddCustomerButton = ({ onPress }: Props) => {

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <Text style={styles.text}>+ Add Customers</Text>
    </TouchableOpacity>
  );
};

export default AddCustomerButton;

const styles = StyleSheet.create({

  container: {
    marginHorizontal: 20,
    marginTop: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },

  text: {
    fontSize: 14,
    fontWeight: "500",
  },
});