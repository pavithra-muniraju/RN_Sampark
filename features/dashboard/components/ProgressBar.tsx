import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../constants';

interface ProgressBarProps {
  progress: number; // 0-1
  color?: string;
}

const ProgressBar = ({ progress, color = COLORS.primary }: ProgressBarProps) => (
  <View style={styles.container}>
    <View style={[styles.bar, { width: `${progress * 100}%`, backgroundColor: color }]} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    height: 8,
    backgroundColor: COLORS.lightGray,
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 8,
  },
  bar: {
    height: 8,
    borderRadius: 8,
  },
});

export default ProgressBar;
