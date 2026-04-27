// components/admin/FilterInputColumn.tsx
import appTheme from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

interface FilterInputProps {
  label: string;
  placeholder: string;
  flex?: number; 
  value?: string;
  onChangeText?: (text: string) => void;
  icon?: React.ReactNode;
  customStyle? : object
}

export default function FilterInputColumn({ label, placeholder, flex = 1, value, onChangeText, icon, customStyle }: Readonly<FilterInputProps>) {
  return (
    <View style={{ flex, paddingRight: 9 }}> {/* Scaled from 12 */}
      <Text style={styles.colHeader}>{label}</Text>
      <View style={styles.inputBox}>
        
        {/* Render the icon here if it was passed in */}
        {icon && <View style={{ marginRight: 6 }}>{icon}</View>} {/* Scaled from 8 */}
        
        <TextInput 
          style={[styles.input, customStyle]} 
          placeholder={placeholder} 
          placeholderTextColor={appTheme.COLORS.color8C8C8C}
          value={value}
          onChangeText={onChangeText}
          numberOfLines={1} // Ensures the text stays on a single line
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  colHeader: { 
    fontSize: appTheme.SIZES.fontSizeXM, // 👉 Mapped from 16px to 12px
    color: appTheme.COLORS.color1E1E1E, 
    marginBottom: 6, // Scaled from 8
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, 
  },
  inputBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: appTheme.COLORS.colorEEEEEE, 
    borderRadius: 6, // Scaled from 8
    padding: 8, 
    paddingLeft:12,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    overflow: 'hidden', // 👉 FIX: Keeps everything inside the border radius
  },
  input: { 
    flex: 1, 
    minWidth: 0, // 👉 FIX: Forces Flexbox to allow shrinking below text width
    overflow: 'hidden', // 👉 FIX: Clips overflowing text
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color8C8C8C, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular, 
    outlineStyle: 'none' 
  } as any,
});