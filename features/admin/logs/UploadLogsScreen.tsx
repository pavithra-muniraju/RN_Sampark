import appTheme from "@/constants/theme";
import { useRouter } from 'expo-router';
import { CheckSquare, ChevronDown, ChevronUp, Download, Search, Square } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

// TS Workarounds to ignore color prop errors for Lucide icons
const SearchIcon = Search as any;
const DownloadIcon = Download as any;
const SquareIcon = Square as any;
const CheckSquareIcon = CheckSquare as any;
const ChevronDownIcon = ChevronDown as any;
const ChevronUpIcon = ChevronUp as any;

export default function UploadLogsScreen() {
  const router = useRouter();
  
  // Dropdown States
  const [activeDropdown, setActiveDropdown] = useState<'type' | 'status' | 'requestOn' | null>(null);
  const [selectedType, setSelectedType] = useState('Beat Plan');
  const [selectedStatus, setSelectedStatus] = useState('Success');

  const mockLogs = [
    { id: '1', type: 'Beat Plan Old', status: 'error', source: 'Upload', requestOn: '09 Feb, 2026 15:44', uploadedBy: 'S2J Motors' },
    { id: '2', type: 'Beat Plan Old', status: 'success', source: 'Upload', requestOn: '09 Feb, 2026 15:44', uploadedBy: 'S2J Motors' },
    { id: '3', type: 'Beat Plan Old', status: 'error', source: 'Upload', requestOn: '09 Feb, 2026 15:44', uploadedBy: 'S2J Motors' },
  ];

  const typeOptions = ['All', 'Beat Plan', 'Schedule for Approval', 'Distributor Price', 'Route Mapping'];
  const statusOptions = ['All', 'Success', 'View Error'];

  // Helper to close dropdowns when clicking outside
  const closeDropdowns = () => setActiveDropdown(null);

  const renderStatusOption = (option: string) => {
    if (option === 'All') {
      return <Text style={styles.dropdownItemText}>{option}</Text>;
    }

    if (option === 'Success') {
      return (
        <View style={styles.successBadge}>
          <Text style={styles.successText}>● Success</Text>
        </View>
      );
    }

    return (
      <View style={styles.errorBadge}>
        <Text style={styles.errorText}>● View Error</Text>
      </View>
    );
  };

  return (
    <Pressable style={styles.container} onPress={closeDropdowns} accessible={false}>
      
      <View style={styles.card} onStartShouldSetResponder={() => true}>
        
        {/* Toolbar */}
        <View style={[styles.toolbar, { zIndex: 10 }]}>
          <View style={styles.searchBox}>
            <SearchIcon size={16} color={appTheme.COLORS.color8C8C8C} />
            <TextInput placeholder="Search Log Type" style={styles.searchInput} placeholderTextColor={appTheme.COLORS.color8C8C8C} />
          </View>
          
          <View style={styles.filters}>
            {/* Type Dropdown Button */}
            <View style={styles.dropdownContainer}>
              <Pressable 
                style={styles.dropdownBtn} 
                onPress={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === 'type' ? null : 'type'); }}
              >
                <Text style={styles.dropdownText}>Type</Text>
                {activeDropdown === 'type' ? <ChevronUpIcon size={16} color={appTheme.COLORS.color545454} /> : <ChevronDownIcon size={16} color={appTheme.COLORS.color545454} />}
              </Pressable>

              {/* Type Dropdown Menu */}
              {activeDropdown === 'type' && (
                <View style={styles.dropdownMenu}>
                  {typeOptions.map(option => (
                    <Pressable 
                      key={option} 
                      style={styles.dropdownItem} 
                      onPress={(e) => { e.stopPropagation(); setSelectedType(option); setActiveDropdown(null); }}
                    >
                      <View style={styles.radioOuter}>
                        {selectedType === option && <View style={styles.radioInner} />}
                      </View>
                      <Text style={styles.dropdownItemText}>{option}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            {/* Status Dropdown Button */}
            <View style={styles.dropdownContainer}>
              <Pressable 
                style={styles.dropdownBtn} 
                onPress={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === 'status' ? null : 'status'); }}
              >
                <Text style={styles.dropdownText}>Status</Text>
                {activeDropdown === 'status' ? <ChevronUpIcon size={16} color={appTheme.COLORS.color545454} /> : <ChevronDownIcon size={16} color={appTheme.COLORS.color545454} />}
              </Pressable>

              {/* Status Dropdown Menu */}
              {activeDropdown === 'status' && (
                <View style={styles.dropdownMenu}>
                  {statusOptions.map(option => (
                    <Pressable 
                      key={option} 
                      style={styles.dropdownItem} 
                      onPress={(e) => { e.stopPropagation(); setSelectedStatus(option); setActiveDropdown(null); }}
                    >
                      <View style={styles.radioOuter}>
                        {selectedStatus === option && <View style={styles.radioInner} />}
                      </View>
                      {renderStatusOption(option)}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            <Pressable style={styles.dropdownBtn}>
              <Text style={styles.dropdownText}>Request On</Text>
              <ChevronDownIcon size={16} color={appTheme.COLORS.color545454} />
            </Pressable>
            
            <Pressable style={styles.outlineBtn}>
              <DownloadIcon size={16} color={appTheme.COLORS.color545454} />
              <Text style={styles.outlineBtnText}>Download</Text>
            </Pressable>
          </View>
        </View>

        {/* Table Header */}
        <View style={styles.tableHeader}>
          {/* <Pressable onPress={() => setSelectedAll(!selectedAll)} style={styles.checkCol}>
            {selectedAll ? <CheckSquareIcon size={18} color={appTheme.COLORS.color1E1E1E} /> : <SquareIcon size={18} color={appTheme.COLORS.color8C8C8C} />}
          </Pressable> */}
          <Text style={[styles.th, { flex: 2 }]}>Type</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Status</Text>
          <Text style={styles.th}>Source</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Request On</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Uploaded By</Text>
          <Text style={styles.th}>File</Text>
        </View>

        {/* Table Rows */}
        <ScrollView style={{ zIndex: 1 }} showsVerticalScrollIndicator={false}>
          {mockLogs.map((log, idx) => (
            <View key={`${log.type}-${idx}`} style={styles.tableRow}>
              <View style={styles.checkCol}>
                <SquareIcon size={18} color={appTheme.COLORS.color8C8C8C} />
              </View>
              <Text style={[styles.td, styles.bold, { flex: 2 }]}>{log.type}</Text>
              
              <View style={[styles.td, { flex: 1.5, alignItems: 'flex-start' }]}>
                {log.status === 'error' ? (
                  <Pressable onPress={() => router.push('/logs/upload-errors')} style={styles.errorBadge}>
                    <Text style={styles.errorTextAction}>● View Error</Text>
                  </Pressable>
                ) : (
                  <View style={styles.successBadge}>
                    <Text style={styles.successText}>● Success</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.td}>
                <View style={styles.sourceBadge}><Text style={styles.sourceText}>{log.source}</Text></View>
              </View>
              
              <Text style={[styles.td, { flex: 1.5 }]}>{log.requestOn}</Text>
              <Text style={[styles.td, { flex: 1.5 }]}>{log.uploadedBy}</Text>
              
              <Pressable style={[styles.td, styles.downloadAction]}>
                <DownloadIcon size={16} color={appTheme.COLORS.colorE23636} />
                <Text style={styles.downloadText}>Download</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: appTheme.COLORS.colorF4F8FC, },

  card: { backgroundColor: appTheme.COLORS.colorFFFFFF, borderRadius: 12, flex: 1, borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE, shadowColor: appTheme.COLORS.color000000, shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 },
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', padding: 24, borderBottomWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE, flexWrap: 'wrap', gap: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: appTheme.COLORS.colorFFFFFF, paddingHorizontal: 12, borderRadius: 8, height: 40, width: 250, borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE },
  
  // 👉 400
  searchInput: { flex: 1, marginLeft: 8, outlineStyle: 'none', fontFamily: appTheme.FONT_FAMILY.archivoRegular } as any,
  filters: { flexDirection: 'row', gap: 12 },
  
  // Dropdown Styles
  dropdownContainer: { position: 'relative' },
  dropdownBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, height: 40, borderRadius: 8, borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE, minWidth: 120, backgroundColor: appTheme.COLORS.colorFFFFFF },
  
  // 👉 400
  dropdownText: { fontSize: appTheme.SIZES.fontSizeXM, color: appTheme.COLORS.color545454, fontFamily: appTheme.FONT_FAMILY.archivoRegular },
  dropdownMenu: { position: 'absolute', top: 48, left: 0, minWidth: 200, backgroundColor: appTheme.COLORS.colorFFFFFF, borderRadius: 8, shadowColor: appTheme.COLORS.color000000, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5, zIndex: 50, paddingVertical: 8 },
  dropdownItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16 },
  
  // 👉 400
  dropdownItemText: { fontSize: appTheme.SIZES.fontSizeXM, color: appTheme.COLORS.color1E1E1E, fontFamily: appTheme.FONT_FAMILY.archivoRegular },
  
  // Radio Button Styles
  radioOuter: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: appTheme.COLORS.color1E1E1E, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  radioInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: appTheme.COLORS.color1E1E1E },

  outlineBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, height: 40, borderRadius: 8, borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE },
  
  // 👉 600
  outlineBtnText: { fontSize: appTheme.SIZES.fontSizeXM, color: appTheme.COLORS.color545454, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold },
  
  tableHeader: { flexDirection: 'row', paddingHorizontal: 24, paddingVertical: 16, backgroundColor: appTheme.COLORS.colorFFFFFF, borderBottomWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE },
  
  // 👉 600
  th: { flex: 1, fontSize: appTheme.SIZES.fontSizeXM, color: appTheme.COLORS.color1E1E1E, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold },
  checkCol: { width: 40, justifyContent: 'center' },
  tableRow: { flexDirection: 'row', paddingHorizontal: 24, paddingVertical: 16, borderBottomWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE, alignItems: 'center' },
  
  // 👉 400
  td: { flex: 1, fontSize: appTheme.SIZES.fontSizeXM, color: appTheme.COLORS.color1E1E1E, fontFamily: appTheme.FONT_FAMILY.archivoRegular },
  
  // 👉 700
  bold: { fontFamily: appTheme.FONT_FAMILY.ArchivoBold },
  
  // Badges (👉 700 / 600 replacements)
  errorBadge: { backgroundColor: appTheme.COLORS.colorFFE2E2, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  errorTextAction: { color: appTheme.COLORS.colorE23636, fontSize: 10, textDecorationLine: 'underline', fontFamily: appTheme.FONT_FAMILY.ArchivoBold },
  errorText: { color: appTheme.COLORS.colorE23636, fontSize: 10, fontFamily: appTheme.FONT_FAMILY.ArchivoBold },
  successBadge: { backgroundColor: appTheme.COLORS.colorE7FFEE, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  successText: { color: appTheme.COLORS.color09AE35, fontSize: 10, fontFamily: appTheme.FONT_FAMILY.ArchivoBold },
  sourceBadge: { backgroundColor: appTheme.COLORS.colorF7F7F7, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, alignSelf: 'flex-start' },
  sourceText: { color: appTheme.COLORS.color545454, fontSize: 10, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold },
  
  // 👉 500
  downloadAction: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  downloadText: { color: appTheme.COLORS.colorE23636, fontSize: appTheme.SIZES.fontSizeXM, fontFamily: appTheme.FONT_FAMILY.ArchivoMedium }
});