import DateRangePicker from "@/components/admin/ui/DateRangePicker";
import appTheme from "@/constants/theme";
import { Calendar } from '@assets/images/svg/';
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface DateRangeProps {
  setDatePickerVisible: (value: boolean) => void;
  datePickerVisible: boolean;
  onSelectDate: (value: any) => void;
  customeStyles?: boolean;
  initialRange?: { start: Date | null, end: Date | null };
  viewDateRange?: boolean;
}

export default function DateRange({ setDatePickerVisible, datePickerVisible, onSelectDate, customeStyles, initialRange, viewDateRange }: DateRangeProps) {

  const formatDateRange = (data: { start: Date, end: Date }) => {
    const options = { day: '2-digit', month: 'long' } as const;

    const startDate = new Date(data.start).toLocaleDateString('en-GB', options);
    const endDate = new Date(data.end).toLocaleDateString('en-GB', options);

    return `${startDate} - ${endDate}`;
  };
  const formattedRange = useMemo(() => {
    if (!initialRange?.start || !initialRange?.end) return null;
    return formatDateRange({
      start: initialRange.start,
      end: initialRange.end,
    });
  }, [initialRange]);
  return (
    <View style={{ position: 'relative', zIndex: 50 }}>
      <Pressable style={[styles.iconBtn, customeStyles && { height: 32, borderRadius: 8 }, viewDateRange && { width: 200 }]} onPress={() => setDatePickerVisible(!datePickerVisible)}>
        <Calendar width={14} height={14} stroke={appTheme.COLORS.color1E1E1E} strokeWidth={1.5} />
        {viewDateRange && formattedRange ? (
          <>
            <Text style={[styles.iconBtnText, customeStyles && { fontSize: appTheme.SIZES.fontSizeXM }]}>
              {formattedRange}
            </Text>
            <Pressable onPress={() => {
              setDatePickerVisible(false)
              onSelectDate({ start: null, end: null });
              viewDateRange && setDatePickerVisible(false);
            }}>
              X
            </Pressable>
          </>
        ) : (
          <Text style={[styles.iconBtnText, customeStyles && { fontSize: appTheme.SIZES.fontSizeXM }]}>Date Range</Text>
        )}
      </Pressable>

      {/* DateRangePicker wrapper positions the picker exactly below the button, right-aligned */}
      {datePickerVisible && (
        <View style={styles.datePickerWrapper}>
          <DateRangePicker
            visible={datePickerVisible}
            initialRange={initialRange}
            onClose={() => setDatePickerVisible(false)}
            onSelect={(range) => {
              // You can wire this up to actual filtering logic later!
              console.log("Selected range:", range);
              setDatePickerVisible(false);
              onSelectDate(range)
            }}
            style={styles.fontsize}
          />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center', gap: 6, borderWidth: 1,
    borderColor: appTheme.COLORS.color1E1E1E, borderRadius: 6,
    paddingHorizontal: 9, height: 29, width: 130, justifyContent: 'center'
  },
  iconBtnText: {
    fontSize: appTheme.SIZES.fontSizeS, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    color: appTheme.COLORS.color1E1E1E
  },
  datePickerWrapper: {
    position: 'absolute',
    top: 34,
    left: 0,
    zIndex: 100,
  },
  fontsize: {
    fontSize: appTheme.SIZES.fontSizeS
  },
})