import { COLORS, FONT_FAMILY, FONT_SIZES, SIZES } from '@/constants/theme';
import { StarShine, User } from '@assets/images/svg';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import CustomButton from '../ui/CustomButton';


interface ProfileHeaderProps {
  userId: string;
  name: string;
  role: string;
  rank: string;
  points: string;
  designationTag: string;
  showEditButton?: boolean; // 👉 NEW: Optional prop to control button visibility
}

export default function ProfileHeader({ 
  userId, 
  name, 
  role, 
  rank, 
  points, 
  designationTag, 
  showEditButton = true // 👉 NEW: Defaults to true so it works normally everywhere else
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
        
        <View style={styles.divider} />
        
        <View style={styles.statsBox}>
          <View style={styles.tagPill}>
            <Text style={styles.tagText}>{designationTag}</Text>
          </View>
          <View style={styles.pointsRow}>
            <Text style={styles.rankText}>{rank}</Text>
            <View style={styles.verticalLine}></View>
            <StarShine width={12} height={12} fill={COLORS.colorFECB33} />
            <Text style={styles.rankText}>{points}</Text>
          </View>
        </View>

      </View>

      {/* 👉 NEW: Conditionally render the button */}
      {showEditButton && (
        <CustomButton 
          title="Edit Profile" 
          onPress={() => router.push(`/Teams/User/edit/${userId}`)} 
        />
      )}
    </View>
  );
}

// ... (keep all your existing styles the exact same)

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
    backgroundColor: COLORS.colorDAFDD2, 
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

  statsBox: {
    gap: 4, 
    alignItems: 'flex-start',
  },
  tagPill: {
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    backgroundColor: COLORS.colorFFE0E0, 
    borderRadius: 20, 
  },
  
  tagText: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color1E1E1E,
  },
  pointsRow: {
    borderWidth:1,
    borderColor: COLORS.colorEEEEEE,
    borderRadius:12,
    paddingVertical:6,
    paddingHorizontal:8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  
  rankText: {
    fontSize: SIZES.fontSizeXS,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color1E1E1E,
  },
  verticalLine:{
    width: 1,                // Thinness of the line
    backgroundColor: COLORS.colorEEEEEE, // Give it a color so it's visible
    height: 12,           // Prevents the line from touching the very top/bottom
  },
  
  // 👉 Mapped XS (12px) to 8px and replaced default fontWeight
  
});