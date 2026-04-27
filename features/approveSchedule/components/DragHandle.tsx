import React from "react";
import { StyleSheet, View } from "react-native";

const DragHandle = () => {
  return (
    <View style={styles.container}>
      <View style={styles.bar} />
    </View>
  );
};

export default DragHandle;

const styles = StyleSheet.create({

  container: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },

  bar: {
    width: 40,
    height: 4,
    borderRadius: 10,
    backgroundColor: "#ccc",
  },
});