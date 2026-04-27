import React from "react";
import {
    Image,
    StyleSheet,
    Text,
    View,
} from "react-native";

const CustomerScheduleCard = () => {
  return (
    <View style={styles.card}>

      <Image
        source={require("@/assets/images/retailer.jpg")}
        style={styles.image}
      />

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>
          Yadava Motors
        </Text>

        <Text style={styles.code}>
          23553-RD-432
        </Text>
      </View>

    </View>
  );
};

export default CustomerScheduleCard;

const styles = StyleSheet.create({

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginVertical: 6,
    padding: 14,
    borderRadius: 14,
  },

  image: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 10,
  },

  name: {
    fontSize: 15,
    fontWeight: "600",
  },

  code: {
    fontSize: 12,
    color: "#777",
  },
});