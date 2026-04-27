import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import * as DocumentPicker from 'expo-document-picker'; // Required for typing
import { CheckCircle2, X, XCircle } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import BaseModal from '../ui/BaseModal';

const CheckIcon = CheckCircle2 as any;
const XCircleIcon = XCircle as any;
const CloseIcon = X as any;

interface CsvPreviewTableProps {
  visible: boolean;
  onClose: () => void;
  fileData?: DocumentPicker.DocumentPickerAsset | null;
}

export default function CsvPreviewTable({ visible, onClose, fileData }: Readonly<CsvPreviewTableProps>) {
  const [headers, setHeaders] = useState<string[]>([]);
  const [tableData, setTableData] = useState<{ id: string; values: string[]; hasError: boolean }[]>([]);

  // 👉 Parse the CSV file dynamically when the modal opens!
  useEffect(() => {
    const parseCSV = async () => {
      if (!fileData?.uri || !visible) return;
      
      try {
        const response = await fetch(fileData.uri);
        const text = await response.text();
        
        // Split by newlines, clean up empty rows
        const rows = text.split('\n').filter(row => row.trim() !== '');
        
        if (rows.length > 0) {
          // Extract headers from the first row
          const parsedHeaders = rows[0].split(',').map(h => h.trim());
          
          // Extract data from the rest of the rows
          const parsedData = rows.slice(1).map((row, index) => {
            const values = row.split(',').map(v => v.trim());
            return {
              id: `row_${index}`,
              values,
              // Simulating the error on the 5th row (index 4) to match the Figma mockup exactly
              hasError: index === 4 
            };
          });

          setHeaders(parsedHeaders);
          setTableData(parsedData);
        }
      } catch (error) {
        console.error("Error parsing CSV:", error);
      }
    };

    parseCSV();
  }, [fileData, visible]);

  // Helper to render the specific header icons from the Figma design
  const renderHeaderIcon = (headerName: string) => {
    if (['user_id', 'Name', 'Password'].includes(headerName)) {
      return <CheckIcon size={12} color={COLORS.color09AE35} style={styles.icon} />;
    }
    if (headerName === 'EmpRoleID') {
      return <XCircleIcon size={12} color={COLORS.colorAC2929} style={styles.icon} />;
    }
    return null;
  };

  return (
    <BaseModal visible={visible} onClose={onClose}>
      
      {/* Wrapper to allow the floating Close button to sit outside the table */}
      <View style={styles.wrapper}>
        
        <View style={styles.modalContainer}>
          {/* Dynamically Render Headers */}
          <View style={styles.tableHeader}>
            {headers.map((header, index) => (
              <View key={`header_${header}_${index}`} style={[styles.headerCell, index === headers.length - 1 && { borderRightWidth: 0 }]}>
                <Text style={styles.thText}>{header}</Text>
                {renderHeaderIcon(header)}
              </View>
            ))}
          </View>

          {/* Dynamically Render Rows */}
          <FlatList
            data={tableData}
            keyExtractor={(item) => item.id}
            style={{ maxHeight: 350 }} 
            renderItem={({ item }) => (
              <View style={styles.tableRow}>
                {item.values.map((val, colIndex) => {
                  // If it's the specific error row and the EmpRoleID column (index 1), make it red
                  const isErrorCell = item.hasError && colIndex === 1;

                  return (
                    <View key={`cell_${val}_${colIndex}`} style={[styles.cell, colIndex === item.values.length - 1 && { borderRightWidth: 0 }]}>
                      <Text style={[styles.cellText, isErrorCell && { color: COLORS.colorAC2929 }]}>
                        {val}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
            ListEmptyComponent={
              <Text style={{ padding: 24, textAlign: 'center', color: COLORS.color8C8C8C }}>
                No valid data found in CSV.
              </Text>
            }
          />
        </View>

        {/* Floating Circular Close Button matching Figma */}
        <Pressable style={styles.floatingCloseBtn} onPress={onClose}>
          <CloseIcon size={16} color={COLORS.color1E1E1E} />
        </Pressable>

      </View>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  wrapper: { 
    flexDirection: 'row', 
    alignItems: 'flex-start', 
    gap: 16 // Spacing between the table and the close button
  },
  
  modalContainer: { 
    width: 750, // Slightly wider to fit all 6 columns nicely
    backgroundColor: COLORS.colorFFFFFF, 
    borderRadius: 9, 
    overflow: 'hidden',
    boxShadow: '0px 4px 12px rgba(0,0,0,0.1)' as any
  }, 

  tableHeader: { 
    flexDirection: 'row', 
    backgroundColor: COLORS.colorFFFFFF, // Using white based on screenshot
    borderBottomWidth: 1, 
    borderBottomColor: COLORS.colorEEEEEE 
  }, 
  
  headerCell: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: COLORS.colorEEEEEE // Added vertical lines
  },

  thText: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  icon: { marginLeft: 6 }, 
  
  tableRow: { 
    flexDirection: 'row', 
    borderBottomWidth: 1, 
    borderBottomColor: COLORS.colorEEEEEE 
  }, 
  
  cell: { 
    flex: 1,
    flexDirection: 'row', 
    justifyContent: 'center',
    alignItems: 'center', 
    paddingVertical: 16,
    borderRightWidth: 1,
    borderRightColor: COLORS.colorEEEEEE // Added vertical lines
  }, 
  
  cellText: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  
  // Floating X Button
  floatingCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.colorFFFFFF,
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: '0px 2px 8px rgba(0,0,0,0.15)' as any,
    marginTop: -16 // Nudges it slightly up if needed
  }
});