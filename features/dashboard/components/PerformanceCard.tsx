import appTheme from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface PerformanceCardProps {
  title: string;
  achievedLabel: string;
  targetLabel: string;
  achievedValue: string;
  targetValue: string;
  progressPercent: number; // 0-100
  progressColor: string;
}

const COLORS = {
  card: '#FFF',
  text: '#111',
  gray: '#888',
  lightGray: '#E9EDF3',
};

const PerformanceCard = ({
  title,
  achievedLabel,
  targetLabel,
  achievedValue,
  targetValue,
  progressPercent,
  progressColor,
}: PerformanceCardProps) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${progressPercent}%`,
              backgroundColor: progressColor,
            },
          ]}
        />
      </View>

      <View style={styles.row}>
        <View>
          <View style={styles.labelRow}>
            <View style={[styles.dot, { backgroundColor: progressColor }]} />
            <Text style={styles.label}>{achievedLabel}</Text>
          </View>
          <Text style={styles.value}>{achievedValue}</Text>
        </View>

        <View>
          <View style={styles.labelRow}>
            <View style={[styles.dot, { backgroundColor: appTheme.COLORS.colorE1EBF5 }]} />
            <Text style={styles.label}>{targetLabel}</Text>
          </View>
          <Text style={styles.value}>{targetValue}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    elevation: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: appTheme.COLORS.color1E1E1E,
    // marginBottom: 12,
  },
  progressTrack: {
    height: 8,
    backgroundColor: appTheme.COLORS.colorE1EBF5,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 14,
    marginTop: 15
  },
  progressFill: {
    height: 8,
    borderRadius: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '400',
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoFont
  },
  value: {
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoFont
  },
});

export default PerformanceCard;
