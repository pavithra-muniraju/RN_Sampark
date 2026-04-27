import appTheme from '@/constants/theme';
import FilterButton from '@/features/dashboard/components/FilterButton';
import { SIZES } from '@/features/dashboard/constants';
import * as FileSystem from 'expo-file-system/legacy';
import { router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as XLSX from 'xlsx';
import DashboardHeader from '../../components/DashboardHeader';

const DATA = [
  { id: '1', name: 'Nisha Auto Motors', date: '12 Mar 2025' },
  { id: '2', name: 'Haribol automotors', date: '29 Mar 2025' },
  { id: '3', name: 'Yadav Auto', date: '15 May 2025' },
  { id: '4', name: 'Narayana Automotors', date: '4 Jun 2025' },
  { id: '5', name: 'Dwarkadhish Motors', date: '31 Oct 2025' },
  { id: '6', name: 'Rajadhiraj Motors', date: '1 Nov 2025' },
  { id: '7', name: 'Keshav Motors', date: '23 Dec 2025' },
  { id: '8', name: 'Krushna Automotors', date: '25 Dec 2025' },
];

export default function UntouchedCustomersScreen() {
  const [dateRange, setDateRange] = React.useState('This Month');

  const exportExcel = async () => {
    try {
      // Prepare data for Excel (clean headers)
      const listData = DATA.map((item) => ({
        "Customer Name": item.name,
        "Last Visited On": item.date,
      }));

      const worksheet = XLSX.utils.json_to_sheet(listData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Untouched Customers");

      const wbout = XLSX.write(workbook, {
        type: "base64",
        bookType: "xlsx",
      });

      const uri =
        FileSystem.documentDirectory + "UntouchedCustomersReport.xlsx";

      await FileSystem.writeAsStringAsync(uri, wbout, {
        encoding: FileSystem.EncodingType.Base64,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert("Error", "Sharing not available on this device");
      }
    } catch (error) {
      console.log("Excel Export Error:", error);
      Alert.alert("Error", "Failed to export report");
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.row}>
      <Text style={styles.customerName}>{item.name}</Text>

      <View style={styles.dateBadge}>
        <Text style={styles.dateText}>{item.date}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <DashboardHeader title='Untouched Customers' onBack={() => router.back()} showDownloadButton onPressRightComponent={exportExcel} />

      <View style={styles.container}>
        <Text style={styles.subtitle}>
          Customers with no visit within more than last 30 days
        </Text>

        <FilterButton selectedValue={dateRange} onChange={setDateRange} />

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>420</Text>
            <Text style={styles.statLabel}>Total Customers</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>
              100 <Text style={styles.percent}>(23%)</Text>
            </Text>
            <Text style={styles.statLabel}>Untouched Customers</Text>
          </View>
        </View>

        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderText}>Customer Name</Text>
          <Text style={styles.tableHeaderText}>Last Visited On</Text>
        </View>

        {/* List */}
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
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    flex: 1
  },
  download: {
    textDecorationLine: 'underline'
  },
  subtitle: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    marginBottom: 12,
    fontWeight: '500'
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    alignSelf: 'flex-start',
    marginBottom: 16,
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 8
  },
  statBox: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    padding: 16,
    borderRadius: 16,
    marginRight: 10,
  },
  statNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
    color: appTheme.COLORS.color545454
  },
  percent: {
    color: appTheme.COLORS.color8C8C8C,
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    padding: 12,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  tableHeaderText: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
    alignItems: 'center'
  },
  customerName: {
    fontSize: 12,
    fontWeight: '500',
    color: appTheme.COLORS.color1E1E1E
  },
  dateBadge: {
    backgroundColor: appTheme.COLORS.colorFFE2E2,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 24,
  },
  dateText: {
    fontSize: 12,
    color: appTheme.COLORS.colorF03726
  },
});