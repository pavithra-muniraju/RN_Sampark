import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

interface CustomInputProps extends TextInputProps {
  label: string;
  required?: boolean;
}

export default function CustomInput({ label, required, style, onFocus, onBlur, ...props }: Readonly<Readonly<CustomInputProps>>) {
  // 1. New state to track if the user has clicked into the input
  const [isFocused, setIsFocused] = useState(false);
  
  // 2. Check if it has a value
  const hasValue = props.value && props.value.length > 0;
  
  // 3. The label is "Active" (floats to top) if there's a value OR if you are currently typing in it
  const isActive = isFocused || hasValue;

  // Extract the color logic into an independent statement to resolve SonarQube S3358
  let labelColor = COLORS.color8C8C8C;
  if (isActive) {
    labelColor = hasValue ? COLORS.color1E1E1E : COLORS.color545454;
  }
  let color ;
  if(isActive){
    color = hasValue ? COLORS.color1E1E1E : COLORS.color545454;
  } else {
    color = COLORS.color8C8C8C;
  }

  return (
    <View style={styles.container}>
      {/* 4. Dynamically switch between Active (top border) and Inactive (inside) styles */}
      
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
      
      <TextInput 
        style={[
          styles.input, 
          { borderColor: isActive ? COLORS.color1E1E1E : COLORS.colorEEEEEE },
          style
        ]} 
        // 5. Only show the actual placeholder (e.g., "*****") if the label has moved up
        placeholder={isActive ? props.placeholder : ''}
        placeholderTextColor={COLORS.color8C8C8C}
        onFocus={(e) => {
          setIsFocused(true);
          if (onFocus) onFocus(e); // Pass focus event up if needed elsewhere
        }}
        onBlur={(e) => {
          setIsFocused(false);
          if (onBlur) onBlur(e); // Pass blur event up if needed elsewhere
        }}
        {...props as any} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative', 
  },
  
  // Base styles shared by the label no matter where it is
  labelBase: {
    fontFamily: FONT_FAMILY.archivoRegular,
    position: 'absolute',
    left: 12, // Adjusted to visually align better with the new 16px horizontal padding
    backgroundColor: COLORS.colorFFFFFF,
    zIndex: 1,
    paddingHorizontal: 3, 
  },
  
  // Style when label is on the top border
  labelActive: {
    top: -8, // Slightly adjusted to center perfectly on the border line
    fontSize: SIZES.fontSizeXS, 
  },
  
  // Style when label is inside acting like a placeholder
  labelInactive: {
    top: 12, // Matches the new paddingVertical of the input so it perfectly centers
    fontSize: SIZES.fontSizeXM, // Matches the size of standard input text
  },
  
  asterisk: {
    color: COLORS.colorAC2929,
  },
  
  input: {
    // Replaced height with your requested paddings
    paddingVertical: 12,
    paddingHorizontal: 16, 
    borderWidth: 1,
    borderRadius: 6, 
    fontSize: SIZES.fontSizeXM, 
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color1E1E1E,
    outlineStyle: 'none',
  } as any,
});