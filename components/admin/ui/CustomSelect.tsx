import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

const ChevronDownIcon = ChevronDown as any;
const CheckIcon = Check as any;

interface CustomSelectProps {
  label?: string; 
  value: string;
  options: string[];
  onSelect: (val: string) => void;
  required?: boolean;
  placeholder?: string; 
}

export default function CustomSelect({ label, value, options, onSelect, required, placeholder }: Readonly<Readonly<CustomSelectProps>>) {
  const [open, setOpen] = useState(false);

  const hasValue = value && value.length > 0;
  const isActive = open || hasValue;
  let color;
  if(isActive){
    color = hasValue ? COLORS.color1E1E1E : COLORS.color545454;
  } else {
    color = COLORS.color8C8C8C;
  }

  let displayValue;
  if (hasValue) {
    displayValue = value;
  } else if (label && !isActive) {
    displayValue = '';
  } else {
    displayValue = placeholder ?? 'Select Option';
  }

  // Extract the color logic into an independent statement 
  let labelColor = COLORS.color8C8C8C;
  if (isActive) {
    labelColor = hasValue ? COLORS.color1E1E1E : COLORS.color545454;
  }

  // Extract the display text logic into an independent statement to resolve SonarQube S3358
  let displayText = placeholder || 'Select Option';
  if (hasValue) {
    displayText = value;
  } else if (label && !isActive) {
    displayText = '';
  }

  return (
    <View style={[styles.container, { zIndex: open ? 10 : 1 }]}>
      
      {/* Only render the floating label if a label is actually provided */}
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
      
      <Pressable 
        style={[
          styles.selectBox, 
          { borderColor: isActive ? COLORS.color1E1E1E : COLORS.colorEEEEEE }
        ]} 
        onPress={() => setOpen(!open)}
      >
        <Text style={[styles.valueText, !hasValue && { color: COLORS.color8C8C8C }]}>
          {/* Use the pre-calculated variable here */}
          {displayText}
        </Text>
        <ChevronDownIcon size={16} color={COLORS.color545454} /> 
      </Pressable>

      {open && (
        <View style={styles.dropdown}>
          <FlatList
            data={options}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <Pressable 
                style={styles.optionRow} 
                onPress={() => { 
                  // If clicking the currently selected item, deselect it by passing ''
                  onSelect(value === item ? '' : item); 
                  setOpen(false); 
                }}
              >
                <View style={[styles.checkbox, value === item && styles.checkboxActive]}>
                  {value === item && <CheckIcon size={10} color={COLORS.colorFFFFFF} />} 
                </View>
                <Text style={styles.optionText}>{item}</Text>
              </Pressable>
            )}
            style={{ maxHeight: 180 }} 
            showsVerticalScrollIndicator={true}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative' }, 
  
  // Base styles shared by the label no matter where it is
  labelBase: { 
    fontFamily: FONT_FAMILY.archivoRegular, 
    position: 'absolute', 
    left: 12, 
    backgroundColor: COLORS.colorFFFFFF, 
    zIndex: 2, 
    paddingHorizontal: 3 
  },
  
  // Style when label is on the top border
  labelActive: { 
    top: -8, 
    fontSize: SIZES.fontSizeXS 
  },
  
  // Style when label is inside acting like a placeholder
  labelInactive: { 
    top: 12, 
    fontSize: SIZES.fontSizeXM 
  },
  
  asterisk: { color: COLORS.colorAC2929 },
  
  // Select Box matching CustomInput paddings
  selectBox: { 
    paddingVertical: 12, 
    paddingHorizontal: 16, 
    borderWidth: 1, 
    borderRadius: 6, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: COLORS.colorFFFFFF 
  },
  
  valueText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color1E1E1E },
  
  // Dropdown dynamically anchors below the selectBox
  dropdown: { 
    position: 'absolute', 
    top: '100%', 
    marginTop: 4, 
    left: 0, 
    right: 0, 
    backgroundColor: COLORS.colorFFFFFF, 
    borderWidth: 1, 
    borderColor: COLORS.colorEEEEEE, 
    borderRadius: 6, 
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)' as any, 
    zIndex: 100 
  },
  
  optionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, gap: 10, borderBottomWidth: 1, borderBottomColor: COLORS.colorF7F7F7 }, 
  
  checkbox: { width: 14, height: 14, borderWidth: 1, borderColor: COLORS.color8C8C8C, borderRadius: 3, justifyContent: 'center', alignItems: 'center' }, 
  checkboxActive: { backgroundColor: COLORS.color1E1E1E, borderColor: COLORS.color1E1E1E },
  
  optionText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
});