import appTheme from "@/constants/theme";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const Expandable = ({ title, open, onToggle, children }: any) => (
  <View style={styles.section}>
    <TouchableOpacity style={styles.sectionHeader} onPress={onToggle}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Image
        source={
          open
            ? require("../../../assets/images/arrow-up.png")
            : require("../../../assets/images/arrow-down2.png")
        }
        style={styles.arrow}
      />
    </TouchableOpacity>
    {open && <View style={{ marginTop: 12 }}>{children}</View>}
  </View>
);

export default Expandable;

const styles = StyleSheet.create({
 section: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: { fontWeight: "600" },
  arrow: { height: 16, width: 16 },
});