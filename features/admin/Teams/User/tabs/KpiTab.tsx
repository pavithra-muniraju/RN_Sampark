import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY, } from '@/constants/theme'; 
import { Search } from 'lucide-react-native';

const SearchIcon = Search as any;

// Updated Mock Data to perfectly match the design's visual format
const KPI_DATA = [
  { id: '1', title: 'HGP Retail Sold', achieved: '₹2.1L', target: '₹5.6L', progress: 37, color: COLORS.colorAC2929 }, // Red
  { id: '2', title: 'HGP Retail Sold', achieved: '', target: '', progress: 0, color: COLORS.colorEEEEEE, noTarget: true }, // Empty
  { id: '3', title: 'HGP Retail Sold', achieved: '₹2.1L', target: '₹5.6L', progress: 100, color: COLORS.color09AE35 }, // Green
  { id: '4', title: 'HGP Retail Sold', achieved: '₹2.1L', target: '₹5.6L', progress: 75, color: COLORS.colorF9D84C }, // Yellow
  { id: '5', title: 'Chain Sprocket Kit', achieved: '1200', target: '1600 Pcs', progress: 75, color: COLORS.colorF9D84C }, 
  { id: '6', title: 'Brake Shoe Sale', achieved: '1456', target: '10000 Pcs', progress: 14, color: COLORS.colorAC2929 }, 
  { id: '7', title: 'Piston Ring Kit', achieved: '120', target: '120 Pcs', progress: 100, color: COLORS.color09AE35 }, 
];

export default function KpiTab() {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter logic for the search bar
  const filteredData = KPI_DATA.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderItem = ({ item }: { item: typeof KPI_DATA[0] }) => {
    return (
      <View style={styles.kpiRow}>
        {/* Column 1: Title */}
        <Text style={styles.kpiTitle}>{item.title}</Text>
        
        {/* Column 2: Progress Bar Area */}
        <View style={styles.progressSection}>
          <View style={[styles.progressBarBg, item.noTarget && { backgroundColor: COLORS.colorEEEEEE }]}>
            <View style={[styles.progressBarFill, { width: `${item.progress}%`, backgroundColor: item.color }]} />
          </View>
        </View>

        {/* Column 3: Values Area */}
        <View style={styles.valueSection}>
          {item.noTarget ? (
            <View style={styles.noTargetLabelBox}>
              <View style={styles.greyDot} />
              <Text style={styles.noTargetText}>Target Not Set</Text>
            </View>
          ) : (
            <Text>
              <Text style={styles.valueAchieved}>{item.achieved}</Text>
              <Text style={styles.valueTarget}> /{item.target}</Text>
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      
      {/* Moved header outside the card to match other tabs */}
      <View style={styles.header}>
        <Text style={styles.title}>KPI</Text>
      </View>

      <View style={styles.card}>
        {/* Search Bar inside the Card */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <SearchIcon size={16} color={COLORS.color8C8C8C} /> {/* Increased slightly to match input */}
            <TextInput 
              placeholder="Search by KPI Name" 
              style={styles.searchInput}
              placeholderTextColor={COLORS.color8C8C8C}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No KPIs found</Text>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 8 }, 
  
  // Matched exactly to ActivityHistoryTab & TeamHierarchyTab header
  header: { borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, paddingBottom: 16, marginBottom: 4 },
  title: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  
  card: { flex: 1, backgroundColor: COLORS.colorFFFFFF, overflow: 'hidden' }, 
  
  // Search Bar
  searchContainer: { paddingBottom: 16 }, // Removed top padding, increased bottom slightly
  searchBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, gap: 10, maxWidth: 310 }, // Matched styling to previous search boxes
  searchInput: { flex: 1, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, outlineStyle: 'none' } as any,

  // Flatlist Content
  listContent: { paddingBottom: 24, gap: 12 }, // Aligned bottom padding

  // Row Layout 
  kpiRow: { 
    flex: 1,
    maxWidth: 600, // Increased slightly so content breathes better on Web
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 12, // Increased padding
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.colorEEEEEE,
    borderRadius: 8,
    backgroundColor: COLORS.colorFFFFFF
  }, 
  
  kpiTitle: { flex: 1.5, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  
  progressSection: { flex: 1.5, flexDirection: 'row', alignItems: 'center', paddingRight: 18 },
  progressBarBg: { flex: 1, height: 6, backgroundColor: COLORS.colorF4F8FC, borderRadius: 3, overflow: 'hidden' }, 
  progressBarFill: { height: '100%', borderRadius: 3 }, 
  
  valueSection: { flex: 1, alignItems: 'flex-end', justifyContent: 'center' },
  valueAchieved: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  valueTarget: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 }, // Changed to matching colors/sizes
  
  noTargetLabelBox: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  greyDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.colorD9D9D9 },
  noTargetText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  
  emptyText: { textAlign: 'center', padding: 24, color: COLORS.color8C8C8C, fontFamily: FONT_FAMILY.archivoRegular, fontSize: SIZES.fontSizeXM }
});