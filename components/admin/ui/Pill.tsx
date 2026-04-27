import appTheme from '@/constants/theme';
import { StyleSheet, Text, View } from 'react-native';

interface StatusPillProps {
  text: string;
  backgroundColor: string;
  textColor: string;
  dotColor?: string; // Optional: If not provided, the dot won't render
}

export default function StatusPill({ text, backgroundColor, textColor, dotColor }: Readonly<StatusPillProps>) {
  return (
    <View style={[styles.pill, { backgroundColor }]}>
      {dotColor && <View style={[styles.pillDot, { backgroundColor: dotColor }]} />}
      <Text style={[styles.pillText, { color: textColor }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4, 
    paddingHorizontal: 8, 
    paddingVertical: 5, 
    borderRadius: 30, 
    alignSelf: 'flex-start' 
  },
  pillDot: { 
    width: 6, 
    height: 6, 
    borderRadius: 4 // Scaled from 4
  },
  
  pillText: { 
    fontSize: appTheme.SIZES.fontSizeXS, // 👉 Mapped from 12px to 10px
    fontFamily: appTheme.FONT_FAMILY.archivoRegular, 
  },
});