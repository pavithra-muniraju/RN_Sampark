import React from "react";
import { StyleSheet, View } from "react-native";
import ContactRow from "./ContactRow";

const SupportContactCard = ({ phone, email }: any) => {
  return (
    <View style={styles.card}>
      <ContactRow
        icon="phone"
        label="Contact no."
        value={phone}
      />

      <ContactRow
        icon="mail"
        label="Email ID"
        value={email}
      />
    </View>
  );
};

export default SupportContactCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginTop: 16,
    elevation: 3,
  },
});