import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface ActionMenuDropdownProps {
  id: string;
  onClose: () => void;
  onarchive: () => void;
  comingFromCustAttributes?: boolean;
}

export default function ActionMenuDropdown({
  id,
  onClose,
  onarchive,
  comingFromCustAttributes = false
}: ActionMenuDropdownProps) {
  return (
    <View style={styles.dropdownContainer}>
      <Pressable
        style={({ pressed }) => [
          styles.menuItem,
          styles.borderBottom,
          pressed && styles.menuItemPressed,
        ]}
        onPress={() => {
          onClose();
          if (comingFromCustAttributes) {
            router.push(`/customers/customer-attributes/edit/${id}`);
          } else {
            router.push(`/customers/all-customers/edit/${id}`);
          }

        }}
      >
        <Text style={styles.menuText}> {comingFromCustAttributes ? "Edit" : "Edit Customer"}</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.menuItem,
          pressed && styles.menuItemPressed,
        ]}
        onPress={() => {
          onClose();
          onarchive();
        }}
      >
        <Text style={styles.menuText}> {comingFromCustAttributes ? "Delete" : "Archive Customer"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dropdownContainer: {
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 6,
    width: 130,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.colorEEEEEE,
    elevation: 20,
  },

  menuItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },

  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.colorEEEEEE,
  },

  menuItemPressed: {
    backgroundColor: COLORS.colorF4F8FC,
  },

  menuText: {
    textAlign: 'center',
    fontSize: SIZES.fontSizeXS,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color1E1E1E,
  },
});