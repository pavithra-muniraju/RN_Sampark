import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY, } from '@/constants/theme'; // 👉 Added FONT_SIZES

const USER_INFO_DATA = [
  { id: '1', label: 'ID', value: '258033' },
  { id: '2', label: 'Email', value: '-' },
  { id: '3', label: 'Emp-Role ID', value: '500657' },
  { id: '4', label: 'Mobile', value: '7985372139' },
  { id: '5', label: 'Role', value: 'Manager' },
  { id: '6', label: 'Created Date', value: '31 Jan 2025' },
  { id: '7', label: 'Reports To', value: 'Rahul Kumar' },
  { id: '8', label: 'Date of Joining', value: '31 Jan 2025' },
  { id: '9', label: 'Designation', value: 'HGPD' },
  { id: '10', label: 'Status', value: 'Activated' },
  { id: '11', label: 'Team Cluster', value: '-' },
  { id: '12', label: 'Area Office & Zone', value: '-' },
];

const DEVICE_DETAILS_DATA = [
  { id: '1', label: 'Device Model', value: 'OPPO CPH2119 12 S' },
  { id: '2', label: 'Last Login', value: '02 Feb 2026, 05:35 pm' },
  { id: '3', label: 'App Version', value: '9.0.0.0.26' },
];

export default function UserInfoTab() {
  const [innerTab, setInnerTab] = useState<'info' | 'device'>('info');

  const dataToRender = innerTab === 'info' ? USER_INFO_DATA : DEVICE_DETAILS_DATA;

  const renderItem = ({ item }: { item: { label: string, value: string } }) => (
    <View style={styles.dataBox}>
      <Text style={styles.label}>{item.label}</Text>
      <Text style={styles.value}>{item.value}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Inner Tabs Header */}
      <View style={styles.tabHeader}>
        <Pressable onPress={() => setInnerTab('info')} style={[styles.tabBtn, innerTab === 'info' && styles.activeTab]}>
          <Text style={[styles.tabText, innerTab === 'info' && styles.activeTabText]}>
            User Information
          </Text>
        </Pressable>
        
        <Pressable onPress={() => setInnerTab('device')} style={[styles.tabBtn, innerTab === 'device' && styles.activeTab]}>
          <Text style={[styles.tabText, innerTab === 'device' && styles.activeTabText]}>
            Device Details
          </Text>
        </Pressable>
      </View>

      {/* Data Grid */}
      <FlatList
        data={dataToRender}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.gridContainer}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap:24 },

  tabHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, gap: 24 }, 
  tabBtn: { paddingHorizontal: 8,paddingTop:6, paddingBottom:16, position: 'relative' }, 
  activeTab:{ borderBottomWidth:4, borderBottomColor:COLORS.color1E1E1E},
  tabText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color545454 },
  activeTabText: { color: COLORS.color1E1E1E, fontFamily: FONT_FAMILY.ArchivoBold },
  
  gridContainer: { gap: 24, }, 

  dataBox: { flex: 1, gap:12 }, 
  
  label: { fontSize: SIZES.fontSizeXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, }, 
  value: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
});