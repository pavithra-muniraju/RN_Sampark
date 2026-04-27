import MedalIcon from '@/assets/images/svg/MedalIcon.svg';
import appTheme, { FONT_FAMILY } from '@/constants/theme';
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SIZES } from '../constants';
import CustomerOverviewCard from './CustomerOverviewCard';
import DashboardCard from './DashboardCard';
import MyAttendanceCard from './MyAttendanceCard';
import OrderOverviewCard from './OrderOverviewCard';
import TargetsAndAchievementsCard from './Targets&AchievementsCard';

import { useDashboardParams } from '@/hooks/useDashboardParams';
import { useGetDashboardInfoQuery } from '@/services/dashboardInfo.api';
import FilterButton from './FilterButton';

interface DashboardContentProps {
  /** When provided, fetches dashboard data for this specific user code instead of the logged-in user */
  targetUserCode?: string;
}

export default function DashboardContent({ targetUserCode }: Readonly<DashboardContentProps>) {
  const [dateRange, setDateRange] = useState("This Month");
  const { targetCode: selfTargetCode, startDate, endDate, isLoadingParams } = useDashboardParams(dateRange);

  // Use the provided targetUserCode if available, otherwise fall back to the self-resolved code
  const effectiveTargetCode = targetUserCode ?? selfTargetCode;

  const { data: dashboardData, isLoading: dashboardLoading } = useGetDashboardInfoQuery(
    { code: effectiveTargetCode, startDate, endDate },
    { skip: (targetUserCode ? false : isLoadingParams) || !effectiveTargetCode }
  );

  const orderSummary = dashboardData?.orderSummary ?? {};

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 82 }}>
      <View style={styles.paddedContent}>
        {/* Page Title */}
        <Text style={styles.pageTitle}>Dashboard</Text>

        {/* Leaderboard Ranking Card */}
        <Text style={styles.leaderboardTitle}>Leaderboard Ranking</Text>
        <DashboardCard style={styles.customCardStyles}>
          <View style={styles.leaderboardRow}>
            <View style={styles.leaderboardIconWrap}>
              <MedalIcon height={44} width={32} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.rankingTitle}>My Territory Ranking</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <Text style={styles.leaderboardRank}>12</Text>
                  <Text style={[styles.leaderboardRank, { fontSize: 12 }]}>th</Text>
                </View>
                <Text style={styles.leaderboardPoints}>4268 pts</Text>
              </View>
            </View>
            {/* <ViewDetailsButton onPress={() => console.log("View Details Pressed")} /> */}
          </View>
        </DashboardCard>

        {/* My Performance Section */}
        <View style={{ marginTop: SIZES.sectionSpacing }}>
          <View style={styles.performanceHeaderRow}>
            <Text style={styles.performanceHeaderTitle}>My Performance</Text>
            <FilterButton selectedValue={dateRange} onChange={setDateRange} />
          </View>
        </View>

        {/* Targets & Achievements Card */}
        <TargetsAndAchievementsCard targetUserCode={targetUserCode} />

        {/* Order Overview Card */}
        <OrderOverviewCard
          isLoading={dashboardLoading}
          totalOrders={orderSummary.totalOrders}
          totalOrderValue={orderSummary.totalOrderValue}
          statusBreakdown={orderSummary.statusBreakdown}
          targetUserCode={targetUserCode}
        />

        {/* Customer Overview Card */}
        <CustomerOverviewCard />

        {/* My Attendance Card */}
        <MyAttendanceCard dateRange={dateRange} targetUserCode={targetUserCode} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  paddedContent: {
    paddingHorizontal: SIZES.padding,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
    marginTop: 20,
    marginBottom: 0,
    fontFamily: FONT_FAMILY.archivoFont,
  },
  leaderboardTitle: {
    fontFamily: FONT_FAMILY.archivoFont,
    fontSize: 16,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: '700',
    marginTop: 30,
  },
  leaderboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leaderboardIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankingTitle: {
    fontSize: 12,
    lineHeight: 17,
    color: appTheme.COLORS.color545454,
    fontWeight: '500',
  },
  leaderboardRank: {
    fontSize: 18,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
  },
  leaderboardPoints: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    marginLeft: 10,
    fontWeight: '500',
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  performanceHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  performanceHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: FONT_FAMILY.archivoFont,
    color: appTheme.COLORS.color1E1E1E,
  },
  customCardStyles: {
    marginTop: 16,
    backgroundColor: appTheme.COLORS.colorFAFAFA,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorFFFFFF,
    shadowColor: appTheme.COLORS.color99ACC16B,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});
