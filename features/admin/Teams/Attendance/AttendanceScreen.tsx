import ProfileHeader from "@/components/admin/Teams/TeamActivityProfileHeader";
import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import ViewAnotherTeamModal from '@components/admin/Teams/ViewAnotherTeamModal';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import CheckInCheckOutTab from './CheckInCheckOutTab';
import LeaveInformationTab from './LeaveInformationTab';



export default function AttendanceScreen() {
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState<'checkin' | 'leave'>('checkin');
  const [teamModalVisible, setTeamModalVisible] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState({
    id: 1,
    name: 'Suryakant',
    role: 'Admin Support',
  });
  // Sync tab state with URL for topbar breadcrumbs
  useEffect(() => {
    if (params.tab === 'Leave Information') setActiveTab('leave');
    else setActiveTab('checkin');
  }, [params.tab]);

  const switchTab = (tab: 'checkin' | 'leave', label: string) => {
    setActiveTab(tab);
    router.setParams({ tab: label }); // Updates TopBar breadcrumb dynamically!
  };

  return (
    <View style={styles.container}>
      {/* Profile Header Card */}
      {/* <View style={styles.headerCard}>
        <View style={styles.profileSection}>
          <View style={styles.avatarPill}>
            <User width={24} height={24} fill={COLORS.color1E1E1E} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.nameText}>Suryakant</Text>
            <Text style={styles.roleText}>Role: Admin Support</Text>
          </View>
        </View>
        <CustomButton 
          title="View Another Team" 
          variant="outline" 
          onPress={() => setTeamModalVisible(true)} 
        />
      </View> */}
      <ProfileHeader
        name={selectedTeam.name}
        role={selectedTeam.role}
        onShowTeamModal={() => setTeamModalVisible(true)}
      />


      <View style={styles.mainContent}>
        {/* Tabs Row */}
        <View style={styles.tabRow}>
          <Pressable
            style={[styles.tab, activeTab === 'checkin' && styles.activeTab]}
            onPress={() => switchTab('checkin', 'Check In-Check Out')}
          >
            <Text style={[styles.tabText, activeTab === 'checkin' && styles.activeTabText]}>Check In-Check Out</Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === 'leave' && styles.activeTab]}
            onPress={() => switchTab('leave', 'Leave Information')}
          >
            <Text style={[styles.tabText, activeTab === 'leave' && styles.activeTabText]}>Leave Information</Text>
          </Pressable>
        </View>

        {/* Tab Content */}
        <View style={styles.contentArea}>
          {activeTab === 'checkin' ? <CheckInCheckOutTab /> : <LeaveInformationTab />}
        </View>

        <ViewAnotherTeamModal visible={teamModalVisible} onClose={() => setTeamModalVisible(false)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.colorF4F8FC, padding: 12, paddingBottom: 0, gap: 12 },

  headerCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.colorFFFFFF, borderRadius: 8, padding: 12 },
  profileSection: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  avatarPill: { width: 62, height: 62, borderRadius: 32, backgroundColor: COLORS.colorF4F8FC, justifyContent: 'center', alignItems: 'center' },
  headerText: { gap: 9 },
  nameText: { fontSize: SIZES.fontSizeL, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  roleText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color8C8C8C, },

  mainContent: { flex: 1, backgroundColor: COLORS.colorFFFFFF, padding: 12, gap: 8, borderRadius: 8, },

  tabRow: { flexDirection: 'row', },
  tab: { paddingVertical: 9, paddingHorizontal: 18, borderBottomWidth: 4, borderBottomColor: 'transparent' },
  activeTab: { borderBottomColor: COLORS.color1E1E1E },
  tabText: { fontSize: SIZES.fontSizeM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  activeTabText: { fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },

  contentArea: { flex: 1 }
});