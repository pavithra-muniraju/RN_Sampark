import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Pressable, Modal } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY, FONT_SIZES } from '@/constants/theme'; 
import { Check, X } from 'lucide-react-native';
import { DownloadIcon, SearchIcon, FilterIcon, ListIcon, Location, Calendar } from '@assets/images/svg/'

import DateRangePicker from '@components/admin/ui/DateRangePicker';
import CustomButton from '@components/admin/ui/CustomButton';

const CheckIcon = Check as any;
const XIcon = X as any;

const ACTIVITY_FILTER_OPTIONS = [
  'Show all', 'Order', 'Feedback', 'Tourvisit', 'Saleslog', 
  'Customer Stock', 'HGPD Stock', 'Payment', 'HGPD Payment'
];

const MOCK_ACTIVITIES = [
  { id: '1', type: 'Check-In', date: '30 Nov 2026', time: '12:33pm', distance: '500m away from outlet', location: 'Narayana Automobile' },
  { id: '2', type: 'Check-In', date: '30 Nov 2026', time: '12:33pm', distance: '500m away from outlet', location: 'Delhi Motors' },
  { id: '3', type: 'Check-In', date: '01 Dec 2026', time: '10:00am', distance: '1km away from outlet', location: 'Gurugram Auto' },
  { id: '4', type: 'Check-In', date: '01 Dec 2026', time: '02:15pm', distance: '200m away from outlet', location: 'Noida Spares' },
  { id: '5', type: 'Check-In', date: '30 Nov 2026', time: '12:33pm', distance: '500m away from outlet', location: 'Narayana Automobile' },
  { id: '6', type: 'Check-In', date: '30 Nov 2026', time: '12:33pm', distance: '500m away from outlet', location: 'Narayana Automobile' },
];

export default function ActivityHistoryTab() {
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>(['Order']); 
  
  // NEW: Added states for filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDateRange, setSelectedDateRange] = useState<any>(null);

  const toggleFilter = (item: string) => {
    if (item === 'Show all') {
      setSelectedFilters(['Show all']);
      return;
    }
    setSelectedFilters(prev => {
      const newFilters = prev.filter(f => f !== 'Show all');
      if (newFilters.includes(item)) {
        return newFilters.filter(f => f !== item);
      }
      return [...newFilters, item];
    });
  };

  const filteredActivities = useMemo(() => {
    return MOCK_ACTIVITIES.filter((item) => {
      // 1. Search Filter (Location)
      const matchesSearch = item.location.toLowerCase().includes(searchQuery.toLowerCase());

      // 2. Date Range Filter
      let matchesDate = true;
      
      if (selectedDateRange?.start) {
        // Create an array of month names to match your mock data
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        
        // Extract the start date object
        const startDateObj = selectedDateRange.start;
        
        // Format it to match 'DD MMM YYYY' (e.g. '30 Nov 2026')
        const day = startDateObj.getDate().toString().padStart(2, '0'); // Ensures '01' instead of '1'
        const month = months[startDateObj.getMonth()];
        const year = startDateObj.getFullYear();
        
        const formattedFilterDate = `${day} ${month} ${year}`;

        // Compare the formatted string to the item's string
        matchesDate = item.date === formattedFilterDate;
      }

      return matchesSearch && matchesDate;
    });
  }, [searchQuery, selectedDateRange]);

  const renderActivity = ({ item }: { item: typeof MOCK_ACTIVITIES[0] }) => (
    <View style={styles.activityCard}>
      <View style={styles.activityInfo}>
        <View style={styles.iconBox}>
          <Location width={14} height={14} stroke={COLORS.color1E1E1E} />
        </View>
        <View style={styles.infoText}>
          <Text style={styles.activityType}>{item.type}</Text>
          <Text style={styles.distance}>{item.distance}</Text>
        </View>
      </View>

      {viewMode === 'list' && (
        <View style={styles.locationCol}>
          <Text style={styles.location}>{item.location}</Text>
        </View>
      )}

      <View style={[styles.dateTime, viewMode === 'map' && styles.dateTimeMap]}>
        <View style={{flexDirection:'row', gap:8, alignItems: 'center'}}>
          <Text style={styles.dateTimeText}>{item.date}</Text> 
          <View style={styles.verticalDivider}></View> 
          <Text style={styles.dateTimeText}>{item.time}</Text>
        </View>

        {viewMode === 'map' && (
           <Text style={styles.locationMapText}>{item.location}</Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Modal visible={filterVisible} transparent={true} animationType="fade">
        <View style={{ flex: 1 }}>
          <Pressable style={{ height: 75 }} onPress={() => setFilterVisible(false)} />
          <View style={{ flex: 1, flexDirection: 'row' }}>
            <Pressable style={{ width: 230 }} onPress={() => setFilterVisible(false)} />
            <Pressable style={styles.filterOverlay} onPress={() => setFilterVisible(false)}>
              <Pressable style={styles.filterModal} onPress={(e) => e.stopPropagation() as any}>
                <View style={styles.filterHeader}>
                  <Text style={styles.filterTitle}>Filters</Text>
                  <Pressable onPress={() => setFilterVisible(false)} style={styles.closeBtn}>
                    <XIcon size={12} color={COLORS.color1E1E1E} />
                  </Pressable>
                </View>
                
                <View style={styles.filterList}>
                  {ACTIVITY_FILTER_OPTIONS.map((item) => {
                    const isSelected = selectedFilters.includes(item);
                    return (
                      <Pressable key={item} style={styles.checkboxRow} onPress={() => toggleFilter(item)}>
                        <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
                          {isSelected && <CheckIcon size={8} color={COLORS.colorFFFFFF} />}
                        </View>
                        <Text style={styles.checkboxLabel}>{item}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.filterFooter}>
                  <CustomButton title="Clear All" variant="outline" onPress={() => setSelectedFilters([])} style={{ flex: 1 }} />
                  <CustomButton title="Apply" onPress={() => setFilterVisible(false)} style={{ flex: 1 }} />
                </View>
              </Pressable>
            </Pressable>
          </View>
        </View>
      </Modal>
      
      <View style={styles.header}>
        <Text style={styles.title}>Activity History</Text>
      </View>
      
      <View style={styles.toolbar}>
        <View style={styles.searchBox}>
          <SearchIcon width={16} height={16} stroke={COLORS.color8C8C8C} />
          <TextInput 
            placeholder="Search by Location" 
            style={styles.searchInput} 
            placeholderTextColor={COLORS.color8C8C8C} 
            value={searchQuery} // NEW: Bind state
            onChangeText={setSearchQuery} // NEW: Update state
          />
        </View>

        <View style={styles.actionsBox}>
          <Pressable style={styles.iconBtn} onPress={() => setFilterVisible(true)}>
            <FilterIcon height={16} width={16} strokeWidth={1.4} stroke={COLORS.color1E1E1E}  />
            <Text style={styles.iconBtnText}>Filters</Text>
          </Pressable>
          
          <View style={{ position: 'relative', zIndex: 50 }}>
            {/* Added a dynamic active style in case a date is selected */}
            <Pressable 
              style={[styles.iconBtn, {height:'100%'}, selectedDateRange && { backgroundColor: COLORS.colorE1EBF5 }]} 
              onPress={() => setDatePickerVisible(!datePickerVisible)}
            >
              <Calendar width={16} height={16} stroke={COLORS.color1E1E1E} strokeWidth={1.5} />
              <Text style={styles.iconBtnText}>Date Range</Text>
            </Pressable>

            {datePickerVisible && (
              <View style={styles.datePickerWrapper}>
                <DateRangePicker 
                  visible={datePickerVisible} 
                  onClose={() => setDatePickerVisible(false)} 
                  onSelect={(range) => {
                    setSelectedDateRange(range); // NEW: Save selected date range
                    setDatePickerVisible(false);
                  }}
                />
              </View>
            )}
          </View>

          <View style={styles.toggleGroup}>
            <Pressable 
              style={[styles.toggleBtn, viewMode === 'list' && styles.toggleBtnActive]} 
              onPress={() => setViewMode('list')}
            >
                <ListIcon 
                  width={20} 
                  height={20} 
                  stroke={viewMode === 'list' ? COLORS.colorFFFFFF : COLORS.color1E1E1E} 
                  strokeWidth={1.5}
                />
            </Pressable>
            <Pressable 
              style={[styles.toggleBtn, viewMode === 'map' && styles.toggleBtnActive]} 
              onPress={() => setViewMode('map')}
            >
              <Location 
                width={20} 
                height={20} 
                stroke={viewMode === 'map' ? COLORS.colorFFFFFF : COLORS.color1E1E1E} 
                strokeWidth={1.5} 
              />            
            </Pressable>
          </View>
          <Pressable style={styles.iconBtn}>
            <DownloadIcon width={18} height={18} strokeWidth={2.5} color={COLORS.color1E1E1E} />
            <Text style={styles.iconBtnText}>Download</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.monthHeader}>November 2025</Text>

      <View style={styles.contentRow}>
        {/* NEW: Passed filteredActivities into data & added bottom padding so last item is fully scrollable */}
        <FlatList
          data={filteredActivities}
          keyExtractor={(item) => item.id}
          renderItem={renderActivity}
          style={styles.listArea}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ 
            gap: 12, 
            paddingRight: viewMode === 'map' ? 18 : 0,
            paddingBottom: 24 // Ensures scroll smoothly reaches the bottom of the list
          }} 
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: COLORS.color8C8C8C }}>No activities found.</Text>}
        />
        
        {viewMode === 'map' && (
          <View style={styles.mapArea}>
             <View style={styles.fakeMap}>
               <Text style={styles.distance}>Map Integration Placeholder</Text>
             </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap:8 },

  header:{ borderBottomWidth:1, borderBottomColor:COLORS.colorEEEEEE, paddingBottom:16, marginBottom:4},
  title: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E, },
  
  toolbar: { gap:16, flexDirection: 'row',  zIndex: 10 }, 
  searchBox: { flex:1, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, padding: 8, gap: 14, maxWidth:310, overflow:'hidden' },
  searchInput: { flex: 1, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular,  } as any,
  
  actionsBox: { flexDirection: 'row', gap: 6 },
  iconBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.color1E1E1E, borderRadius: 8, paddingHorizontal: 14, paddingVertical:7 },
  iconBtnText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  
  toggleGroup: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2,paddingVertical:2, gap: 4, borderWidth: 1, borderColor: COLORS.color1E1E1E, borderRadius: 8, overflow: 'hidden' }, 
  toggleBtn: { justifyContent: 'center', alignItems: 'center', padding: 3, borderRadius: 4, backgroundColor: COLORS.colorFFFFFF },
  toggleBtnActive: { backgroundColor: COLORS.color1E1E1E },
  
  datePickerWrapper: {
    position: 'absolute',
    top: '100%', 
    left: 0, 
    zIndex: 100,
  },

  monthHeader: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E, marginBottom: 4 },
  
  contentRow: { flexDirection: 'row', flex: 1 },
  listArea: { flex: 1 },
  mapArea: { flex: 1, backgroundColor: '#E1EBF5', borderRadius: 9, overflow: 'hidden' }, 
  fakeMap: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#e5e5e5' },
  
  activityCard: { justifyContent:'space-between', borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, padding: 12, flexDirection: 'row', gap: 12, backgroundColor: COLORS.colorFFFFFF, alignItems:'center' }, 
  activityInfo: {  flexDirection:'row', gap:8, flex:1 },
  iconBox: { width: 32, height: 32, borderRadius: 8, backgroundColor: COLORS.colorE1EBF5, justifyContent: 'center', alignItems: 'center' },
  infoText:{gap:4, justifyContent:'center'},
  
  activityType: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  distance: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454,},
  
  dateTime:{ flexDirection:'row', alignItems: 'center', flex: 1, justifyContent: 'flex-end',},
  dateTimeMap: { flexDirection: 'column', alignItems: 'flex-end', gap: 4 },
  locationMapText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color1E1E1E, },
  dateTimeText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  
  verticalDivider: { height: 12, width: 1, backgroundColor: COLORS.colorEEEEEE },  
  location: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  locationCol: { flex: 1, alignItems: 'center' },
  
  filterOverlay: { 
    flex: 1,
    backgroundColor: COLORS.color00030, 
    justifyContent: 'flex-end', 
    alignItems: 'flex-end', 
    paddingBottom: 0,
    paddingRight: 32 
  },
  filterModal: { width: 220, backgroundColor: COLORS.colorFFFFFF, borderRadius: 9, overflow: 'hidden', boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)' },
  filterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE },
  filterTitle: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  closeBtn: { padding: 4, backgroundColor: COLORS.colorF4F8FC, borderRadius: 12 },
  filterList: { padding: 12, gap: 10 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: { width: 12, height: 12, borderWidth: 1, borderColor: COLORS.color8C8C8C, borderRadius: 3, justifyContent: 'center', alignItems: 'center' },
  checkboxActive: { backgroundColor: COLORS.color1E1E1E, borderColor: COLORS.color1E1E1E },
  checkboxLabel: { fontSize: FONT_SIZES.paragraph5, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  filterFooter: { flexDirection: 'row', padding: 12, borderTopWidth: 1, borderTopColor: COLORS.colorEEEEEE, gap: 8 }
});