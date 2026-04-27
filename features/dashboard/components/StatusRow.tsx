import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants';

interface StatusRowProps {
  color: string;
  label: string;
  count: number;
  amount: string;
}

const StatusRow = ({ color, label, count, amount }: StatusRowProps) => (
  <View style={styles.row}>
    <View style={[styles.dot, { backgroundColor: color }]} />
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.count}>{count}</Text>
    <Text style={styles.amount}>{amount}</Text>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  label: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  count: {
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 8,
    color: COLORS.text,
  },
  amount: {
    fontSize: 12,
    color: COLORS.gray,
    marginLeft: 8,
  },
});

export default StatusRow;
