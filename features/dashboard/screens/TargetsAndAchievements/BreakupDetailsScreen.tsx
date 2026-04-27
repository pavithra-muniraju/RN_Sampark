
import appTheme, { FONT_FAMILY } from '@/constants/theme';
import { getCustomerByCode, getCustomerNameByCode } from '@/db/customersRepo';
import FilterButton from '@/features/dashboard/components/FilterButton';
import { useAppSelector } from '@/hooks';
import { useGetPdsmTeamListQuery } from '@/services/fetchPdsmTeam';
import { useGetKpiBreakupDetailsMutation } from '@/services/kpi.api';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CircularProgress from '../../components/CircularProgress';
import { CustomerBreakdownCard } from '../../components/CustomerBreakdownCard';
import DashboardHeader from '../../components/DashboardHeader';

const COLORS = {
  background: '#F4F8FC',
  text: '#111',
  gray: '#888',
  lightGray: '#F2F2F2',
  border: '#E5E5E5',
};

const getDateRange = (filter: string): { startDate: string; endDate: string } => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  if (filter === 'Last Month') {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    return {
      startDate: formatDate(firstDay),
      endDate: formatDate(lastDay),
    };
  }

  // Default: This Month
  const firstDay = new Date(year, month, 1);
  return {
    startDate: formatDate(firstDay),
    endDate: formatDate(now),
  };
};

const formatValue = (val: number) => {
  if (val >= 1000) {
    return (val / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return val.toFixed(2);
};

export default function BreakupDetailsScreen() {
  const params = useLocalSearchParams<{
    title?: string;
    achieved?: string;
    target?: string;
    percent?: string;
    color?: string;
    breakupData?: string;
    initialDateRange?: string;
    initialTeamFilter?: string;
  }>();
  const [dateRange, setDateRange] = useState(params.initialDateRange || 'This Month');
  const [teamFilter, setTeamFilter] = useState(params.initialTeamFilter || 'Entire Team');
  const [breakdownList, setBreakdownList] = useState<any[]>([]);
  const [summaryData, setSummaryData] = useState<any>(null);

  // Get user from Redux (used only when NOT viewing a specific team member)
  const user = useAppSelector(state => state.auth.user)
  const reduxUserCode = user?.user_code ?? '';
  const reduxUserRole = user?.role;

  // When targetUserCode is passed we are viewing a specific member's data
  const isViewingMember = Boolean(params.targetUserCode);
  const userCode = isViewingMember ? params.targetUserCode! : reduxUserCode;
  const userRole = isViewingMember ? 'PDSE' : reduxUserRole;

  const [getBreakupDetails, { isLoading }] = useGetKpiBreakupDetailsMutation();

  // Fetch team list only when NOT viewing a specific member and user is not PDSE
  const { data: teamData } = useGetPdsmTeamListQuery(
    {
      userCode: reduxUserCode,
      role: 'PDSM',
      fetchType: 'child'
    },
    { skip: reduxUserRole === 'PDSE' || !reduxUserCode || isViewingMember }
  );

  const teamOptions = useMemo(() => {
    const options = ['Entire Team'];
    if (teamData?.teamUsers) {
      teamData.teamUsers.forEach((member: any) => {
        options.push(member.teamName || member.teamCode);
      });
    }
    return options;
  }, [teamData]);

  const getTargetCode = () => {
    // Viewing a specific team member → use their code directly
    if (isViewingMember) return userCode;

    if (userRole !== 'PDSE') {
      if (teamFilter === 'Entire Team') {
        if (teamData?.teamUsers && teamData.teamUsers.length > 0) {
          return teamData.teamUsers.map((m: any) => m.teamCode).join(',');
        }
        return userCode;
      }
      const member = teamData?.teamUsers?.find((m: any) => m.teamName === teamFilter || m.teamCode === teamFilter);
      return member?.teamCode || userCode;
    }
    return userCode;
  };

  const fetchData = async () => {
    const targetCode = getTargetCode();
    if (!targetCode) return;

    const { startDate, endDate } = getDateRange(dateRange);

    try {
      const res = await getBreakupDetails({
        code: targetCode,
        type: 'PDSE',
        startDate,
        endDate,
      }).unwrap();

      const data = res.data?.pdseAggregatedData || res.decrypted?.pdseAggregatedData || [];
      processBreakupData(data);
    } catch (error) {
      console.error('Failed to fetch breakup details:', error);
    }
  };

  const processBreakupData = (data: any[]) => {
    let list: any[] = [];
    let totalActual = 0;
    let totalTarget = 0;

    if (Array.isArray(data)) {
      data.forEach((pdse: any) => {
        const specificKpi = pdse.schemeSummary?.find((s: any) =>
          s.kpiName === params.title ||
          params.title?.toString()?.toLowerCase()?.includes(s.kpiName?.toLowerCase()) ||
          s.kpiName?.toLowerCase()?.includes(params.title?.toString()?.toLowerCase())
        );

        if (specificKpi) {
          totalActual += Number.parseFloat(specificKpi.totalValue || '0');
          totalTarget += Number.parseFloat(specificKpi.retailTarget || '0');
          if (specificKpi.kpiBreakdown) {
            list = [...list, ...specificKpi.kpiBreakdown];
          }
        }
      });
    }

    setBreakdownList(list);
    setSummaryData({
      achieved: '₹' + formatValue(totalActual),
      target: '₹' + formatValue(totalTarget),
      percent: totalTarget > 0 ? Math.min(Math.round((totalActual / totalTarget) * 100), 100) : 0
    });
  };

  // Initial load from params and then refetch on filter change
  useEffect(() => {
    if (params.breakupData && breakdownList.length === 0 && !summaryData) {
      processBreakupData(JSON.parse(params.breakupData));
    }
  }, [params.breakupData]);

  useEffect(() => {
    fetchData();
  }, [dateRange, teamFilter, teamData]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>

        <DashboardHeader title={'View Breakup'} onBack={() => router.back()} />

        <View style={{ paddingHorizontal: 16, backgroundColor: COLORS.background, flex: 1, paddingBottom: 30 }}>

          {/* Title + Filters */}
          <View style={styles.topRow}>
            <Text style={[styles.mainTitle, { flex: 1 }]}>{params.title}</Text>
          </View>

          <View style={styles.filterRow}>
            <FilterButton
              selectedValue={dateRange}
              onChange={setDateRange}
              options={['This Month', 'Last Month']}
            />
            {/* Hide team filter when viewing a specific member's data */}
            {!isViewingMember && userRole !== 'PDSE' && (
              <FilterButton
                selectedValue={teamFilter}
                onChange={setTeamFilter}
                options={teamOptions}
                title="Filter Team"
              />
            )}
          </View>

          {isLoading ? (
            <View style={{ paddingVertical: 50, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E} />
              <Text style={{ marginTop: 12, color: COLORS.gray, fontFamily: FONT_FAMILY.archivoFont }}>Loading breakup details...</Text>
            </View>
          ) : (
            <>
              {/* Summary Card */}
              <View style={styles.summaryCard}>
                <CircularProgress
                  percent={summaryData?.percent || Number(params.percent)}
                  color={String(params.color)}
                />

                <View style={{ flex: 1 }}>
                  <View style={styles.valueRow}>
                    <Text style={styles.achievedText}>{summaryData?.achieved ?? params.achieved}</Text>
                    <Text style={styles.targetText}> / {params.target}</Text>
                  </View>

                  <Text style={styles.subTitle}>{params.title}</Text>
                </View>

                <View style={[styles.customerBadge, { alignSelf: 'flex-start' }]}>
                  <Text style={styles.customerBadgeText}>Sold to {breakdownList.length} Customers</Text>
                </View>
              </View>

              {/* Customers Breakdown */}
              <Text style={styles.sectionTitle}>Customers Breakdown</Text>

              {breakdownList.length > 0 ? breakdownList.map((item: any, index: number) => (
                <CustomerBreakdownCard
                  key={`breakdown-${index + 1}`}
                  name={getCustomerNameByCode(item.customerCode) ?? item.customerCode}
                  totalSkus={item.totalSkus - item.kpiAssociatedSkus}
                  date={item.orderDate ? new Date(item.orderDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'N/A'}
                  amount={`${item.unit || item.uom || ''} ${Number(item.quantity).toFixed(2)}`}
                  title={params.title}
                  orderId={item.orderId}
                  imageUri={(() => {
                    const customer = getCustomerByCode(item.customerCode);
                    const raw = customer?.retailerImagePath;
                    if (!raw || raw === 'null' || raw.trim() === '') return null;
                    if (raw.startsWith('http') || raw.startsWith('file://')) return raw;
                    return `https://uat-apim.heromotocorp.com/sampark/${raw}`;
                  })()}
                />
              )) : (
                <View style={{ alignItems: 'center', marginTop: 20 }}>
                  <Text style={{ color: COLORS.gray, fontFamily: FONT_FAMILY.archivoFont }}>No breakdown data available</Text>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  mainTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont
  },
  summaryCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  achievedText: {
    fontSize: 20,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 10,
  },
  targetText: {
    fontSize: 16,
    color: appTheme.COLORS.color545454,
    fontFamily: FONT_FAMILY.archivoFont
  },
  subTitle: {
    marginTop: 4,
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont
  },
  customerBadge: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },
  customerBadgeText: {
    fontFamily: FONT_FAMILY.archivoFont,
    color: appTheme.COLORS.color1E1E1E,
    fontSize: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 12,
    fontFamily: FONT_FAMILY.archivoFont,
    color: appTheme.COLORS.color1E1E1E,
  },
});
