import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const ChevronRightIcon = ChevronRight as any;

export const PROFILE_TABS = [
  'Profile',
  'Assigned Team',
  'Schemes',
  'Orders',
  'Schedule',
  'Activity History',
];

interface ProfileSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function ProfileSidebar({ activeTab, onTabChange }: ProfileSidebarProps) {
  return (
    <View style={styles.container}>
      {PROFILE_TABS.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <Pressable 
            key={tab}
            style={[styles.tabItem, isActive && styles.activeTabItem]}
            onPress={() => onTabChange(tab)}
          >
            <Text style={[styles.tabText, isActive && styles.activeTabText]}>
              {tab}
            </Text>
            {isActive && <ChevronRightIcon size={12} color={COLORS.color1E1E1E} />} {/* Scaled from 16 */}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    maxWidth: 200, // Scaled from 250
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 6, // Scaled from 8
    paddingVertical: 12, // Scaled from 16
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12, // Scaled from 16
    paddingHorizontal: 18, // Scaled from 24
  },
  activeTabItem: {
    borderWidth: 1,
    borderColor: COLORS.colorEEEEEE,
    borderRadius: 6, // Scaled from 8
    marginHorizontal: 9, // Scaled from 12
    paddingHorizontal: 9, // Scaled from 12
    backgroundColor: COLORS.colorFFFFFF,
    boxShadow: '0px 1px 6px rgba(0, 0, 0, 0.05)', // Scaled from 0px 2px 8px
  },
  
  // 👉 Mapped XM (14px) to XXS (10px) and replaced fontWeight
  tabText: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color545454,
  },
  
  // 👉 Replaced fontWeight
  activeTabText: {
    color: COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.ArchivoSemiBold,
  }
});