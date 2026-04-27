import appTheme from "@/constants/theme";
import {
  GestureResponderEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";


type Props = {
  label?: string;
  onPress: (event: GestureResponderEvent) => void;
};

const FloatingActionButton = ({ label, onPress }: Props) => {

  const iconOnly = !label;

  return (
    <TouchableOpacity
      style={[styles.fab, iconOnly && styles.roundFab]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Text style={styles.plus}>+</Text>

      {!iconOnly && (
        <Text style={styles.text}>
          {label}
        </Text>
      )}

    </TouchableOpacity>
  );
};

export default FloatingActionButton;

const styles = StyleSheet.create({

  fab: {
    position: "absolute",
    bottom: 70,
    right: 20,

    backgroundColor: appTheme.COLORS.color1E1E1E,

    paddingVertical: 10,
    paddingHorizontal: 18,

    borderRadius: 30,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    shadowColor: appTheme.COLORS.color000000,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },

  roundFab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },

  plus: {
    fontSize: 26,
    color: appTheme.COLORS.colorFFFFFF,
    fontWeight: "300",
    textAlign: "center",
    marginBottom: 2,
    marginStart: 2
  },

  text: {
    fontSize: 14,
    color: appTheme.COLORS.colorFFFFFF,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    marginLeft: 6,
  },

});