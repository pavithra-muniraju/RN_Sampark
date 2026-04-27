import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import React from 'react';
import { Pressable, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'solid' | 'outline';
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export default function CustomButton({ 
  title, 
  onPress, 
  variant = 'solid', 
  style, 
  textStyle,
  icon 
}: Readonly<Readonly<CustomButtonProps>>) {
  const isSolid = variant === 'solid';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isSolid ? styles.solidButton : styles.outlineButton,
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {icon && <>{icon}</>}
      <Text style={[
        styles.text,
        isSolid ? styles.solidText : styles.outlineText,
        textStyle
      ]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8, 
    borderRadius: 8, 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  solidButton: {
    backgroundColor: COLORS.color1E1E1E,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.color1E1E1E,
  },
  
  text: {
    fontSize: SIZES.fontSizeXM, 
    fontFamily: FONT_FAMILY.ArchivoBold,
  },
  
  solidText: {
    color: COLORS.colorFFFFFF,
  },
  outlineText: {
    color: COLORS.color1E1E1E,
  },
});