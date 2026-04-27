import React, { useState } from "react";
import {
    LayoutAnimation,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    UIManager,
    View,
} from "react-native";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

const Section = ({ title, isOpen, onPress, children }:any) => {
  return (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          onPress();
        }}
      >
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.arrow}>{isOpen ? "▲" : "▼"}</Text>
      </TouchableOpacity>

      {isOpen && <View style={styles.sectionBody}>{children}</View>}
    </View>
  );
};

export default function CreateNewCustomer() {
  const [active, setActive] = useState(0);

  const toggle = (index:any) => {
    setActive(active === index ? null : index);
  };

  return (
    <View style={styles.container}>
      <ScrollView>

        <Text style={styles.heading}>Create New Customer</Text>

        {/* CUSTOMER DETAILS */}
        <Section
          title="Customer Details *"
          isOpen={active === 0}
          onPress={() => toggle(0)}
        >
          <TextInput placeholder="Customer Name *"  style={styles.input} />
          <TextInput placeholder="Mobile Number *" style={styles.input} />

          <View style={styles.row}>
            <TextInput placeholder="Customer Category *" style={styles.halfInput} />
            <TextInput placeholder="GST Category *" style={styles.halfInput} />
          </View>

          <View style={styles.row}>
            <TextInput placeholder="GST" style={styles.halfInput} />
            <TextInput placeholder="HGPD/PD Code" style={styles.halfInput} />
          </View>

          <TouchableOpacity style={styles.dropdown}>
            <Text>Foster Retailer: Yes ▼</Text>
          </TouchableOpacity>
        </Section>

        {/* ADDRESS */}
        <Section
          title="Address Details *"
          isOpen={active === 1}
          onPress={() => toggle(1)}
        >
          <TextInput placeholder="Address Line 1" style={styles.input} />
          <TextInput placeholder="City" style={styles.input} />
        </Section>

        {/* ASSIGNMENT */}
        <Section
          title="Assignment Information *"
          isOpen={active === 2}
          onPress={() => toggle(2)}
        >
          <TouchableOpacity style={styles.dropdown}>
            <Text>Assign PDSE ▼</Text>
          </TouchableOpacity>

          <TextInput placeholder="Search PDSE ID or Name" style={styles.input} />
        </Section>

        {/* CONTACT */}
        <Section
          title="Primary Contact Person Information *"
          isOpen={active === 3}
          onPress={() => toggle(3)}
        >
          <TextInput placeholder="Contact Name" style={styles.input} />
          <TextInput placeholder="Contact Number" style={styles.input} />
        </Section>

      </ScrollView>

      {/* FOOTER BUTTONS */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.prevBtn}>
          <Text>Previous</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.nextBtn}>
          <Text style={{ color: "#fff" }}>Next</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6f8",
  },

  heading: {
    fontSize: 18,
    fontWeight: "600",
    margin: 16,
  },

  section: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 10,
    overflow: "hidden",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "500",
  },

  arrow: {
    fontSize: 16,
  },

  sectionBody: {
    padding: 16,
    borderTopWidth: 1,
    borderColor: "#eee",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: "#fafafa",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  halfInput: {
    width: "48%",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: "#fafafa",
  },

  dropdown: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fafafa",
    marginBottom: 12,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#fff",
  },

  prevBtn: {
    padding: 12,
    backgroundColor: "#e0e0e0",
    borderRadius: 8,
    width: "45%",
    alignItems: "center",
  },

  nextBtn: {
    padding: 12,
    backgroundColor: "#111",
    borderRadius: 8,
    width: "45%",
    alignItems: "center",
  },
});