import appTheme, { FONT_FAMILY } from '@/constants/theme';
import DashboardContent from '@/features/dashboard/components/DashboardContent';
import TopTabs from '@/features/dashboard/components/TopTabs';
import MemberProfileTab from '@/features/myTeam/components/MemberProfileTab';
import MyActivityScreen from '@/features/userProfile/MyActivityScreen';
import MyAttendanceScreen from '@/features/userProfile/MyAttendanceScreen';
import { dialCall, ScheduledVisitsScreen } from '@/features/schedule/ScheduledVisitsScreen';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const TABS = ['Performance', 'Schedule', 'Activity', 'Attendance', 'Profile'];

export interface TeamMemberData {
  teamCode: string;
  teamName: string;
  teamRole: string;
  mobileNumber?: string;
}

export default function TeamMemberDetailScreen() {
  const { data: rawData } = useLocalSearchParams<{ from: string; data: string }>();
  const memberData: TeamMemberData = rawData ? JSON.parse(rawData) : {};
  const [activeTab, setActiveTab] = useState('Performance');

  const initials =
    memberData?.teamName
      ?.split(' ')
      .map((n: string) => n[0])
      .join('') || 'NA';

  // ─── Tab content renderer ───
  const renderTabContent = () => {
    switch (activeTab) {
      case 'Performance':
        return <DashboardContent targetUserCode={memberData?.teamCode} />;
      case 'Schedule':
        return <ScheduledVisitsScreen targetUserCode={memberData?.teamCode} />;
      case 'Activity':
        return <MyActivityScreen targetUserCode={memberData?.teamCode} />;
      case 'Attendance':
        return <MyAttendanceScreen targetUserCode={memberData?.teamCode} />;
      case 'Profile':
        return (
          <MemberProfileTab
            targetUserCode={memberData?.teamCode}
            teamName={memberData?.teamName}
            teamRole={memberData?.teamRole}
            mobileNumber={memberData?.mobileNumber}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar translucent barStyle="dark-content" />

      {/* ─── Top Header (Back + Phone) ─── */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.callBtn}
          onPress={() => dialCall(memberData?.mobileNumber)}
        >
          <Feather name="phone" size={18} color="#000" />
        </TouchableOpacity>
      </View>

      {/* ─── User Info Section ─── */}
      <View style={styles.userInfoRow}>
        <View style={styles.initialsCircle}>
          <Text style={styles.initialsText}>{initials}</Text>
        </View>

        <View style={styles.userDetails}>
          <Text style={styles.userName}>{memberData?.teamName}</Text>
          <Text style={styles.userRole}>{memberData?.teamRole}</Text>
        </View>
      </View>

      {/* ─── Top Tabs ─── */}
      <TopTabs tabs={TABS} activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* ─── Tab Content ─── */}
      <View style={styles.tabContent}>{renderTabContent()}</View>
    </SafeAreaView>
  );
}

// ─── Placeholder for tabs that are not yet implemented ───
const PlaceholderTab = ({ label }: { label: string }) => (
  <View style={styles.placeholderContainer}>
    <Text style={styles.placeholderText}>{label} – Coming Soon</Text>
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },

  // ─ Header bar ─
  headerBar: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5FB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─ User info ─
  userInfoRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  initialsCircle: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    height: 64,
    width: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    fontSize: 26,
    fontFamily: FONT_FAMILY.ArchivoBold,
    color: appTheme.COLORS.color1E1E1E,
  },
  userDetails: {
    gap: 8,
  },
  userName: {
    fontSize: 20,
    fontFamily: FONT_FAMILY.ArchivoBold,
    color: appTheme.COLORS.color1E1E1E,
  },
  userRole: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: appTheme.COLORS.color545454,
    backgroundColor: appTheme.COLORS.colorFFEFE0,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },

  // ─ Tab content ─
  tabContent: {
    flex: 1,
  },

  // ─ Placeholder ─
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 16,
    fontFamily: FONT_FAMILY.archivoFont,
    color: appTheme.COLORS.color545454,
  },
});
