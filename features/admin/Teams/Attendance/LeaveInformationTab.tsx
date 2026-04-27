import AttendanceFilterModal from "@/components/admin/Teams/AttendanceFilterModal";
import Toolbar from "@/components/admin/Teams/Toolbar";
import Pill from "@/components/admin/ui/Pill";
import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import BaseModal from '@components/admin/ui/BaseModal';
import DataTable from '@components/admin/ui/DataTable';
import { Calendar, Check, Download, Search, SlidersHorizontal } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { parseTimeToMins } from "./CheckInCheckOutTab";


const SearchIcon = Search as any;
const FilterIcon = SlidersHorizontal as any;
const CalendarIcon = Calendar as any;
const DownloadIcon = Download as any;
const CheckIcon = Check as any;

// EXPANDED MOCK DATA
const MOCK_DATA = Array.from({ length: 45 }).map((_, i) => ({
  id: `lv_${i}`,
  name: ['Rahul N', 'SAROJ BARAL', 'VIGNESH R', 'Amit Kumar', 'Priya Singh'][i % 5],
  empId: `EMP${1000 + i}X`,
  badge: ['Manager', 'PDSM', 'PDSE', 'Product Promoter'][i % 4],
  applyDate: `${(i % 5) + 1} Mar 2026`,
  dayStart: `${(i % 5) + 1} Mar 2026\n${['08:00 AM', '09:00 AM', '10:30 AM', '01:00 PM'][i % 4]}`,
  dayEnd: `${(i % 5) + 1} Mar 2026\n${['05:00 PM', '06:30 PM', '11:56 PM', '02:00 PM'][i % 4]}`,
  leaveType: i % 3 === 0 ? 'Weekly off' : 'Sick Leave',
  remarks: 'Infected by Pneumonia',
  status: i % 4 === 0 ? 'Pending' : 'Approved'
}));

const ROLES = ['Manager', 'PDSM', 'PDSE', 'Product Promoter'];
const TIME_OPTIONS = ['08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM', '11:59 PM'];

export default function LeaveInformationTab() {
  const [filterVisible, setFilterVisible] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<any>(null);

  // Pagination & Search
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [searchQuery, setSearchQuery] = useState('');

  // Fixed Filters State
  const [dayFilter, setDayFilter] = useState<'start' | 'end' | null>(null);
  const [timeBefore, setTimeBefore] = useState('');
  const [timeAfter, setTimeAfter] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<{start: Date | null, end: Date | null}>({ start: null, end: null });

  const toggleRole = (role: string) => setSelectedRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]);


  const renderStatusPill = (status: string) => {
      switch (status?.toUpperCase()) {
        case "APPROVED":
          return (
            <Pill
              text="Approved"
              backgroundColor={COLORS.colorE7FFEE}
              textColor={COLORS.color1E1E1E}
              dotColor={COLORS.color09AE35}
            />
          );
        case "REJECTED":
          return (
            <Pill
              text="Rejected"
              backgroundColor={COLORS.colorFFE2E2}
              textColor={COLORS.color1E1E1E}
              dotColor={COLORS.colorAC2929}
            />
          );
        case "PENDING":
        default:
          return (
            <Pill
              text="Pending"
              backgroundColor={COLORS.colorFFFBE0}
              textColor={COLORS.color1E1E1E}
              dotColor={COLORS.colorFFE229}
            />
          );
      }
    };

  const clearFilters = () => {
    setDayFilter(null);
    setTimeBefore('');
    setTimeAfter('');
    setSelectedRoles([]);
    setDateRange({ start: null, end: null });
  };

  // --- BULLETPROOF FILTERING ENGINE ---
  let filteredData = MOCK_DATA.filter(u => {
    if (searchQuery && !u.name.toLowerCase().includes(searchQuery.toLowerCase()) && !u.empId.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    if (selectedRoles.length > 0 && !selectedRoles.includes(u.badge)) {
      return false;
    }

    if (dateRange.start && dateRange.end) {
      const rowDate = new Date(u.dayStart.split('\n')[0]);
      if (rowDate < dateRange.start || rowDate > dateRange.end) return false;
    }

    if (dayFilter && (timeBefore || timeAfter)) {
      const timeStr = dayFilter === 'start' ? u.dayStart.split('\n')[1] : u.dayEnd.split('\n')[1];
      const rowMins = parseTimeToMins(timeStr);
      const afterMins = timeAfter ? parseTimeToMins(timeAfter) : -1;
      const beforeMins = timeBefore ? parseTimeToMins(timeBefore) : Infinity;

      if (rowMins < afterMins || rowMins > beforeMins) return false;
    }

    return true;
  });
  
  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // 👉 DYNAMIC PAGINATION MATH
  const displayStart = filteredData.length === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1;
  const displayEnd = Math.min(currentPage * itemsPerPage, filteredData.length);

  const openDetails = (leave: any) => {
    setSelectedLeave(leave);
    setDetailsModalVisible(true);
  };

  const renderRow = ({ item }: { item: typeof MOCK_DATA[0] }) => (
    <View style={styles.tableRow}>
      <View style={[styles.cell, { flex: 1.5 }]}>
        <Text style={styles.primaryText}>{item.name}</Text>
        <Pill
            text={item.badge}
            backgroundColor={'#FFEFE0'}
            textColor={COLORS.color545454}
        />
      </View>
      <View style={[styles.cell, { flex: 1.2 }]}><Text style={styles.cellText}>{item.applyDate}</Text></View>
      <View style={[styles.cell, { flex: 1.2 }]}><Text style={styles.cellText}>{item.dayStart.split('\n')[0]}</Text></View>
      <View style={[styles.cell, { flex: 1.2 }]}><Text style={styles.cellText}>{item.dayEnd.split('\n')[0]}</Text></View>
      <View style={[styles.cell, { flex: 1.2 }]}><Text style={styles.cellText}>{item.leaveType}</Text></View>
      <View style={[styles.cell, { flex: 2 }]}><Text style={styles.cellText}>{item.remarks}</Text></View>
      <View style={[styles.cell, { flex: 1 }]}>
        {renderStatusPill(item.status)}
      </View>
      <Pressable style={[styles.cell, { flex: 0.8 }]} onPress={() => openDetails(item)}>
        <Text style={styles.viewLink}>View</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* 👉 DYNAMIC PAGINATION TEXT */}
      <Text style={styles.resultCount}>Displaying {displayStart}-{displayEnd} of <Text style={{ color: COLORS.colorAC2929 }}>{filteredData.length}</Text></Text>

      <Toolbar
        searchQuery={searchQuery}
        searchPlaceholder="Search by User Name or ID"
        onSearchChange={(t) => {
          setSearchQuery(t);
          setCurrentPage(1);
        }}
        onOpenFilters={() => setFilterVisible(true)}
        dateRange={dateRange}
        onDateRangeSelect={(range) => {
          setDateRange(range);
          setCurrentPage(1);
        }}
        onDownload={() => console.log('Download clicked')}
      />

      <View style={styles.tableHeader}>
        <Text style={[styles.thText, { flex: 1.5, paddingLeft: 12 }]}>Name</Text>
        <Text style={[styles.thText, { flex: 1.2 }]}>Apply Date</Text>
        <Text style={[styles.thText, { flex: 1.2 }]}>Day Start</Text>
        <Text style={[styles.thText, { flex: 1.2 }]}>Day End</Text>
        <Text style={[styles.thText, { flex: 1.2 }]}>Leave Type</Text>
        <Text style={[styles.thText, { flex: 2 }]}>User Remarks</Text>
        <Text style={[styles.thText, { flex: 1 }]}>Status</Text>
        <Text style={[styles.thText, { flex: 0.8 }]}>Details</Text>
      </View>

      <DataTable 
        data={paginatedData} 
        keyExtractor={(item: any) => item.id} 
        renderItem={renderRow} 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={setCurrentPage} 
      />

      {/* FILTERS OVERLAY FIXED TO BOTTOM RIGHT */}
      <AttendanceFilterModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        dayFilter={dayFilter}
        setDayFilter={setDayFilter}
        timeAfter={timeAfter}
        setTimeAfter={setTimeAfter}
        timeBefore={timeBefore}
        setTimeBefore={setTimeBefore}
        selectedRoles={selectedRoles}
        toggleRole={toggleRole}
        rolesList={ROLES}
        timeOptionsList={TIME_OPTIONS}
        onClear={clearFilters}
        onApply={() => {
          setFilterVisible(false);
          setCurrentPage(1);
        }}
      />

      {/* LEAVE DETAILS MODAL */}
      <BaseModal visible={detailsModalVisible} onClose={() => setDetailsModalVisible(false)}>
        <View style={styles.detailsModalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedLeave?.name || 'Details'}</Text>
            <Pressable onPress={() => setDetailsModalVisible(false)} style={styles.closeBtn}><Text>x</Text></Pressable>
          </View>
          
          <View style={styles.modalGrid}>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>ID</Text>
              <Text style={styles.gridValue}>{selectedLeave?.empId}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>User Name</Text>
              <Text style={styles.gridValue}>{selectedLeave?.name}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Leave Type</Text>
              <Text style={styles.gridValue}>{selectedLeave?.leaveType}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>To Date</Text>
              <Text style={styles.gridValue}>{selectedLeave?.dayEnd.split('\n')[0]}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>From Date</Text>
              <Text style={styles.gridValue}>{selectedLeave?.dayStart.split('\n')[0]}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Declare Date</Text>
              <Text style={styles.gridValue}>{selectedLeave?.applyDate}</Text>
            </View>
            <View style={[styles.gridItem, { width: '100%' }]}>
              <Text style={styles.gridLabel}>User Remarks</Text>
              <Text style={styles.gridValue}>{selectedLeave?.remarks}</Text>
            </View>
          </View>
        </View>
      </BaseModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, marginTop: 0 },
  resultCount: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoMedium, color: COLORS.color545454, marginBottom: 12 },
  
 

  tableHeader: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE },
  thText: { fontSize: SIZES.fontSizeM, fontFamily: FONT_FAMILY.ArchivoMedium, color: COLORS.color1E1E1E },
  tableRow: { flexDirection: 'row', paddingVertical: 12,paddingHorizontal:12, borderBottomWidth: 1, borderBottomColor: COLORS.colorF7F7F7, alignItems: 'center' },
  cell: { justifyContent: 'center', gap:6, },
  
  primaryText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  badge: { backgroundColor: COLORS.colorFFEFE0, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start', marginTop: 4 },
  badgeText: { fontSize: 8, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.colorAC2929 },
  cellText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
    
  viewLink: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color767BF1, },

  detailsModalContainer: { width: 360, backgroundColor: COLORS.colorFFFFFF, borderRadius: 20, overflow: 'hidden' }, 
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE },
  modalTitle: { fontSize: SIZES.fontSizeXL, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  closeBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.colorEEEEEE, justifyContent: 'center', alignItems: 'center' },
  

  modalGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 23, gap: 23 },
  gridItem: { width: '45%' },
  gridLabel: { fontSize: SIZES.fontSizeXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, marginBottom: 4 },
  gridValue: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E }
});