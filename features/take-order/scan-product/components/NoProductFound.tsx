import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  visible: boolean;
  onClose: () => void;
  onScanAgain?: () => void;
};

export const NoProductFound = ({
  visible,
  onClose,
  onScanAgain,
}: Props) => {
  return (
    <EmptyModalComponent visible={visible} onClose={onClose}>
      <View style={styles.container}>
        {/* Icon */}
        <View style={styles.iconWrapper}>
          <Ionicons name="alert-circle" size={32} color="#AC2929" />
        </View>

        {/* Title */}
        <Text style={styles.title}>No Product Found</Text>

        {/* Description */}
        <Text style={styles.description}>
          We couldn’t find a product with the scanned bar code.
        </Text>

        {/* Button */}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => onScanAgain?.()}
        >
          <Text style={styles.primaryText}>Scan Again</Text>
        </TouchableOpacity>
      </View>
    </EmptyModalComponent>
  );
};

const FONT = "Archivo-VariableFont_wdth-wght";

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 20,
  },

  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#FDECEC",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  title: {
    fontFamily: FONT,
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    marginBottom: 8,
  },

  description: {
    fontFamily: FONT,
    fontSize: 16,
    fontWeight: "400",
    color: "#545454",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },

  primaryButton: {
    backgroundColor: "#000",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: "100%",
  },

  primaryText: {
    fontFamily: FONT,
    fontSize: 14,
    fontWeight: "600",
    color: "#FFF",
    textAlign: "center",
  },
});
