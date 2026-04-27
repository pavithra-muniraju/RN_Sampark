import appTheme, { FONT_FAMILY } from '@/constants/theme';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface WeekSelectorProps {
  weeks: string[];
  active: string;
  setActive: (w: string) => void;
}

const WeekSelector = ({ weeks, active, setActive }: WeekSelectorProps) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
  <View style={styles.weekRow}>
    {weeks.map(w => (
      <TouchableOpacity key={w} style={[styles.weekBtn, active === w && styles.weekBtnActive]} onPress={() => setActive(w)}>
        <Text style={[styles.weekText, active === w && styles.weekTextActive]}>{w}</Text>
      </TouchableOpacity>
    ))}
  </View>
  </ScrollView>
);

const styles = StyleSheet.create({
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  weekBtn: {
    borderRadius: 8,
    paddingHorizontal: 16,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },
  weekBtnActive: {
    backgroundColor: '#111',
  },
  weekText: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
    fontWeight: '400',
    fontFamily: FONT_FAMILY.archivoFont,
  },
  weekTextActive: {
    color: appTheme.COLORS.colorFFFFFF,
     fontWeight: '700',
    fontFamily: FONT_FAMILY.archivoFont,
  },
});

export default WeekSelector;
