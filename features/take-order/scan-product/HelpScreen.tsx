import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FONT = "Archivo-VariableFont_wdth-wght";

const HelpScreen = () => {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Help</Text>
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {/* Q1 */}
          <Text style={styles.question}>
            What does “Scan Barcode” mean?
          </Text>
          <Text style={styles.answer}>
            Corem ipsum dolor sit amet, consectetur adipiscing elit. Nunc
            vulputate libero et velit interdum, ac aliquet odio mattis.
          </Text>

          <View style={styles.divider} />

          {/* Q2 */}
          <Text style={styles.question}>
            I can’t scan the Barcode
          </Text>
          <Text style={styles.answer}>
            Corem ipsum dolor sit amet, consectetur adipiscing elit. Nunc
            vulputate libero et velit interdum, ac aliquet odio mattis.
          </Text>

          <View style={styles.divider} />

          {/* Q3 */}
          <Text style={styles.question}>
            I can’t find the product using barcode
          </Text>

          <Text style={styles.answer}>
            Corem ipsum dolor sit amet, consectetur adipiscing elit.
          </Text>

          <Text style={styles.answer}>1. Nunc vulputate libero et velit interdum, ac ali</Text>
          <Text style={styles.answer}>2. Nunc vulputate libero et velit interdum, ac aliquet odio matt</Text>
          <Text style={styles.answer}>3. Nunc vulputate libero</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F8FC",
  },

  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },

  headerTitle: {
    fontFamily: FONT,
    fontSize: 20,
    fontWeight: "500",
    lineHeight: 20,
    color: "#000",
  },

  /* Content */
  content: {
    padding: 16,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
  },

  question: {
    fontFamily: FONT,
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 16,
    color: "#000",
    marginBottom: 8,
  },

  answer: {
    fontFamily: FONT,
    fontSize: 16,
    fontWeight: "400",
    lineHeight: 24,
    color: "#545454",
    marginBottom: 8,
  },

  divider: {
    height: 1,
    backgroundColor: "#EAEAEA",
    marginVertical: 16,
  },
});


export default HelpScreen;