import appTheme from "@/constants/theme";
import { FontAwesome5 } from "@expo/vector-icons";
import { ChevronDown, Download, Search, Square } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const SearchIcon = Search as any;
const DownloadIcon = Download as any;
const SquareIcon = Square as any;
const ChevronDownIcon = ChevronDown as any;

export default function DownloadLogsScreen() {
  const [showConfirm, setShowConfirm] = useState(false);

  const mockLogs = new Array(6).fill({ 
    type: 'Schedule Visit Report', status: 'Generated', requestBy: 'Mohit Sachdeva', 
    requestOn: '09 Feb, 2026 01:00', generatedOn: '09 Feb, 2026 01:00' 
  });

  return (
    <View style={styles.container}>
      
      <View style={styles.card}>
        <View style={styles.toolbar}>
          <View style={styles.searchBox}>
            <SearchIcon size={16} color={appTheme.COLORS.color8C8C8C} />
            <TextInput placeholder="Search by Type" style={styles.searchInput} placeholderTextColor={appTheme.COLORS.color8C8C8C} />
          </View>
          
          <View style={styles.filters}>
            <Pressable style={styles.dropdownBtn}>
              <Text style={styles.dropdownText}>Type</Text>
              <ChevronDownIcon size={16} color={appTheme.COLORS.color545454} />
            </Pressable>
            <Pressable style={styles.dropdownBtn}>
              <Text style={styles.dropdownText}>Status</Text>
              <ChevronDownIcon size={16} color={appTheme.COLORS.color545454} />
            </Pressable>
            <Pressable style={styles.outlineBtn} onPress={() => setShowConfirm(true)}>
              <DownloadIcon size={16} color={appTheme.COLORS.color545454} />
              <Text style={styles.outlineBtnText}>Download</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.tableHeader}>
          <Text style={[styles.th, { flex: 2 }]}>Type</Text>
          <Text style={styles.th}>Status</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Request By</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Request On</Text>
          <Text style={[styles.th, { flex: 1.5 }]}>Generated On</Text>
          <Text style={styles.th}>Download</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {mockLogs.map((log, idx) => (
            <View key={`${log.type}-${idx}`} style={styles.tableRow}>
              <View style={styles.checkCol}>
                <SquareIcon size={18} color={appTheme.COLORS.color8C8C8C} />
              </View>
              <Text style={[styles.td, styles.bold, { flex: 2 }]}>{log.type}</Text>
              <Text style={[styles.td, { color: appTheme.COLORS.color545454 }]}>{log.status}</Text>
              <Text style={[styles.td, styles.bold, { flex: 1.5 }]}>{log.requestBy}</Text>
              <Text style={[styles.td, { flex: 1.5 }]}>{log.requestOn}</Text>
              <Text style={[styles.td, { flex: 1.5 }]}>{log.generatedOn}</Text>
              <Pressable style={styles.td} onPress={() => setShowConfirm(true)}>
                <DownloadIcon size={18} color={appTheme.COLORS.colorE23636} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      </View>

      <Modal visible={showConfirm} transparent animationType="fade">
        <View style={styles.modalOverlayView}>
          <View style={styles.modalContentCard}>
            <FontAwesome5 name="exclamation-circle" solid size={40} color={appTheme.COLORS.colorE23636} />
            <Text style={styles.modalTitleText}>Are you sure?</Text>
            <Text style={styles.modalSubText}>
              This will <Text style={{color: appTheme.COLORS.colorE23636, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold}}>download</Text> the selected{'\n'}list of logs in CSV format
            </Text>
            <View style={styles.modalActionsContainer}>
              <Pressable style={styles.modalButtonYesPressable} onPress={() => setShowConfirm(false)}>
                <Text style={styles.modalButtonYesText}>Yes</Text>
              </Pressable>
              <Pressable style={styles.modalButtonNoPressable} onPress={() => setShowConfirm(false)}>
                <Text style={styles.modalButtonNoText}>No</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: appTheme.COLORS.colorF4F8FC, },
  pageHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  pageHeaderGroup: { gap: 4, flex: 1 },
  
  pageTitle: { 
    fontSize: appTheme.SIZES.fontSizeXL, 
    color: appTheme.COLORS.color1E1E1E, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, 
    lineHeight: 24 
  },
  pageSubtitle: { 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color545454, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular, 
    lineHeight: 18 
  },

  card: { backgroundColor: appTheme.COLORS.colorFFFFFF, borderRadius: 12, flex: 1, borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE, shadowColor: appTheme.COLORS.color000000, shadowOpacity: 0.03, shadowRadius: 10, elevation: 2 },
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', padding: 24, borderBottomWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE, flexWrap: 'wrap', gap: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: appTheme.COLORS.colorFFFFFF, paddingHorizontal: 12, borderRadius: 8, height: 40, width: 250, borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE },
  
  searchInput: { 
    flex: 1, 
    marginLeft: 8, 
    outlineStyle: 'none', 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular 
  } as any,
  
  filters: { flexDirection: 'row', gap: 12 },
  
  dropdownBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, height: 40, borderRadius: 8, borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE, minWidth: 120, backgroundColor: appTheme.COLORS.colorFFFFFF },
  
  dropdownText: { 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color545454, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular 
  },
  
  outlineBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, height: 40, borderRadius: 8, borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE },
  
  outlineBtnText: { 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color545454, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold 
  },
  
  tableHeader: { flexDirection: 'row', paddingHorizontal: 24, paddingVertical: 16, backgroundColor: appTheme.COLORS.colorFFFFFF, borderBottomWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE },
  
  th: { 
    flex: 1, 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color1E1E1E, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold 
  },
  
  checkCol: { width: 40, justifyContent: 'center' },
  tableRow: { flexDirection: 'row', paddingHorizontal: 24, paddingVertical: 16, borderBottomWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE, alignItems: 'center' },
  
  td: { 
    flex: 1, 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color1E1E1E, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular 
  },
  
  bold: { fontFamily: appTheme.FONT_FAMILY.ArchivoBold },

  modalOverlayView: { flex: 1, backgroundColor: 'rgba(0,0,0,0.15)', justifyContent: 'center', alignItems: 'center' },
  modalContentCard: { width: 454, backgroundColor: appTheme.COLORS.colorFFFFFF, borderRadius: 15, paddingVertical: 42, paddingHorizontal: 51, alignItems: 'center', shadowColor: appTheme.COLORS.color000000, shadowOpacity: 0.1, shadowRadius: 40, elevation: 10, gap: 16 },
  
  modalTitleText: { 
    fontSize: appTheme.SIZES.fontSizeXL, 
    color: appTheme.COLORS.color1E1E1E, 
    marginTop: 16, 
    marginBottom: 8, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold, 
    lineHeight: 24 
  },
  
  modalSubText: { 
    fontSize: appTheme.SIZES.fontSizeM, 
    color: appTheme.COLORS.color545454, 
    textAlign: 'center', 
    marginBottom: 32, 
    lineHeight: 24, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular 
  },
  
  modalActionsContainer: { flexDirection: 'row', gap: 15, marginTop: 16 },
  modalButtonYesPressable: { width: 168, height: 45, backgroundColor: appTheme.COLORS.color1E1E1E, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  
  modalButtonYesText: { 
    color: appTheme.COLORS.colorFFFFFF, 
    fontSize: appTheme.SIZES.fontSizeM, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, 
    lineHeight: 20 
  },
  
  modalButtonNoPressable: { width: 168, height: 45, backgroundColor: appTheme.COLORS.colorFFFFFF, borderWidth: 1, borderColor: appTheme.COLORS.color1E1E1E, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  
  modalButtonNoText: { 
    color: appTheme.COLORS.color1E1E1E, 
    fontSize: appTheme.SIZES.fontSizeM, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, 
    lineHeight: 20 
  },
});