import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const ChevronDownIcon = ChevronDown as any;
const ChevronLeftIcon = ChevronLeft as any;
const ChevronRightIcon = ChevronRight as any;

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: Readonly<PaginationProps>) {
  return (
    <View style={styles.container}>
      <Pressable 
        style={styles.arrowBtn} 
        disabled={currentPage === 1}
        onPress={() => onPageChange(currentPage - 1)}
      >
        <ChevronLeftIcon size={12} color={currentPage === 1 ? COLORS.colorD9D9D9 : COLORS.color1E1E1E} /> {/* Scaled from 16 */}
      </Pressable>

      <Text style={styles.text}>Page</Text>
      
      <Pressable style={styles.pageDropdown}>
        <Text style={styles.pageText}>{currentPage}</Text>
        <ChevronDownIcon size={10} color={COLORS.color1E1E1E} /> {/* Scaled from 14 */}
      </Pressable>
      
      <Text style={styles.text}>of {totalPages}</Text>

      <Pressable 
        style={styles.arrowBtn} 
        disabled={currentPage === totalPages}
        onPress={() => onPageChange(currentPage + 1)}
      >
        <ChevronRightIcon size={12} color={currentPage === totalPages ? COLORS.colorD9D9D9 : COLORS.color1E1E1E} /> {/* Scaled from 16 */}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', 
    paddingVertical: 8, // Scaled from 16
    paddingHorizontal: 18, // Scaled from 24
    gap: 9, // Scaled from 12
  },
  
  text: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.ArchivoSemiBold,
    color: COLORS.color1E1E1E,
  },
  pageDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6, // Scaled from 8
    borderWidth: 1,
    borderColor: COLORS.colorEEEEEE,
    borderRadius: 6, // Scaled from 8
    paddingHorizontal: 9, // Scaled from 12
    paddingVertical: 4, // Scaled from 6
    backgroundColor: COLORS.colorFFFFFF,
  },
  
  pageText: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.ArchivoSemiBold,
    color: COLORS.color1E1E1E,
  },
  arrowBtn: {
    padding: 3, // Scaled from 4
  }
});