import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  searchText?: string;
};

const NoProductFound = ({ searchText }: Props) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconWrapper}>
        <Ionicons name="alert-circle-outline" size={32} color="#E11D48" />
      </View>

      <Text style={styles.title}>No Product Found</Text>

      <Text style={styles.subtitle}>
        We couldn’t find a product matching{" "}
        {searchText ? `"${searchText}"` : "your search"}
      </Text>
    </View>
  );
};

export default NoProductFound;

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    marginTop: '50%'
  },

  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  title: {
    fontFamily: "Archivo",
    fontWeight: "700",
    fontSize: 18,
    lineHeight: 18,
    color: "#111",
    marginBottom: 8,
  },

  subtitle: {
    fontFamily: "Archivo",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 18,
    textAlign: "center",
    color: "#6B7280",
  },
});

