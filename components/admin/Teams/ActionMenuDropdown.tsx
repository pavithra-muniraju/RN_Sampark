import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface ActionMenuDropdownProps {
  userId: string;
  onClose: () => void;
  onDelete: () => void;
}

export default function ActionMenuDropdown({ userId, onClose, onDelete }: Readonly<ActionMenuDropdownProps>) {
  return (
    <View style={styles.dropdownContainer}>
      <Pressable 
        style={({ pressed }) => [styles.menuItem, {borderBottomWidth:1,borderBottomColor:COLORS.colorEEEEEE}, pressed && styles.menuItemPressed]}
        onPress={() => {
          onClose();
          router.push(`/Teams/User/edit/${userId}`);
        }}
      >
        <Text style={styles.menuText}>Edit Profile</Text>
      </Pressable>
      
      <Pressable 
        style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
        onPress={() => {
          onClose();
          onDelete();
        }}
      >
        <Text style={styles.menuText}>Delete User</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dropdownContainer: {
    position: 'absolute',
    right: 15, 
    top: 22, 
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 6, 
    width: 102, 
    paddingVertical: 6, 
    
    // 👉 FIXED 1: Added a light border so it never merges with the white row beneath it
    borderWidth: 1,
    borderColor: COLORS.colorEEEEEE,
    
    // 👉 FIXED 2: Added 'as any' to ensure the web compiler doesn't drop the shadow
    boxShadow: '0px 3px 9px rgba(0, 0, 0, 0.1)' as any, 
    zIndex: 1000,
  },
  menuItem: {
    paddingVertical: 7, 
    paddingHorizontal: 12, 
  },
  menuItemPressed: {
    backgroundColor: COLORS.colorF4F8FC,
  },
  menuText: {
    textAlign:'center',
    fontSize: SIZES.fontSizeXXS,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color1E1E1E,
  }
});