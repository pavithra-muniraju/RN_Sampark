import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Feather } from "@expo/vector-icons";
import ScheduleTypeSelector from "./ScheduleTypeSelector";



type Props = {
  customer: {
    id: string;
    name: string;
    code: string;
  };
  expanded: boolean;
  onToggle: () => void;
  onTrash: () => void;
};

const EditCustomerCard = ({ customer, expanded, onToggle, onTrash }: Props) => {

  return (
    <View style={[styles.card, expanded && styles.expandedCard]}>

      <View style={styles.row}>

        <Image
          source={require("../../../assets/images/retailer.jpg")}
          style={styles.image}
        />

        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{customer.name}</Text>
          <Text style={styles.code}>{customer.code}</Text>
        </View>

        <TouchableOpacity onPress={onToggle}>
          <Feather
            name={expanded ? "minus" : "plus"}
            size={20}
            color="#000"
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={onTrash}>
          <Feather name="trash-2" size={20} color="red" />
        </TouchableOpacity>

      </View>

      {expanded && (
        <ScheduleTypeSelector />
      )}

    </View>
  );
};

export default EditCustomerCard;

const styles = StyleSheet.create({

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 14,
    padding: 14,
  },

  expandedCard: {
    borderWidth: 1,
    borderColor: "#000",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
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

  deleteBtn: {
    marginLeft: 14,
  },
});