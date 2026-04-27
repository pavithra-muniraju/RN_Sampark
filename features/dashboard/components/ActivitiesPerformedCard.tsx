import appTheme from '@/constants/theme';
import DashboardCard from '@/features/dashboard/components/DashboardCard';
import { StyleSheet, Text, View } from 'react-native';

const ACTIVITIES = [
  { label: 'BTL Activity', value: 2 },
  { label: 'Feedback form', value: 2 },
  { label: 'BTL Activity', value: 2 },
  { label: 'BTL Activity', value: 2 },
  { label: 'BTL Activity', value: 2 },
];

export default function ActivitiesPerformedCard() {
  return (
    <DashboardCard>
      <Text style={styles.title}>Activities Performed</Text>

      <View style={styles.totalBox}>
        <Text style={styles.totalText}>
          Total activities performed
        </Text>
        <Text style={styles.totalNumber}>134</Text>
      </View>

      {ACTIVITIES.map((item, index) => (
        <View key={index+1} style={[styles.row, index === ACTIVITIES.length - 1 && { borderBottomWidth: 0 }]}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.value}>{item.value}</Text>
        </View>
      ))}
    </DashboardCard>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  totalBox: {
    backgroundColor: '#F3EED6',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center'
  },
  totalText: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  totalNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  label: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
  value: {
    fontWeight: '700',
    fontSize: 12,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },
});