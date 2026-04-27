import CustomButton from '@/components/admin/ui/CustomButton';
import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { User } from '@assets/images/svg';
import { StyleSheet, Text, View } from 'react-native';


interface ProfileHeaderProps {
  name: string;
  role: string;
  showEditButton?: boolean; // 👉 NEW: Optional prop to control button visibility
  onShowTeamModal?: () => void; // Optional callback for button action
}

export default function ProfileHeader({ 
  name, 
  role, 
  showEditButton = true, // 👉 NEW: Defaults to true so it works normally everywhere else
  onShowTeamModal
}: Readonly<ProfileHeaderProps>) {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>

        <View style={styles.profileBox}>
          <View style={styles.avatar}>
            <User width={14} height={14} fill={COLORS.color1E1E1E} />
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.role}>Role: {role}</Text>
          </View>
        </View>

      </View>

      {/* 👉 NEW: Conditionally render the button */}
      {showEditButton && (
        <CustomButton 
          title="View Another Team" 
          onPress={onShowTeamModal || (() => {})} 
        />
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.colorFFFFFF,
    paddingVertical: 16, 
    paddingHorizontal:12,
    borderRadius: 8, 
  },
  leftSection: {
    flex:1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28, 
  },
  profileBox:{
    flexDirection:'row',
    gap:12,
    width:'100%',
    maxWidth:256,
  },
  avatar: {
    width: 42, 
    height: 42,
    borderRadius: 24, 
    backgroundColor: COLORS.colorE1EBF5, 
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoBox: {
    justifyContent:'center',
    gap: 4,
  },
  
  name: {
    fontSize: SIZES.fontSizeM,
    fontFamily: FONT_FAMILY.ArchivoSemiBold,
    color: COLORS.color1E1E1E,
  },
  
  role: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color8C8C8C,
  },
  divider: {
    width: 1,
    height: 55, 
    backgroundColor: COLORS.colorEEEEEE,
  },
  
});