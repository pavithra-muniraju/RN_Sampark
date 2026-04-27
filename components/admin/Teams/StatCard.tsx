import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { UserActive, UserInactive, Users } from '@assets/images/svg';
import { StyleSheet, Text, View } from 'react-native';


interface StatCardProps {
  title: string;
  value: string | number;
  type: 'total' | 'active' | 'inactive';
}

export default function StatCard({ title, value, type }: Readonly<StatCardProps>) {
  const renderIcon = () => {
    switch (type) {
      case 'total': 
        return <Users width={16} height={16} stroke={COLORS.color1E1E1E} />; // Or fill={...}
      case 'active': 
        return <UserActive width={16} height={16} stroke={COLORS.color1E1E1E} />; // Or fill={...}
      case 'inactive': 
        return <UserInactive width={16} height={16} stroke={COLORS.color1E1E1E} />; // Or fill={...}
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.iconWrapper}>
        {renderIcon()}
      </View>
      <View style={styles.textWrapper}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, // Flexbox for horizontal scaling
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 8, 
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10, 
    // Web shadow
  },
  iconWrapper: {
    borderRadius: 10, // Scaled from 8
    padding:14,
    backgroundColor: COLORS.colorF4F8FC,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textWrapper: {
    flexDirection: 'column',
    gap: 6,
  },
  
  // 👉 Mapped XM (14px) to XXS (10px)
  title: {
    fontSize: SIZES.fontSizeXM,
    color: COLORS.color545454,
    fontFamily: FONT_FAMILY.ArchivoSemiBold,
  },
  
  // 👉 Mapped 32px to 24px (since 32 * 0.73 = ~23.3px)
  value: {
    fontSize: SIZES.fontSizeXL,
    color: COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.ArchivoMedium,
  },
});