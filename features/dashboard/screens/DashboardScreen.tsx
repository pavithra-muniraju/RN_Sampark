import HomeHeader from '@/components/mobile/HomeHeader';
import appTheme from '@/constants/theme';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES } from '../constants';

import { dialCall } from '@/features/schedule/ScheduledVisitsScreen';
import DashboardContent from '../components/DashboardContent';

export default function DashboardScreen() {
  const { from, data: TeamUserData } = useLocalSearchParams<{
    from: string;
    data: string;
  }>();
  const teamUserDataParsed: { teamName: string; teamRole: string; mobileNumber: string; teamCode: string } = TeamUserData ? JSON.parse(TeamUserData) : null;

  const isFromTeam = from === "team";

  const renderTeamUserHeader = () => {
    const initials = teamUserDataParsed?.teamName?.split(" ").map((n: string) => n[0]).join("") || "NA";
    return (
      <View style={styles.teamHeaderContainer}>
        <View style={styles.initialsContainer}>
          <Text style={styles.headerInitial}>{initials}</Text>
        </View>

        <View style={styles.detailsContainer}>
          <Text style={styles.teamUserName}>{teamUserDataParsed?.teamName}</Text>
          <Text style={styles.teamUserRole}>{teamUserDataParsed?.teamRole}</Text>
        </View>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar translucent barStyle="dark-content" />
      {isFromTeam ?
        (
          <>
            <View style={styles.headerContainer}>
              {/* Back Button */}
              <TouchableOpacity onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color="#000" />
              </TouchableOpacity>

              {/* Right Icon */}
              <TouchableOpacity style={styles.callBtn} onPress={() => dialCall(teamUserDataParsed?.mobileNumber)}>
                <Feather name="phone" size={18} color="#000" />
              </TouchableOpacity>
            </View>

            {renderTeamUserHeader()}
          </>

        )
        :
        <HomeHeader
          onSearchPress={() => {
            router.push("/pdse/(stack)/customer-search/customer-search-screen");
          }}
          onProfilePress={() => router.push("/pdse/(stack)/user-profile/user-profile-screen")}
        />
      }

      {/* Reuse DashboardContent – pass targetUserCode when viewing a team member's dashboard */}
      <DashboardContent
        targetUserCode={isFromTeam ? teamUserDataParsed?.teamCode : undefined}
      />

      {/* Removed bottom sheet usage */}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
    paddingHorizontal: 0,
    marginTop: 0,
  },
  profileImg: {
    width: SIZES.profile,
    height: SIZES.profile,
    borderRadius: SIZES.profile / 2,
    backgroundColor: COLORS.lightGray,
  },
  greeting: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  iconBtn: {
    marginHorizontal: 6,
  },
  iconBadgeWrap: {
    marginHorizontal: 6,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },

  headerContainer: {
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F5FB",
    alignItems: "center",
    justifyContent: "center",
  },
  teamHeaderContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 20
  },
  initialsContainer: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    height: 64,
    width: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center"
  },
  headerInitial: {
    fontSize: 26,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    color: appTheme.COLORS.color1E1E1E

  },
  detailsContainer: {
    gap: 8
  },
  teamUserName: {
    fontSize: 20,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    color: appTheme.COLORS.color1E1E1E
  },
  teamUserRole: {
    fontSize: 12,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    color: appTheme.COLORS.color545454,
    backgroundColor: appTheme.COLORS.colorFFEFE0,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8
  },


});