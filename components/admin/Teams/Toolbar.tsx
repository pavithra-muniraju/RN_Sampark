import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { DownloadIcon, FilterIcon, SearchIcon, } from '@assets/images/svg/';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

import { Calendar } from 'lucide-react-native';
import DateRange from '../DateRange';

const CalendarIcon = Calendar as any;
interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onOpenFilters: () => void;
  dateRange: { start: Date | null; end: Date | null };
  onDateRangeSelect: (range: { start: Date | null; end: Date | null }) => void;
  onDownload?: () => void; // Optional for when you implement downloads
  searchPlaceholder: string; //placeholder for the search input
  viewDateRange?: boolean; // Whether to show the date range 
}

export default function Toolbar({
  searchQuery,
  onSearchChange,
  onOpenFilters,
  dateRange,
  onDateRangeSelect,
  onDownload,
  searchPlaceholder,
  viewDateRange,
}: Readonly<ToolbarProps>) {
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [popoverTop, setPopoverTop] = useState(40);

  const { height: screenHeight } = useWindowDimensions();
  const dateBtnRef = useRef<View>(null);

  const handleOpenDatePicker = () => {
    if (datePickerVisible) {
      setDatePickerVisible(false);
      return;
    }

    dateBtnRef.current?.measure((x, y, width, height, pageX, pageY) => {
      const POPOVER_HEIGHT = 350;
      const BOTTOM_MARGIN = 0;
      const expectedBottomEdge = pageY + 40 + POPOVER_HEIGHT;

      if (expectedBottomEdge > screenHeight) {
        const shiftUpAmount = expectedBottomEdge - (screenHeight - BOTTOM_MARGIN);
        setPopoverTop(40 - shiftUpAmount);
      } else {
        setPopoverTop(40);
      }
      setDatePickerVisible(true);
    });
  };

  return (
    <View style={styles.toolbar}>
      <View style={styles.searchBox}>
        <SearchIcon width={12} height={12} stroke={COLORS.color8C8C8C} strokeWidth={2.5} />
        <TextInput
          placeholder={searchPlaceholder}
          style={styles.searchInput}
          placeholderTextColor={COLORS.color8C8C8C}
          value={searchQuery}
          onChangeText={onSearchChange}
        />
      </View>

      <View style={styles.actionsBox}>
        <Pressable style={styles.iconBtn} onPress={onOpenFilters}>
          <FilterIcon height={14} width={14} strokeWidth={1.2} stroke={COLORS.color1E1E1E} />
          <Text style={styles.iconBtnText}>Filters</Text>
        </Pressable>

        <DateRange setDatePickerVisible={setDatePickerVisible}
          datePickerVisible={datePickerVisible}
          initialRange={dateRange}
          customeStyles={true}
          viewDateRange={viewDateRange}
          onSelectDate={(range) => {
            onDateRangeSelect(range);
            setDatePickerVisible(false);
          }} />

        {/* Smart Date Picker Anchor */}
        {/* <View style={{ position: 'relative', zIndex: 100 }} ref={dateBtnRef}>
          <Pressable style={styles.iconBtn} onPress={handleOpenDatePicker}>
            <CalendarIcon size={12} color={COLORS.color545454} />
            <Text style={styles.iconBtnText}>Date range</Text>
          </Pressable>

          {datePickerVisible && (
            <View style={[styles.datePickerPopover, { top: popoverTop }]}>
              <DateRangePicker
                visible={true}
                initialRange={dateRange}
                onClose={() => setDatePickerVisible(false)}
                onSelect={(range) => {
                  onDateRangeSelect(range);
                  setDatePickerVisible(false);
                }}
              />
            </View>
          )}
        </View> */}

        <Pressable style={styles.iconBtn} onPress={onDownload}>
          <DownloadIcon width={18} height={18} strokeWidth={2.5} color={COLORS.color1E1E1E} />
          <Text style={styles.iconBtnText}>Download</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: 0, zIndex: 10, gap: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 6, paddingHorizontal: 9, width: 280, height: 35, gap: 6 },
  searchInput: { flex: 1, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, outlineStyle: 'none' } as any,
  actionsBox: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.color1E1E1E, borderRadius: 8, paddingVertical: 7, paddingHorizontal: 14, },
  iconBtnText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  datePickerPopover: { position: 'absolute', right: 0, zIndex: 1000 },
});