
import appTheme, { FONT_FAMILY } from '@/constants/theme';
import FilterButton from '@/features/dashboard/components/FilterButton';
import { SIZES } from '@/features/dashboard/constants';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const DATA = [
  { id: '1', rank: '1st', name: 'Yadava Motor Parts' },
  { id: '2', rank: '2nd', name: 'Rajesh Auto' },
  { id: '3', rank: '3rd', name: 'Vikram Wheels' },
  { id: '4', rank: '4th', name: 'Anita Autos' },
  { id: '5', rank: '5th', name: 'Suresh Cycles' },
  { id: '6', rank: '6th', name: 'Pooja Motors' },
  { id: '7', rank: '7th', name: 'Aman Vehicles' },
  { id: '8', rank: '8th', name: 'Deepak Drives' },
];

export default function TopCustomers() {
  const [dateRange, setDateRange] = React.useState('This Month');
  const renderItem = ({ item }: any) => (
    <View style={styles.row}>
      <View style={styles.leftRow}>
        <View style={styles.rankBox}>
          <Text style={styles.rankText}>{item.rank}</Text>
        </View>
        <Text style={styles.name}>{item.name}</Text>
      </View>

      <Text style={styles.amount}>
        ₹117,850 <Text style={styles.orders}>4 Orders</Text>
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ChevronLeft size={22} color={appTheme.COLORS.color1E1E1E} />
        </TouchableOpacity>

        <Text style={styles.title}>
          Customers with Highest Order Value
        </Text>

        <View style={{ width: 22 }} />
      </View>

      <View style={styles.container}>
        <FilterButton selectedValue={dateRange} onChange={setDateRange} />
        <FlatList
          data={DATA}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF
  },
  container: {
    padding: SIZES.padding,
    gap: 12,
    flex:1,
    backgroundColor: appTheme.COLORS.colorF4F8FC
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    paddingVertical: 12,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont
  },
  row: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankBox: {
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 12,
  },
  rankText: {
    fontSize: 12,
    fontWeight: '500',
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont
  },
  name: {
    fontSize: 14,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: '500',
    color: appTheme.COLORS.color545454,
  },
  amount: {
    fontSize: 14,
    fontWeight: '600',
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont
  },
  orders: {
    fontSize: 12,
    fontWeight: '400',
    color: appTheme.COLORS.color545454,
    fontFamily: FONT_FAMILY.archivoFont
  },
});