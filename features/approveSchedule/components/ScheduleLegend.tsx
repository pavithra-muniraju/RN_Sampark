import React from "react";
import { StyleSheet, Text, View } from "react-native";

const ScheduleLegend = () => {

  const Item = ({ color, label }) => (
    <View style={styles.item}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.text}>{label}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Item color="#A9E2A5" label="Scheduled" />
      {/* <Item color="#E4C7EF" label="Modified" />
      <Item color="#B8E1F0" label="Holiday" /> */}
    </View>
  );
};

export default ScheduleLegend;

const styles = StyleSheet.create({

  container: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 16,
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 10,
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 10,
    marginRight: 6,
  },

  text: {
    fontSize: 12,
    color: "#333",
  },

});