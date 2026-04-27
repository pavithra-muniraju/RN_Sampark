import appTheme from "@/constants/theme";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const ScheduleTypeSelector = () => {

  const [type, setType] = useState("VISIT");

  return (
    <View style={styles.container}>

      <View style={styles.divider} />

      <Text style={styles.title}>Schedule Type</Text>

      <View style={styles.row}>

        <TouchableOpacity
          style={styles.option}
          onPress={() => setType("VISIT")}
        >
          <MaterialIcons name={type === "VISIT" ? 'radio-button-on' : 'radio-button-off'} color={appTheme.COLORS.color1E1E1E} size={25} />
          <Text>Schedule Visit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.option}
          onPress={() => setType("CALL")}
        >
          <MaterialIcons name={type === "CALL" ? 'radio-button-on' : 'radio-button-off'} color={appTheme.COLORS.color1E1E1E} size={25} />
          <Text>Schedule Call</Text>
        </TouchableOpacity>

      </View>

    </View>
  );
};

export default ScheduleTypeSelector;

const styles = StyleSheet.create({

  container: {
    marginTop: 10,
  },

  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 10,
  },

  title: {
    fontWeight: "600",
    marginBottom: 10,
  },

  row: {
    flexDirection: "row",
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 20,
  },

  radio: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderRadius: 20,
    marginRight: 8,
  },

  active: {
    backgroundColor: "#000",
  },
});