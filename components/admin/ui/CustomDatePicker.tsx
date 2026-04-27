import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY } from '@/constants/theme';
import SingleDatePicker from '@components/admin/ui/SingleDatePicker';
import { Calendar } from 'lucide-react-native';

const CalendarIcon = Calendar as any;

interface CustomDatePickerProps {
  label?: string;
  value: string;
  onSelect: (date: string) => void;
  required?: boolean;
  placeholder?: string;
}

export default function CustomDatePicker({ label, value, onSelect, required, placeholder }: Readonly<CustomDatePickerProps>) {
  const [open, setOpen] = useState(false);

  const hasValue = value && value.length > 0;
  const isActive = open || hasValue;

  // Extract the color logic into an independent statement
  let labelColor = COLORS.color8C8C8C;
  if (isActive) {
    labelColor = hasValue ? COLORS.color1E1E1E : COLORS.color545454;
  }

  // Extract the display text logic into an independent statement
  let displayText = placeholder || 'Select Date';
  if (hasValue) {
    displayText = value;
  } else if (label && !isActive) {
    displayText = '';
  }

  return (
    <View style={[styles.container, { zIndex: open ? 50 : 1 }]}>
      
      {/* Floating Label */}
      {label ? (
        <Text 
          style={[
            styles.labelBase,
            isActive ? styles.labelActive : styles.labelInactive,
            { color: labelColor }
          ]}
        >
          {label}
          {required && <Text style={styles.asterisk}>*</Text>}
        </Text>
      ) : null}

      {/* Input Box */}
      <Pressable 
        style={[
          styles.dateInputBox, 
          { borderColor: isActive ? COLORS.color1E1E1E : COLORS.colorEEEEEE }
        ]}
        onPress={() => setOpen(!open)}
      >
        <Text style={[styles.dateInputText, !hasValue && { color: COLORS.color8C8C8C }]}>
          {displayText}
        </Text>
        <CalendarIcon size={16} color={COLORS.color545454} />
      </Pressable>

      {/* Dropdown Calendar */}
      {open && (
        <View style={styles.datePickerWrapper}>
          <SingleDatePicker 
            value={value} 
            onSelect={(date) => {
              onSelect(date);
              setOpen(false);
            }} 
            onClose={() => setOpen(false)}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative' },
  
  // Floating Label Styles
  labelBase: { 
    fontFamily: FONT_FAMILY.archivoRegular, 
    position: 'absolute', 
    left: 12, 
    backgroundColor: COLORS.colorFFFFFF, 
    zIndex: 2, 
    paddingHorizontal: 3 
  },
  labelActive: { 
    top: -8, 
    fontSize: SIZES.fontSizeXS 
  },
  labelInactive: { 
    top: 12, 
    fontSize: SIZES.fontSizeXM 
  },
  asterisk: { color: COLORS.colorAC2929 },

  // Input Box Styles
  dateInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12, 
    paddingHorizontal: 16, 
    borderWidth: 1,
    borderRadius: 6, 
    backgroundColor: COLORS.colorFFFFFF,
  },
  dateInputText: {
    fontSize: SIZES.fontSizeXM, 
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color1E1E1E,
  },

  // Popover Wrapper
  datePickerWrapper: {
    position: 'absolute',
    top: '100%', 
    marginTop: 4, 
    left: 0,
    zIndex: 100,
  }
});