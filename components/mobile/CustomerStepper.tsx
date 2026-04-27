import { Image, StyleSheet, Text, View } from "react-native";

type Props = {
  step: 1 | 2 | 3;
};

const stepImages = {
  1: require("../../assets/images/form-step1.png"),
  2: require("../../assets/images/form-step2.png"),
  3: require("../../assets/images/form-step3.png"),
};

const labels = ["Basic Info", "Target Categories", "Basket Schemes"];

export default function CustomerStepper({ step }: Readonly<Props>) {
  return (
    <View style={styles.container}>
      {/* Stepper Image */}
      <Image
        source={stepImages[step]}
        style={styles.image}
        resizeMode="contain"
      />

      {/* Labels */}
      <View style={styles.labelRow}>
        {labels.map((label, index) => {
          const active = index + 1 === step;

          return (
            <Text
              key={label}
              style={[styles.label, active && styles.labelActive]}
              // numberOfLines={1}
            >
              {label}
            </Text>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    alignItems: "center",
    // marginHorizontal: 10,
  },

  image: {
    height: 25,
    // width: '100%',
  },

  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    width: '80%',
  },

  label: {
    fontSize: 12,
    color: "#8C8C8C",
    // textAlign: "center",
  },

  labelActive: {
    color: "#1E1E1E",
    fontWeight: "600",
  },
});




