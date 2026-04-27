import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY, } from '@/constants/theme';
import { CheckCircle2, ChevronDown } from 'lucide-react-native'; 

const CheckCircleIcon = CheckCircle2 as any;
const ChevronDownIcon = ChevronDown as any;

const MOCK_BEAT_DATA = Array.from({ length: 10 }).map((_, i) => ({
  id: `cust_${i}`,
  customer: `Customer ${i + 1}`,
  planned: 5,
  gpsVerified: 3
}));

export default function BeatPlanTab() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('Last Month');

  const filterOptions = ['This Month', 'Last Month', 'Last 3 Months'];

  const handleSelectFilter = (option: string) => {
    setSelectedFilter(option);
    setIsDropdownOpen(false);
  };

  const renderItem = ({ item }: { item: typeof MOCK_BEAT_DATA[0] }) => (
    <View style={styles.tableRow}>
      <Text style={[styles.cellText, { flex: 2 }]}>{item.customer}</Text>
      <Text style={[styles.cellText, { flex: 1, textAlign: 'center' }]}>{item.planned}</Text>
      <Text style={[styles.cellText, { flex: 1, textAlign: 'center' }]}>{item.gpsVerified}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      
      {/* Standardized Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Beat Plan Adherence</Text>
      </View>
      
      <View style={styles.content}>
        {/* Top Stats Section */}
        <View style={styles.statsRow}>
          
          <View style={[styles.statCard, styles.progressCard]}>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: '80%' }]} />
            </View>
            <Text style={styles.progressPercentage}>80%</Text>
            <Text style={styles.progressLabel}>Beatplan Adherence</Text>
          </View>

          {/* Mini Stat Cards */}
          <View style={styles.statCard}>
            <Text style={styles.statValue}>100 visits</Text>
            <Text style={styles.statSubText}>Planned Visits</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statValue}>80 visits</Text>
            <View style={styles.verifiedRow}>
              <Text style={styles.statSubText}>GPS Verified</Text>
              <CheckCircleIcon size={12} color={COLORS.color09AE35} />
            </View>
          </View>

        </View>

        {/* Filter Row */}
        <View style={styles.filterRow}>
          <View style={styles.dropdownContainer}>
            <Pressable 
              style={styles.filterDropdownBtn} 
              onPress={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <Text style={styles.filterText}>{selectedFilter}</Text>
              <ChevronDownIcon size={14} color={COLORS.color545454} />
            </Pressable>

            {isDropdownOpen && (
              <View style={styles.dropdownMenu}>
                {filterOptions.map((opt) => (
                  <Pressable 
                    key={opt} 
                    style={({ pressed }) => [styles.dropdownOption, pressed && { backgroundColor: COLORS.colorF4F8FC }]}
                    onPress={() => handleSelectFilter(opt)}
                  >
                    <Text style={styles.dropdownOptionText}>{opt}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Table Section */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <Text style={[styles.thText, { flex: 2 }]}>Customers</Text>
            <Text style={[styles.thText, { flex: 1, textAlign: 'center' }]}>Planned</Text>
            <Text style={[styles.thText, { flex: 1, textAlign: 'center' }]}>GPS Verified</Text>
          </View>
          
          <FlatList
            data={MOCK_BEAT_DATA}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            scrollEnabled={false} 
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 8 },
  
  // Standardized Header
  header: { borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, paddingBottom: 16, marginBottom: 4 },
  title: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E }, 
  
  content: { flex: 1 },

  // Cards Layout
  statsRow: { flexDirection: 'row', alignItems: 'stretch', justifyContent: 'space-between', marginBottom: 24, gap: 16 }, 
  
  // Universal Card Style
  statCard: { flex: 1, borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, padding: 16, backgroundColor: COLORS.colorFFFFFF, justifyContent: 'center' }, 
  
  // Specific override for the progress card
  progressCard: { flex: 2, flexDirection: 'row', alignItems: 'center', gap: 12 },
  
  progressBarBg: { flex: 1, height: 6, backgroundColor: COLORS.colorEEEEEE, borderRadius: 3, overflow: 'hidden' }, 
  progressBarFill: { height: '100%', backgroundColor: COLORS.color09AE35, borderRadius: 3 }, 
  progressPercentage: { fontSize: SIZES.fontSizeS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  progressLabel: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoMedium, color: COLORS.color545454 },
  
  statValue: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E, marginBottom: 4 }, 
  statSubText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color8C8C8C },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, 
  
  // Dropdown Filter Styles
  filterRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 16, zIndex: 10 }, 
  dropdownContainer: { position: 'relative' },
  filterDropdownBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: COLORS.colorFFFFFF }, 
  filterText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  
  dropdownMenu: { position: 'absolute', top: 38, right: 0, backgroundColor: COLORS.colorFFFFFF, borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, width: 140, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3, zIndex: 100 },
  dropdownOption: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.colorF7F7F7 },
  dropdownOptionText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  
  // Table
  tableContainer: { borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, overflow: 'hidden', backgroundColor: COLORS.colorFFFFFF }, 
  tableHeader: { flexDirection: 'row', paddingVertical: 14, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE }, 
  thText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  tableRow: { flexDirection: 'row', paddingVertical: 14, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE }, 
  cellText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 }
});