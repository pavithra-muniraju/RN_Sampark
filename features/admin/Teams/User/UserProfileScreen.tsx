import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import ProfileHeader from '@components/admin/Teams/ProfileHeader';
import ProfileSidebar, { PROFILE_TABS } from '@components/admin/Teams/ProfileSidebar';
import { router, useLocalSearchParams } from 'expo-router'; // <-- Add this import
import { StyleSheet, Text, View } from 'react-native';

import ActivityHistoryTab from './tabs/ActivityHistoryTab';
import AssignedCustomersTab from './tabs/AssignedCustomersTab';
import AttendanceTab from './tabs/AttendanceTab';
import BeatPlanTab from './tabs/BeatPlanTab';
import KpiTab from './tabs/KpiTab';
import LeaderboardTab from './tabs/LeaderboardTab';
import TeamHierarchyTab from './tabs/TeamHierarchyTab';
import UserInfoTab from './tabs/UserInfoTab';

interface UserProfileScreenProps {
  userId: string;
}

export default function UserProfileScreen({ userId }: Readonly<Readonly<UserProfileScreenProps>>) {
  // 1. Read the tab from the URL parameters (e.g., ?tab=Activity History)
  const params = useLocalSearchParams();
  const activeTab = (params.tab as string) || PROFILE_TABS[0]; // Default to first tab if none in URL

  // 2. Instead of setting local state, we update the URL parameter
  const handleTabChange = (newTab: string) => {
    router.setParams({ tab: newTab });
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'Profile':
        return <UserInfoTab />;
      case 'Assigned Customers': 
        return <AssignedCustomersTab />;
      case 'Activity History':
        return <ActivityHistoryTab />;
      case 'Beat Plan Adherence':
        return <BeatPlanTab />;
      case 'Team':
        return <TeamHierarchyTab />;
      case 'KPI':
        return <KpiTab />;
      case 'Rewards And Recognition':
        return <LeaderboardTab />;
      case 'Attendance':
        return <AttendanceTab />;
      default:
        // Fallback for Assigned Customers or any other undefined tabs
        return (
          <View style={styles.placeholderContainer}>
            <Text style={styles.placeholderText}>{activeTab} is under construction</Text>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      <ProfileHeader 
        userId={userId}
        name="Ashu Kumar"
        role="PDSE"
        designationTag="PDSE"
        rank="598th Rank"
        points="0.00 pts"
      />

      <View style={styles.contentLayout}>
        <ProfileSidebar activeTab={activeTab} onTabChange={handleTabChange} />
        
        <View style={styles.mainContent}>
          {renderActiveTabContent()}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12, 
    paddingBottom:0,
    gap:12,
    backgroundColor: COLORS.colorF4F8FC,
  },
  contentLayout: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  mainContent: {
    flex: 1,
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 8, 
    padding: 12,
    gap:10,
  },
 
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  placeholderText: {
    fontSize: SIZES.fontSizeS, 
    color: COLORS.color8C8C8C,
    fontFamily: FONT_FAMILY.archivoRegular,
  }
});