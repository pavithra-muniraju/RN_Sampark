import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

interface Props {
  color: string,
}
export const CustomLoaderPillsType = ({ color = "#FFFFFF" }: Props) => {
  const a1 = useRef(new Animated.Value(1)).current;
  const a2 = useRef(new Animated.Value(0)).current;
  const a3 = useRef(new Animated.Value(0)).current;

  const pulse = (anim: Animated.Value) =>
    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1,
        duration: 120,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }),
      Animated.timing(anim, {
        toValue: 0,
        duration: 120,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }),
    ]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        pulse(a1), // LEFT
        pulse(a2), // CENTER
        pulse(a3), // RIGHT
      ])
    ).start();
  }, []);

  const pillStyle = (anim: Animated.Value) => ({
    transform: [
      {
        scaleY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.6, 1],
        }),
      },
    ],
    opacity: anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.4, 1],
    }),
    backgroundColor: color, // Apply dynamic color here
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.pill, pillStyle(a1), { backgroundColor: color }]} />
      <Animated.View style={[styles.pill, pillStyle(a2), { backgroundColor: color }]} />
      <Animated.View style={[styles.pill, pillStyle(a3), { backgroundColor: color }]} />
    </View>
  );
};



const styles = StyleSheet.create({
  container: {
    width: 64,
    height: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  pill: {
    width: 12,
    height: 24,
    borderRadius: 12,
    // Background color is now handled dynamically in pillStyle
  },
});
