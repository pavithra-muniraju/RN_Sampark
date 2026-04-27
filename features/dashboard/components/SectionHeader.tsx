import appTheme from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import ViewDetailsButton from './ViewDetailsButton';

interface SectionHeaderProps {
  title: string;
  rightText?: string;
  onPressRight?: () => void;
}

const SectionHeader = ({ title, rightText, onPressRight }: SectionHeaderProps) => (
  <View style={styles.row}>
    <Text style={styles.title}>{title}</Text>
    {rightText ? (
      <ViewDetailsButton text={rightText} onPress={onPressRight || (() => {})} />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: appTheme.COLORS.color1E1E1E,
  },
});

export default SectionHeader;
