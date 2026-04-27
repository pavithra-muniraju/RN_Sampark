import { COLORS, FONT_FAMILY, FONT_SIZES, SIZES } from '@/constants/theme';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import CustomButton from './CustomButton';

const XIcon = X as any;
const CalendarIcon = Calendar as any;
const ChevronLeftIcon = ChevronLeft as any;
const ChevronRightIcon = ChevronRight as any;

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

interface DateRangePickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (range: { start: Date | null, end: Date | null }) => void;
  initialRange?: { start: Date | null, end: Date | null };
  style?: any;
}

export default function DateRangePicker({ visible, onClose, onSelect, initialRange, style }: Readonly<DateRangePickerProps>) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  // Sync with initialRange every time it opens
  useEffect(() => {
    if (visible) {
      setStartDate(initialRange?.start || null);
      setEndDate(initialRange?.end || null);
      
      // Open to the month of the selected start date, or default to today
      if (initialRange?.start) {
        setCurrentDate(new Date(initialRange.start));
      } else {
        setCurrentDate(new Date());
      }
    }
  }, [visible, initialRange]);

  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  const handleDateClick = (dayObj: { day: number, monthOffset: number }) => {
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + dayObj.monthOffset, dayObj.day);
    clickedDate.setHours(0,0,0,0);

    if (startDate && !endDate && clickedDate >= startDate) {
      setEndDate(clickedDate);
    } else {
      setStartDate(clickedDate);
      setEndDate(null);
    }
  };

  const handleDone = () => {
    onSelect({ start: startDate, end: endDate });
    onClose();
  };

  const handleCancel = () => {
    // Clear the filter entirely
    onSelect({ start: null, end: null });
    onClose();
  };

  const generateCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    let dates = [];
    let currentWeek = [];

    for (let i = firstDay - 1; i >= 0; i--) currentWeek.push({ day: prevMonthDays - i, monthOffset: -1 });

    for (let i = 1; i <= daysInMonth; i++) {
      currentWeek.push({ day: i, monthOffset: 0 });
      if (currentWeek.length === 7) { dates.push(currentWeek); currentWeek = []; }
    }

    let nextMonthDay = 1;
    while (currentWeek.length > 0 && currentWeek.length < 7) {
      currentWeek.push({ day: nextMonthDay++, monthOffset: 1 });
    }
    if (currentWeek.length > 0) dates.push(currentWeek);

    return dates;
  };

  if (!visible) return null;

  const datesGrid = generateCalendar();
  const formatDisplay = (d: Date | null) => d ? `${MONTH_NAMES[d.getMonth()].slice(0,3)} ${d.getDate()}` : '';

  return (
    // Rendered strictly as a popover container, NO modal or background overlay!
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, style]}>Custom Date</Text>
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <XIcon size={12} color={COLORS.color1E1E1E} />
        </Pressable>
      </View>

      <View style={styles.inputsRow}>
        <View style={styles.dateInput}>
          <Text style={[styles.placeholder, startDate && { color: COLORS.color1E1E1E }, style]}>
            {startDate ? formatDisplay(startDate) : 'from'}
          </Text>
          <CalendarIcon size={10} color={COLORS.color545454} />
        </View>
        <Text style={{ color: COLORS.colorD9D9D9, fontSize: 10 }}>-</Text>
        <View style={styles.dateInput}>
          <Text style={[styles.placeholder, endDate && { color: COLORS.color1E1E1E },style ]}>
            {endDate ? formatDisplay(endDate) : 'to'}
          </Text>
          <CalendarIcon size={10} color={COLORS.color545454} /> 
        </View>
      </View>

      <View style={styles.monthControls}>
        <Pressable onPress={() => changeMonth(-1)} style={{ padding: 4 }}><ChevronLeftIcon size={14} color={COLORS.color1E1E1E} /></Pressable>
        <Text style={[styles.monthText, style]}>{MONTH_NAMES[currentDate.getMonth()]} {currentDate.getFullYear()}</Text>
        <Pressable onPress={() => changeMonth(1)} style={{ padding: 4 }}><ChevronRightIcon size={14} color={COLORS.color1E1E1E} /></Pressable> 
      </View>

      <View style={styles.calendarGrid}>
        <View style={styles.row}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <Text key={`day-${d}-${i}`} style={styles.dayHeader}>{d}</Text>)}
        </View>
        
        {datesGrid.map((week, rIndex) => (
          <View key={`${week[0].day}-${week[0].monthOffset}`} style={styles.row}>
            {week.map((cell, cIndex) => {
              const cellDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + cell.monthOffset, cell.day);
              cellDate.setHours(0,0,0,0);
              
              const isStart = startDate?.getTime() === cellDate.getTime();
              const isEnd = endDate?.getTime() === cellDate.getTime();
              const inRange = startDate && endDate && cellDate > startDate && cellDate < endDate;

              return (
                <Pressable 
                  key={`${cell.day}-${cell.monthOffset}`} 
                  style={[styles.dateCell, inRange && styles.inRangeBg]}
                  onPress={() => handleDateClick(cell)}
                >
                  <View style={[styles.dateCircle, (isStart || isEnd) && styles.activeDateCircle]}>
                    <Text style={[
                      styles.dateText, 
                      cell.monthOffset !== 0 && styles.fadedText,
                      (isStart || isEnd) && styles.activeDateText, style
                    ]}>
                      {cell.day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <CustomButton title="Cancel" variant="outline" onPress={handleCancel} style={{ flex: 1 }} />
        <CustomButton title="Done" onPress={handleDone} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: 240, backgroundColor: COLORS.colorFFFFFF, borderRadius: 9, padding: 16, boxShadow: '0px 3px 18px rgba(0, 0, 0, 0.15)' as any }, 
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }, 
  title: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  closeBtn: { padding: 4, backgroundColor: COLORS.colorF4F8FC, borderRadius: 12 },
  inputsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }, 
  dateInput: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 6, paddingHorizontal: 6, height: 30, width: 95 }, 
  placeholder: { fontSize: FONT_SIZES.paragraph5, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color8C8C8C },
  monthControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingHorizontal: 12 }, 
  monthText: { fontSize: FONT_SIZES.paragraph5, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  calendarGrid: { marginBottom: 16 }, 
  row: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 4 }, 
  dayHeader: { width: 22, textAlign: 'center', fontSize: 9, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, marginBottom: 4 }, 
  dateCell: { width: 24, height: 24, justifyContent: 'center', alignItems: 'center' }, 
  inRangeBg: { backgroundColor: COLORS.colorF4F8FC }, 
  dateCircle: { width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center' }, 
  activeDateCircle: { backgroundColor: COLORS.color1E1E1E },
  dateText: { fontSize: FONT_SIZES.paragraph5, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color1E1E1E },
  activeDateText: { color: COLORS.colorFFFFFF, fontFamily: FONT_FAMILY.ArchivoSemiBold },
  fadedText: { color: COLORS.color8C8C8C },
  footer: { flexDirection: 'row', gap: 8 } 
});