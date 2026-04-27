import appTheme from "@/constants/theme";
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function UploadErrorsScreen() {
  const errors = [
    { type: 'employee code incorrect', lines: '1,3,5' },
    { type: 'customer not exist', lines: '1,3,5' },
    { type: 'day and date combo not matching', lines: '1,3,5' },
    { type: 'incorrect file type or incorrect fields', lines: '1,3,5' },
    { type: 'past date plan cannot be uploaded', lines: '1,3,5' },
  ];

  return (
    <View style={styles.container}>
      
      {/* PAGE HEADER SECTION */}
      <View style={styles.pageHeaderRow}>
        <View style={styles.pageHeaderGroup}>
          <Text style={styles.pageTitle}>View Errors</Text>
          <Text style={styles.pageSubtitle}>Please fix the following input errors:</Text>
        </View>
      </View>

      {/* MAIN CONTENT CARD */}
      <View style={styles.card}>
        
        {/* TABLE HEADER */}
        <View style={styles.tableHeader}>
          <Text style={styles.th}>Error type</Text>
          <Text style={styles.th}>Error line</Text>
        </View>

        {/* TABLE ROWS */}
        <ScrollView showsVerticalScrollIndicator={false}>
          {errors.map((error, idx) => (
            <View key={`${error.type}-${idx}`} style={styles.row}>
              <Text style={styles.tdBold}>{error.type}</Text>
              <Text style={styles.td}>{error.lines}</Text>
            </View>
          ))}
        </ScrollView>
        
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: appTheme.COLORS.colorF4F8FC, },
  
  pageHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, 
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    padding: 24,
  },
  pageHeaderGroup: { gap: 4, flex: 1 },
  
  // 👉 Replaced fontWeight 600 with ArchivoSemiBold
  pageTitle: { 
    fontSize: appTheme.SIZES.fontSizeXL, 
    color: appTheme.COLORS.color1E1E1E, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, 
    lineHeight: 24 
  },
  
  // 👉 Replaced 400 default with archivoRegular
  pageSubtitle: { 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color545454, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular, 
    lineHeight: 18 
  },

  card: { 
    backgroundColor: appTheme.COLORS.colorFFFFFF, 
    borderRadius: 12, 
    flex: 1, 
    borderWidth: 1, 
    borderColor: appTheme.COLORS.colorEEEEEE, 
    shadowColor: appTheme.COLORS.color000000, 
    shadowOpacity: 0.03, 
    shadowRadius: 10, 
    elevation: 2, 
    padding: 24 
  },
  
  tableHeader: { 
    flexDirection: 'row', 
    backgroundColor: appTheme.COLORS.colorF7F7F7, 
    padding: 16, 
    borderTopLeftRadius: 8, 
    borderTopRightRadius: 8, 
    borderBottomWidth: 1, 
    borderColor: appTheme.COLORS.colorEEEEEE 
  },
  
  // 👉 Replaced fontWeight 600 with ArchivoSemiBold
  th: { 
    flex: 1, 
    textAlign: 'center', 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color545454, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold 
  },
  
  row: { 
    flexDirection: 'row', 
    padding: 16, 
    borderBottomWidth: 1, 
    borderColor: appTheme.COLORS.colorEEEEEE 
  },
  
  // 👉 Replaced fontWeight 600 with ArchivoSemiBold
  tdBold: { 
    flex: 1, 
    textAlign: 'center', 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color1E1E1E, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold 
  },
  
  // 👉 Replaced 400 default with archivoRegular
  td: { 
    flex: 1, 
    textAlign: 'center', 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color545454, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular 
  }
});