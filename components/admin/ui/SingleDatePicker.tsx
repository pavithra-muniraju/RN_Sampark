import { COLORS, FONT_FAMILY, FONT_SIZES, SIZES } from '@/constants/theme';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

const ChevronLeftIcon = ChevronLeft as any;
const ChevronRightIcon = ChevronRight as any;

interface SingleDatePickerProps {
  value: string; // 'YYYY-MM-DD'
  onSelect: (date: string) => void;
  onClose: () => void;
}

export default function SingleDatePicker({ value, onSelect, onClose }: Readonly<SingleDatePickerProps>) {
  const initialDate = value ? new Date(value) : new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const blanks = Array.from({ length: firstDayOfMonth }, () => null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const totalSlots = [...blanks, ...days];

  const handleDaySelect = (day: number) => {
    // Format safely to YYYY-MM-DD
    const yyyy = year;
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    onSelect(`${yyyy}-${mm}-${dd}`);
  };

  return (
    <>
      {Platform.OS === 'web' && (
        <Pressable style={styles.overlay} onPress={onClose} />
      )}
      <View style={styles.popover}>
        <View style={styles.calendarHeader}>
          <Pressable onPress={() => setCurrentMonth(new Date(year, month - 1, 1))} style={styles.navBtn}>
            <ChevronLeftIcon size={16} color={COLORS.color1E1E1E} />
          </Pressable>
          <Text style={styles.monthText}>{monthNames[month]} {year}</Text>
          <Pressable onPress={() => setCurrentMonth(new Date(year, month + 1, 1))} style={styles.navBtn}>
            <ChevronRightIcon size={16} color={COLORS.color1E1E1E} />
          </Pressable>
        </View>

        <View style={styles.weekRow}>
          {weekDays.map((day, i) => (
            <Text key={`weekDay-${day}`} style={styles.weekDayText}>{day}</Text>
          ))}
        </View>

        <View style={styles.daysGrid}>
          {totalSlots.map((day, index) => {
            const isSelected = value === `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            if (day === null) return <View key={`day-${day}_${index}`} style={styles.dayCell} />;
            return (
              <Pressable 
                key={`day-${day}_${index}`} 
                style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                onPress={() => handleDaySelect(day)}
              >
                <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>{day}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90 } as any,
  popover: {
    width: 250,
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.colorEEEEEE,
    padding: 12,
    boxShadow: '0px 4px 12px rgba(0,0,0,0.1)' as any,
    zIndex: 100,
  },
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  monthText: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  navBtn: { padding: 4 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 },
  weekDayText: { fontSize: FONT_SIZES.paragraph5, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color8C8C8C, width: 24, textAlign: 'center' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
  dayCell: { width: '14.28%', height: 30, justifyContent: 'center', alignItems: 'center', marginVertical: 2 },
  dayCellSelected: { backgroundColor: COLORS.color1E1E1E, borderRadius: 15 },
  dayText: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color1E1E1E },
  dayTextSelected: { color: COLORS.colorFFFFFF, fontFamily: FONT_FAMILY.ArchivoBold }
});