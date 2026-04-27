
import appTheme, { FONT_FAMILY } from '@/constants/theme';
import FilterButton from '@/features/dashboard/components/FilterButton';
import { getPdseCode, getRole } from '@/services/authStorage';
import { useGetPdsmTeamListQuery } from '@/services/fetchPdsmTeam';
import { useGetKpiBreakupDetailsMutation, useGetKpiDetailsMutation } from '@/services/kpi.api';
import { useGetRetailersSchemeMutation } from '@/services/retailerSchemeApi';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BeatplanOverviewCard from '../../components/BeatplanOverviewCard';
import BreakdownCard from '../../components/BreakdownCard';
import DashboardHeader from '../../components/DashboardHeader';
import WeekSelector from '../../components/WeekSelector';

const COLORS = {
    background: appTheme.COLORS.colorF4F8FC,
    card: appTheme.COLORS.colorFFFFFF,
    text: appTheme.COLORS.color1E1E1E,
    gray: appTheme.COLORS.colorE1EBF5,
    border: appTheme.COLORS.colorEEEEEE,
    green: appTheme.COLORS.color09AE35,
    yellow: '#FFE229',
    red: appTheme.COLORS.colorAC2929,
};

const CARD_COLORS = [
    '#FFE229',
    appTheme.COLORS.colorAC2929,
    appTheme.COLORS.color09AE35,
    '#4A90E2',
    '#F5A623',
    '#7ED321',
];

const SCHEMES_BREAKDOWN = [
    {
        achieved: '₹2.1L',
        target: '₹5.6L',
        title: 'Basket 1 Scheme',
        percent: 38,
        color: COLORS.yellow,
    },
    {
        achieved: '₹50k',
        target: '₹4.5L',
        title: 'Clutch Assembly Kit',
        percent: 12,
        color: COLORS.red,
    },
    {
        achieved: '₹2.1L',
        target: '₹5.6L',
        title: 'EBD 1',
        percent: 38,
        color: COLORS.yellow,
    },
    {
        achieved: '₹2.3L',
        target: '₹3L',
        title: 'EBD 2',
        percent: 76,
        color: COLORS.green,
    },
];

const TABS = ['KPI', 'Schemes'];
const WEEKS = ['MTD', 'Week 1', 'Week 2', 'Week 3', 'Week 4'];

// Derive month/year from a "This Month" / "Last Month" filter string
const getMonthYear = (filter: string): { month: string; year: string } => {
    const now = new Date();
    if (filter === 'Last Month') {
        const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return {
            month: d.toLocaleString('en-US', { month: 'long' }).toLowerCase(),
            year: d.getFullYear().toString(),
        };
    }
    return {
        month: now.toLocaleString('en-US', { month: 'long' }).toLowerCase(),
        year: now.getFullYear().toString(),
    };
};

const getDateRange = (filter: string): { startDate: string; endDate: string } => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const formatDate = (date: Date) => date.toISOString().split('T')[0];

    if (filter === 'Last Month') {
        const firstDay = new Date(year, month - 1, 1);
        return {
            startDate: formatDate(firstDay),
            endDate: formatDate(now),
        };
    }

    // Default: This Month
    const firstDay = new Date(year, month, 1);
    return {
        startDate: formatDate(firstDay),
        endDate: formatDate(now),
    };
};

const TargetsAndAchievementsScreen = () => {
    const [activeTab, setActiveTab] = useState('KPI');
    const [activeWeek, setActiveWeek] = useState('MTD');
    const [dateRange, setDateRange] = React.useState('This Month');
    const [userRole, setUserRole] = useState<string | null>(null);
    const [userCode, setUserCode] = useState<string>('');
    const [selectedTeamMember, setSelectedTeamMember] = useState('Entire Team');
    const { tabType, targetUserCode } = useLocalSearchParams<{ tabType: string; targetUserCode?: string }>();

    // When viewing a specific team member's data, we treat them as PDSE
    // (hide team filter, use their code directly)
    const isViewingMember = Boolean(targetUserCode);

    // Fetch team list only if PDSM and NOT viewing a specific member
    const { data: teamData } = useGetPdsmTeamListQuery(
        {
            userCode,
            role: userRole,
            fetchType: 'child'
        },
        { skip: userRole === 'PDSE' || !userCode || isViewingMember }
    );

    const teamOptions = React.useMemo(() => {
        console.log('Team Data:', JSON.stringify(teamData, null, 2));

        const options: string[] = ['Entire Team'];

        const traverseTeam = (members: any[]) => {
            members.forEach((member) => {
                console.log('Member:', JSON.stringify(member, null, 2));

                // push current member
                options.push(member.teamName || member.teamCode);

                // agar child hai to recursively call
                if (member.teamUsers && member.teamUsers.length > 0) {
                    traverseTeam(member.teamUsers);
                }
            });
        };

        if (teamData?.teamUsers) {
            traverseTeam(teamData.teamUsers);
        }

        return options;
    }, [teamData]);

    const getTargetCode = () => {
        // When viewing a specific team member, always use their code directly
        if (isViewingMember) return targetUserCode!;

        if (userRole === 'PDSM') {
            if (selectedTeamMember === 'Entire Team') {
                if (teamData?.teamUsers && teamData.teamUsers.length > 0) {
                    return teamData.teamUsers.map((m: any) => m.teamCode).join(',');
                }
                return userCode;
            }
            const member = teamData?.teamUsers?.find((m: any) => m.teamName === selectedTeamMember || m.teamCode === selectedTeamMember);
            return member?.teamCode || userCode;
        }
        return userCode;
    };

    // KPI State
    const [getKpiDetails, { isLoading: kpiLoading }] = useGetKpiDetailsMutation();
    const [getKpiBreakupDetails, { isLoading: breakupLoading }] = useGetKpiBreakupDetailsMutation();
    const [kpiData, setKpiData] = useState<any[]>([]);
    const [kpiError, setKpiError] = useState<string | null>(null);

    // Schemes State
    const [getRetailersScheme, { isLoading: schemesLoading }] = useGetRetailersSchemeMutation();
    const [schemesData, setSchemesData] = useState<any[]>([]);
    const [schemesError, setSchemesError] = useState<string | null>(null);

    const handleBreakupClick = async (cardProps: any) => {
        const { title } = cardProps;
        const isBeatplan = title.includes('Beatplan');

        if (isBeatplan) {
            router.push({
                pathname: '/pdse/(stack)/dashboard/screens/targets-and-achievements/view-adherence-screen',
                params: {
                    ...cardProps,
                    initialDateRange: dateRange,
                    initialTeamFilter: selectedTeamMember,
                    ...(isViewingMember ? { targetUserCode } : {}),
                }
            });
            return;
        }

        try {
            const targetCode = getTargetCode();
            const { startDate, endDate } = getDateRange(dateRange);

            const res = await getKpiBreakupDetails({
                code: targetCode,
                type: 'PDSE',
                startDate,
                endDate,
            }).unwrap();

            console.log('Breakup Details:', JSON.stringify(res, null, 2));

            router.push({
                pathname: '/pdse/(stack)/dashboard/screens/targets-and-achievements/breakup-details-screen',
                params: {
                    ...cardProps,
                    breakupData: JSON.stringify(res.pdseAggregatedData || res.decrypted?.pdseAggregatedData || []),
                    initialDateRange: dateRange,
                    initialTeamFilter: selectedTeamMember,
                    ...(isViewingMember ? { targetUserCode } : {}),
                }
            });
        } catch (error) {
            console.error('Breakup Error:', error);
        }
    };

    useEffect(() => {
        const init = async () => {
            if (isViewingMember) {
                // Bypass authStorage – use the specific member's code
                setUserCode(targetUserCode!);
                setUserRole('PDSE'); // treats as PDSE so team filter is hidden
            } else {
                const role = await getRole();
                const code = await getPdseCode();
                setUserRole(role);
                setUserCode(code ?? '');
            }
        };
        init();

        if (tabType) {
            setActiveTab(tabType);
        }
    }, [tabType, targetUserCode]);

    // Fetch KPI whenever tab is KPI or dateRange changes
    useEffect(() => {
        if (activeTab === 'KPI') {
            const fetchKpi = async () => {
                setKpiError(null);
                try {
                    const targetCode = getTargetCode();
                    if (!targetCode) return;

                    const { month, year } = getMonthYear(dateRange);

                    const res = await getKpiDetails({
                        userCode: targetCode,
                        month,
                        year,
                    }).unwrap();

                    console.log('KPI Response:', JSON.stringify(res, null, 2));

                    if (res?.success && Array.isArray(res?.kpiData)) {
                        setKpiData(res.kpiData);
                    } else {
                        setKpiData(Array.isArray(res) ? res : (res?.kpiData ?? []));
                    }
                } catch (err) {
                    console.error('KPI Error:', err);
                    setKpiError('Failed to load KPI data');
                }
            };

            fetchKpi();
        } else if (activeTab === 'Schemes') {
            const fetchSchemes = async () => {
                setSchemesError(null);
                try {
                    const targetCode = getTargetCode();
                    if (!targetCode) return;

                    const { startDate, endDate } = getDateRange(dateRange);

                    const res = await getRetailersScheme({
                        code: targetCode,
                        type: 'PDSE', // Using PDSE as known working type from curl
                        startDate,
                        endDate,
                    }).unwrap();

                    console.log('Schemes Response:', JSON.stringify(res, null, 2));

                    const _res = res as any;
                    if (_res?.allPdseSchemeSummary && Array.isArray(_res.allPdseSchemeSummary)) {
                        setSchemesData(_res.allPdseSchemeSummary);
                    } else if (Array.isArray(res)) {
                        setSchemesData(res);
                    } else if (_res?.groupedRawData && Array.isArray(_res.groupedRawData)) {
                        setSchemesData(_res.groupedRawData);
                    } else if (_res?.data && Array.isArray(_res.data)) {
                        setSchemesData(_res.data);
                    } else {
                        setSchemesData([]);
                    }
                } catch (err) {
                    console.error('Schemes Error:', err);
                    setSchemesError('Failed to load schemes data');
                }
            };

            fetchSchemes();
        }
    }, [activeTab, dateRange, userRole, userCode, selectedTeamMember, teamData]);

    // Format to remove unnecessary .0 or .00 if they are whole numbers
    const formatValue = (val: number) => {
        if (val >= 1000) {
            return (val / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
        }
        return String(val).replace(/\.0+$/, '') || '0';
    };

    // Map API kpiData item → BreakdownCard props
    const mapKpiToCard = (item: any, idx: number) => {
        const achievement = Number.parseFloat(item.achievement || '0');
        const target = Number.parseFloat(item.target || '0');
        const percent = Number.parseFloat(item.percentage || '0');
        const color = CARD_COLORS[idx % CARD_COLORS.length];

        const cardProps = {
            title: item.kpiName || `KPI ${idx + 1}`,
            achieved: item.kpiName === 'Beatplan Adherence' ? `${Math.round(percent)}%` : formatValue(achievement),
            target: item.kpiName === 'Beatplan Adherence' ? '' : formatValue(target),
            percent: Math.min(Math.round(percent), 100),
            color: item.overAllBgColor || color,
            showBreakup: true,
        };

        return {
            ...cardProps,
            onPress: () => handleBreakupClick(cardProps),
        };
    };

    // Map API scheme item → BreakdownCard props
    const mapSchemeToCard = (item: any, idx: number) => {
        const actual = Number.parseFloat(item.retailActual || '0');
        const target = Number.parseFloat(item.retailTarget || '0');
        const actualTarget = target > 0 ? (actual / target) * 100 : 0
        // Calculate percentage if not provided by API
        const percent = item.retailActualPercentage === undefined
            ? actualTarget
            : Number.parseFloat(item.retailActualPercentage || '0');

        const color = CARD_COLORS[idx % CARD_COLORS.length];

        return {
            title: item.schemeName || `Scheme ${idx + 1}`,
            achieved: '₹' + formatValue(actual),
            target: '₹' + formatValue(target),
            percent: Math.min(Math.round(percent), 100),
            color: color,
            showBreakup: false,
        };
    };

    const renderGridContent = (loading: boolean, error: string | null, data: any[], emptyText: string, mapFn: (item: any, idx: number) => any) => {
        if (loading) {
            return (
                <View style={styles.loaderWrap}>
                    <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E} />
                </View>
            );
        }
        if (error) {
            return (
                <View style={styles.loaderWrap}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            );
        }
        if (data.length === 0) {
            return (
                <View style={styles.loaderWrap}>
                    <Text style={styles.emptyText}>{emptyText}</Text>
                </View>
            );
        }
        return (
            <View style={styles.breakdownGrid}>
                {data.map((item, idx) => (
                    <BreakdownCard key={idx + 1} {...mapFn(item, idx)} />
                ))}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <DashboardHeader title={'Targets & Achievements'} onBack={() => router.back()} />
            <ScrollView style={styles.bg} contentContainerStyle={{}} showsVerticalScrollIndicator={false}>
                {/* Tabs */}
                {/* <TopTabs tabs={TABS} activeTab={activeTab} setActiveTab={setActiveTab} /> */}
                <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
                    {/* ── KPI Tab ── */}
                    {activeTab === 'KPI' && (
                        <>
                            <View style={[styles.sectionHeaderCol, userRole === 'PDSE' && { flexDirection: 'row', justifyContent: 'space-between' }]}>
                                <Text style={styles.kpiHeaderTitle}>KPI Breakdown</Text>
                                <View style={styles.filtersRow}>
                                    <FilterButton selectedValue={dateRange} onChange={setDateRange} />
                                    {/* Hide team filter when viewing a specific member's dashboard */}
                                    {!isViewingMember && userRole !== 'PDSE' && (
                                        <View style={{ marginLeft: 12 }}>
                                            <FilterButton
                                                selectedValue={selectedTeamMember}
                                                onChange={setSelectedTeamMember}
                                                options={teamOptions}
                                                title="Select Team Member"
                                            />
                                        </View>
                                    )}
                                </View>
                            </View>

                            {renderGridContent(kpiLoading, kpiError, kpiData, 'No KPI data found', mapKpiToCard)}
                        </>
                    )}

                    {activeTab === 'Schemes' && (
                        <>
                            <View style={styles.sectionHeaderCol}>
                                <Text style={styles.kpiHeaderTitle}>Schemes Performance</Text>
                                <View style={styles.filtersRow}>
                                    <FilterButton selectedValue={dateRange} onChange={setDateRange} />
                                    {/* Hide team filter when viewing a specific member's dashboard */}
                                    {!isViewingMember && userRole !== 'PDSE' && (
                                        <View style={{ marginLeft: 12 }}>
                                            <FilterButton
                                                selectedValue={selectedTeamMember}
                                                onChange={setSelectedTeamMember}
                                                options={teamOptions}
                                                title="Select Team Member"
                                            />
                                        </View>
                                    )}
                                </View>
                            </View>

                            <Text style={styles.breakdownSectionTitle}>Schemes Breakdown</Text>

                            {renderGridContent(schemesLoading, schemesError, schemesData, 'No schemes data found', mapSchemeToCard)}
                        </>
                    )}

                    {activeTab === 'Beatplan Adherence' && (
                        <>
                            <View style={styles.kpiHeaderRow}>
                                <Text style={styles.kpiHeaderTitle}>Beatplan Adherence</Text>
                                <FilterButton selectedValue={dateRange} onChange={setDateRange} />
                            </View>

                            <WeekSelector
                                weeks={WEEKS}
                                active={activeWeek}
                                setActive={setActiveWeek}
                            />

                            <BeatplanOverviewCard
                                scheduled={350}
                                completed={234}
                                notVisited={116}
                                verified={134}
                                unverified={100}
                                adherenceRate={33.7}
                                onViewDetails={() => router.push('/pdse/(stack)/dashboard/screens/targets-and-achievements/adherence-report-screen')}
                            />
                        </>
                    )}
                </View>
            </ScrollView>
            {breakupLoading && (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center', zIndex: 999 }]}>
                    <ActivityIndicator size="large" color={appTheme.COLORS.colorFFFFFF} />
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
    },
    bg: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    kpiHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        marginBottom: 8,
        paddingHorizontal: 8,
    },
    kpiHeaderTitle: {
        fontSize: 20,
        fontWeight: '700',
        fontFamily: FONT_FAMILY.archivoFont,
        color: appTheme.COLORS.color1E1E1E,
        marginBottom: 12,
    },
    sectionHeaderCol: {
        marginTop: 12,
        marginBottom: 8,
        paddingHorizontal: 8,
    },
    filtersRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    breakdownSectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        fontFamily: FONT_FAMILY.archivoFont,
        color: appTheme.COLORS.color1E1E1E,
        marginTop: 20,
        marginBottom: 10,
        paddingHorizontal: 8,
    },
    breakdownGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 4,
    },
    loaderWrap: {
        paddingVertical: 40,
        alignItems: 'center',
    },
    errorText: {
        color: appTheme.COLORS.colorAC2929,
        fontSize: 14,
        fontFamily: FONT_FAMILY.archivoFont,
    },
    emptyText: {
        color: appTheme.COLORS.color545454,
        fontSize: 14,
        fontFamily: FONT_FAMILY.archivoFont,
    },
});

export default TargetsAndAchievementsScreen;