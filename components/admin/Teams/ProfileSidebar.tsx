import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const ChevronRightIcon = ChevronRight as any;

export const PROFILE_TABS = [
  'Profile',
  'Assigned Customers',
  'Activity History',
  'Beat Plan Adherence',
  'Team',
  'KPI',
  'Rewards And Recognition',
  'Attendance'
];

interface ProfileSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function ProfileSidebar({ activeTab, onTabChange }: Readonly<ProfileSidebarProps>) {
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
    maxWidth: 285,
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 8, 
    paddingVertical: 20, 
    paddingHorizontal:12,
    gap:8,
  },

  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10, 
    paddingHorizontal: 20, 
  },

  activeTabItem: {
    borderWidth: 1,
    borderColor: COLORS.colorEEEEEE,
    borderRadius: 10, 
    backgroundColor: COLORS.colorFFFFFF,
  },
  
  tabText: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.ArchivoSemiBold,
    color: COLORS.color1E1E1E,
  },
  
  activeTabText: {
    
  }
});