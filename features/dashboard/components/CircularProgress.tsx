import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

interface CircularProgressProps {
  percent?: number | string | null;
  color: string;
}

const SIZE = 48;
const STROKE_WIDTH = 5;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const CircularProgress = ({ percent, color }: CircularProgressProps) => {
  const numericPercent = Number(percent) || 0;
  const progress = Math.min(Math.max(numericPercent, 0), 100);

  // strokeDashoffset MUST be a number (not string) — react-native-svg silently ignores string "0"
  // strokeDasharray MUST be a 2-value array [dash, gap] for reliable cross-platform rendering
  const strokeDashoffset = CIRCUMFERENCE - (CIRCUMFERENCE * progress) / 100;
  const strokeDasharray = [CIRCUMFERENCE, CIRCUMFERENCE];

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE}>
        {/* Background track */}
        <Circle
          stroke="#E5E7EB"
          fill="none"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE_WIDTH}
        />

        {/* Colored progress arc */}
        <Circle
          stroke={color}
          fill="none"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE_WIDTH}
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation={-90}
          originX={SIZE / 2}
          originY={SIZE / 2}
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SIZE,
    height: SIZE,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
});

export default CircularProgress;
