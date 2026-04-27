import AttendanceFilterModal from "@/components/admin/Teams/AttendanceFilterModal";
import Toolbar from "@/components/admin/Teams/Toolbar";
import Pill from "@/components/admin/ui/Pill";
import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import BaseModal from '@components/admin/ui/BaseModal';
import DataTable from '@components/admin/ui/DataTable';
import { Calendar, Download, Search, SlidersHorizontal } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';


const SearchIcon = Search as any;
const FilterIcon = SlidersHorizontal as any;
const CalendarIcon = Calendar as any;
const DownloadIcon = Download as any;

const MOCK_DATA = Array.from({ length: 45 }).map((_, i) => ({
  id: `ck_${i}`,
  name: ['Rahul N', 'SAROJ BARAL', 'VIGNESH R', 'Amit Kumar', 'Priya Singh'][i % 5],
  empId: `EMP${1000 + i}X`,
  reportsTo: ['DEEPAK KUMAR', 'MANISH SONI', 'RAMAKANTA BEHRA'][i % 3],
  badge: ['Manager', 'PDSM', 'PDSE', 'Product Promoter'][i % 4],
  dayStart: `${(i % 5) + 1} Mar 2026\n${['08:00 AM', '09:00 AM', '10:30 AM', '01:00 PM'][i % 4]}`,
  dayEnd: `${(i % 5) + 1} Mar 2026\n${['05:00 PM', '06:30 PM', '11:56 PM', '02:00 PM'][i % 4]}`,
  workHours: '08:00:00'
}));

const ROLES = ['Manager', 'PDSM', 'PDSE', 'Product Promoter'];
const TIME_OPTIONS = ['08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM', '11:59 PM'];

export const parseTimeToMins = (timeStr: string) => {
  if (!timeStr) return -1;

  const regex = /^(\d{1,2}):(\d{2})\s(AM|PM)$/i;
  const match = regex.exec(timeStr.trim());

  if (!match) return -1;

  let hours = Number.parseInt(match[1], 10);
  const mins = Number.parseInt(match[2], 10);

  if (hours === 12) hours = 0;
  if (match[3].toUpperCase() === "PM") hours += 12;

  return hours * 60 + mins;
};

export default function CheckInCheckOutTab() {
  const [filterVisible, setFilterVisible] = useState(false);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [searchQuery, setSearchQuery] = useState('');
  const [dayFilter, setDayFilter] = useState<'start' | 'end' | null>(null);
  const [timeBefore, setTimeBefore] = useState('');
  const [timeAfter, setTimeAfter] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<{ start: Date | null, end: Date | null }>({ start: null, end: null });

  const toggleRole = (role: string) => setSelectedRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]);

  const clearFilters = () => {
    setDayFilter(null);
    setTimeBefore('');
    setTimeAfter('');
    setSelectedRoles([]);
  };

  let filteredData = MOCK_DATA.filter(u => {
    if (searchQuery && !u.name.toLowerCase().includes(searchQuery.toLowerCase()) && !u.empId.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (selectedRoles.length > 0 && !selectedRoles.includes(u.badge)) return false;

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

  const renderRow = ({ item }: { item: typeof MOCK_DATA[0] }) => (
    <View style={styles.tableRow}>
      <View style={[styles.cell, { flex: 2 }]}>
        <Text style={styles.primaryText}>{item.name}</Text>
        <Pill
          text={item.badge}
          backgroundColor={'#FFEFE0'}
          textColor={COLORS.color545454}
        />
      </View>
      <View style={[styles.cell, { flex: 1.5 }]}><Text style={styles.cellText}>{item.empId}</Text></View>
      <View style={[styles.cell, { flex: 2 }]}><Text style={styles.cellText}>{item.reportsTo}</Text></View>
      <View style={[styles.cell, { flex: 1.5 }]}><Text style={styles.cellText}>{item.dayStart}</Text></View>
      <View style={[styles.cell, { flex: 1.5 }]}><Text style={styles.cellText}>{item.dayEnd}</Text></View>
      <View style={[styles.cell, { flex: 1.5 }]}><Text style={styles.cellText}>{item.workHours}</Text></View>
      <Pressable style={[styles.cell, { flex: 1 }]} onPress={() => { setSelectedUser(item); setDetailsModalVisible(true); }}>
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
        <Text style={[styles.thText, { flex: 2, paddingLeft: 12 }]}>Name</Text>
        <Text style={[styles.thText, { flex: 1.5 }]}>Employee ID</Text>
        <Text style={[styles.thText, { flex: 2 }]}>Reports To Name</Text>
        <Text style={[styles.thText, { flex: 1.5 }]}>Day Start</Text>
        <Text style={[styles.thText, { flex: 1.5 }]}>Day End</Text>
        <Text style={[styles.thText, { flex: 1.5 }]}>Work Hours</Text>
        <Text style={[styles.thText, { flex: 1 }]}>Details</Text>
      </View>

      <DataTable data={paginatedData}
        keyExtractor={(item: any) => item.id}
        renderItem={renderRow}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage} />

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

      {/* Details Modal Below... */}
      <BaseModal visible={detailsModalVisible} onClose={() => setDetailsModalVisible(false)}>
        <View style={[styles.modalContainer, { width: 450 }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Details: {selectedUser?.name}</Text>
            <Pressable onPress={() => setDetailsModalVisible(false)} style={styles.closeBtn}><Text>x</Text></Pressable>
          </View>
          <View style={[styles.modalContent, { flexDirection: 'row', paddingTop: 23 }]}>
            <View style={{ flex: 1, gap: 12 }}>
              <Text style={styles.sectionTitle}>Day Start</Text>
              <Text style={styles.detailText}>Time :    {selectedUser?.dayStart.split('\n')[1] || '11:56 PM'}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={styles.detailText}>Location :</Text><View style={styles.geoBadge}><Text style={styles.geoText}>Geotagged</Text></View></View>
            </View>
            <View style={styles.verticalDivider} />
            <View style={{ flex: 1, gap: 12, paddingLeft: 23 }}>
              <Text style={styles.sectionTitle}>Day End</Text>
              <Text style={styles.detailText}>Time :    {selectedUser?.dayEnd.split('\n')[1] || '11:56 PM'}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={styles.detailText}>Location :</Text><View style={styles.geoBadge}><Text style={styles.geoText}>Geotagged</Text></View></View>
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


  // 👉 POPOVER STYLING: Sits directly beneath the calendar button, anchored right

  tableHeader: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, },
  thText: { fontSize: SIZES.fontSizeM, fontFamily: FONT_FAMILY.ArchivoMedium, color: COLORS.color1E1E1E },

  tableRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, alignItems: 'center' },
  cell: { justifyContent: 'center', gap: 6, },
  primaryText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  badge: { backgroundColor: '#FDF5F3', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start', marginTop: 4 },
  badgeText: { fontSize: 8, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.colorAC2929 },
  cellText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  viewLink: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color767BF1, },

  modalContainer: { width: 360, backgroundColor: COLORS.colorFFFFFF, borderRadius: 20, overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE },
  modalTitle: { fontSize: SIZES.fontSizeXL, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  closeBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.colorEEEEEE, justifyContent: 'center', alignItems: 'center' },
  modalContent: { padding: 18 },
  sectionTitle: { fontSize: SIZES.fontSizeM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E, marginBottom: 9 },

  detailText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  geoBadge: { backgroundColor: COLORS.color767BF1, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 12 },
  geoText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.colorFFFFFF },
  verticalDivider: { width: 1, backgroundColor: COLORS.colorEEEEEE, marginHorizontal: 12 }
});