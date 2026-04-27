import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY, } from '@/constants/theme'; 
import { Calendar, Clock, Download } from 'lucide-react-native';

// Imported UI Components
import DateRangePicker from '@/components/admin/ui/DateRangePicker';
import Pill from '@/components/admin/ui/Pill'; 

const CalendarIcon = Calendar as any;
const ClockIcon = Clock as any;
const DownloadIcon = Download as any;

const MOCK_ATTENDANCE = [
  { id: '1', date: 'Today, 6th December', dutyIn: '12:33pm', dutyOut: '12:33pm', hours: '08:25' },
  { id: '2', date: 'Friday, 5th December', dutyIn: '12:33pm', dutyOut: 'Not Marked', hours: '04:25', error: true },
  { id: '3', date: 'Today, 6th December', dutyIn: '12:33pm', dutyOut: '12:33pm', hours: '08:25' },
  { id: '4', date: 'Today, 6th December', dutyIn: '12:33pm', dutyOut: '12:33pm', hours: '08:25' },
  { id: '5', date: 'Today, 6th December', dutyIn: '12:33pm', dutyOut: '12:33pm', hours: '08:25' },
];

export default function AttendanceTab() {
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  const renderItem = ({ item }: { item: typeof MOCK_ATTENDANCE[0] }) => (
    <View style={styles.tableRow}>
      {/* Column 1: Day */}
      <Text style={[styles.cellText, { flex: 1.5 }]}>{item.date}</Text>
      
      {/* Column 2: Time Pills */}
      <View style={[styles.timeCell, { flex: 2 }]}>
        <View style={styles.timePill}>
          <Text style={styles.timeLabel}>In : </Text>
          <Text style={styles.timeValue}>{item.dutyIn}</Text>
        </View>
        
        <View style={[styles.timePill, item.error && { backgroundColor: 'transparent', paddingHorizontal: 0 }]}>
          <Text style={[styles.timeLabel, item.error && { color: COLORS.colorAC2929 }]}>Out : </Text>
          <Text style={[styles.timeValue, item.error && { color: COLORS.colorAC2929 }]}>{item.dutyOut}</Text>
        </View>
      </View>
      
      {/* Column 3: Hours */}
      <Text style={[styles.cellText, { flex: 1, textAlign: 'center' }, item.error && { color: COLORS.colorAC2929 }]}>
        {item.hours}
      </Text>
      
      {/* Column 4: Location / Geotagged Using Global Pill */}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Pill 
          text="Geotagged" 
          backgroundColor="#767BF1" 
          textColor="#FFFFFF" 
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      
      {/* Standardized Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Attendance</Text>
      </View>

      <View style={styles.content}>
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={styles.card}>
            <View style={styles.iconBox}>
              <CalendarIcon size={16} color={COLORS.color1E1E1E} />
            </View>
            <View>
              <Text style={styles.cardLabel}>Days Attended</Text>
              <Text style={styles.cardValue}>22</Text>
            </View>
          </View>
          
          <View style={styles.card}>
            <View style={styles.iconBox}>
              <ClockIcon size={16} color={COLORS.color1E1E1E} />
            </View>
            <View>
              <Text style={styles.cardLabel}>Leaves Taken</Text>
              <Text style={styles.cardValue}>2/8</Text>
            </View>
          </View>
          
          <View style={{ flex: 1 }} />
        </View>

        {/* Toolbar */}
        <View style={styles.toolbar}>
          <Text style={styles.monthTitle}>November 2025</Text>
          
          <View style={styles.actionRow}>
            
            <View style={{ position: 'relative', zIndex: 50 }}>
              <Pressable 
                style={[styles.outlineBtn, datePickerVisible && { backgroundColor: COLORS.colorF4F8FC }]} 
                onPress={() => setDatePickerVisible(!datePickerVisible)}
              >
                <CalendarIcon size={14} color={COLORS.color1E1E1E} />
                <Text style={styles.outlineBtnText}>Date Range</Text>
              </Pressable>

              {datePickerVisible && (
                <View style={styles.datePickerWrapper}>
                  <DateRangePicker 
                    visible={datePickerVisible} 
                    onClose={() => setDatePickerVisible(false)} 
                    onSelect={(range) => {
                      console.log("Date range selected in Attendance:", range);
                      setDatePickerVisible(false);
                    }}
                  />
                </View>
              )}
            </View>

            <Pressable style={styles.outlineBtn}>
              <DownloadIcon size={14} color={COLORS.color1E1E1E} />
              <Text style={styles.outlineBtnText}>Download</Text>
            </Pressable>
          </View>
        </View>

        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.thText, { flex: 1.5 }]}>Day</Text>
          <Text style={[styles.thText, { flex: 2 }]}>Time</Text>
          <Text style={[styles.thText, { flex: 1, textAlign: 'center' }]}>Hours Worked</Text>
          <Text style={[styles.thText, { flex: 1, textAlign: 'center' }]}>Location</Text>
        </View>

        {/* Logs List */}
        <FlatList
          data={MOCK_ATTENDANCE}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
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

  summaryRow: { flexDirection: 'row', gap: 16, marginBottom: 24 }, // Adjusted gap
  card: { flex: 1, backgroundColor: COLORS.colorFFFFFF, borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }, 
  
  iconBox: { width: 36, height: 36, borderRadius: 8, backgroundColor: COLORS.colorF4F8FC, justifyContent: 'center', alignItems: 'center' },
  cardLabel: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, marginBottom: 4 }, 
  cardValue: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, zIndex: 10 }, 
  monthTitle: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  
  actionRow: { flexDirection: 'row', gap: 12 }, 
  outlineBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: COLORS.colorEEEEEE, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: COLORS.colorFFFFFF }, 
  outlineBtnText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  
  datePickerWrapper: {
    position: 'absolute',
    top: '100%', 
    marginTop: 4, // Added small margin so it drops cleanly below the button
    right: 0, 
    zIndex: 100,
  },

  tableHeader: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, marginBottom: 6 },
  thText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },

  listContainer: { paddingBottom: 24 },
  tableRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.colorFFFFFF, borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, paddingVertical: 14, paddingHorizontal: 16, marginBottom: 8 }, 
  cellText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  
  timeCell: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  timePill: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.colorF4F8FC, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  timeLabel: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  timeValue: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
});