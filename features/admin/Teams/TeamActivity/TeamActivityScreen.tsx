import ProfileHeader from "@/components/admin/Teams/TeamActivityProfileHeader";
import ViewAnotherTeamModal from "@/components/admin/Teams/ViewAnotherTeamModal";
import appTheme, { COLORS, FONT_FAMILY, SIZES } from "@/constants/theme";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ActivityHistory from "./ActivityHistory";
import ScheduledActivities from "./ScheduledActivities";

export default function TeamActivityScreen() {

    const [innerTab, setInnerTab] = useState<'scheduledActivities' | 'activityHistory'>('scheduledActivities');
    const [teamModalVisible, setTeamModalVisible] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState({
        id: 1,
        name: 'Suryakant',
        role: 'Admin Support',
    });

    useEffect(() => {
        // Fetch team details based on selected team ID (if needed)
    }, [selectedTeam.id])

    return (
        <View style={styles.container}>
            <ProfileHeader
                name={selectedTeam.name}
                role={selectedTeam.role}
                onShowTeamModal={() => setTeamModalVisible(true)}
            />

            <View style={styles.innercontainer}>
                {/* Inner Tabs Header */}
                <View style={styles.tabHeader}>
                    <Pressable onPress={() => setInnerTab('scheduledActivities')} style={[styles.tabBtn, innerTab === 'scheduledActivities' && styles.activeTab]}>
                        <Text style={[styles.tabText, innerTab === 'scheduledActivities' && styles.activeTabText]}>
                            Scheduled Activities
                        </Text>
                    </Pressable>

                    <Pressable onPress={() => setInnerTab('activityHistory')} style={[styles.tabBtn, innerTab === 'activityHistory' && styles.activeTab]}>
                        <Text style={[styles.tabText, innerTab === 'activityHistory' && styles.activeTabText]}>
                            Activity History
                        </Text>
                    </Pressable>
                </View>

                <View style={styles.contentArea}>
                    {innerTab === 'scheduledActivities' ? <ScheduledActivities /> : <ActivityHistory />}
                </View>
                <ViewAnotherTeamModal visible={teamModalVisible} onClose={() => setTeamModalVisible(false)} />

            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 14,
        backgroundColor: appTheme.COLORS.colorF4F8FC,

    },
    innercontainer: {
        flex: 1,
        marginTop: 16,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 10,
        padding: 10,
        shadowColor: appTheme.COLORS.color000000,
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },

    tabHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, gap: 24 },
    tabBtn: { paddingHorizontal: 8, paddingVertical: 9, position: 'relative' },
    activeTab: { borderBottomWidth: 4, borderBottomColor: COLORS.color1E1E1E },
    tabText: { fontSize: SIZES.fontSizeM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color545454 },
    activeTabText: { color: COLORS.color1E1E1E, fontFamily: FONT_FAMILY.ArchivoBold },
    contentArea: { flex: 1 }
})
