
import { FONT_FAMILY } from "@/constants/theme";
import { getCustomerNameByCode } from "@/db/customersRepo";
import FilterButton from "@/features/dashboard/components/FilterButton";
import { useAppSelector } from "@/hooks";
import { useGetPdsmTeamListQuery } from "@/services/fetchPdsmTeam";
import { useGetBeatPlanAdherenceMutation } from "@/services/kpi.api";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import DashboardHeader from "../../components/DashboardHeader";

const LargeCircularProgress = ({ percent, color }: { percent: number; color: string }) => {
    const SIZE = 60;
    const STROKE_WIDTH = 6;
    const RADIUS = (SIZE - STROKE_WIDTH) / 2;
    const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
    const progress = Math.min(Math.max(percent, 0), 100);
    const strokeDashoffset = CIRCUMFERENCE - (CIRCUMFERENCE * progress) / 100;

    return (
        <View style={styles.circularContainer}>
            <Svg width={SIZE} height={SIZE}>
                <Circle
                    stroke="#F1F3F4"
                    fill="none"
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    strokeWidth={STROKE_WIDTH}
                />
                <Circle
                    stroke={color}
                    fill="none"
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    strokeWidth={STROKE_WIDTH}
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    rotation="-90"
                    originX={SIZE / 2}
                    originY={SIZE / 2}
                />
            </Svg>
        </View>
    );
};

const ViewAdherenceScreen = () => {
    const params = useLocalSearchParams<{
        targetUserCode?: string;
        initialDateRange?: string;
        initialTeamFilter?: string;
    }>();
    const [dateRange, setDateRange] = useState(params.initialDateRange || 'This Month');
    const [teamFilter, setTeamFilter] = useState(params.initialTeamFilter || 'Entire Team');
    const [getAdherence, { isLoading }] = useGetBeatPlanAdherenceMutation();
    const [adherenceData, setAdherenceData] = useState<any>(null);

    const { targetUserCode } = params;

    // Get user code from Redux (used only when NOT viewing a specific team member)
    const user = useAppSelector(state => state.auth.user)
    const reduxUserCode = user?.user_code ?? '';
    const reduxUserRole = user?.role;

    // When targetUserCode is passed we are viewing a specific member's data
    const isViewingMember = Boolean(targetUserCode);
    const userCode = isViewingMember ? targetUserCode! : reduxUserCode;
    const userRole = isViewingMember ? 'PDSE' : reduxUserRole;

    // Fetch team list only when NOT viewing a specific member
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

    useEffect(() => {
        fetchData();
    }, [userCode, dateRange, teamFilter, teamData]);

    const fetchData = async () => {
        const targetCode = getTargetCode();
        if (!targetCode) return;

        // Calculate and format the month based on filter
        const now = new Date();
        let targetMonth = now.getMonth(); // 0-indexed
        let targetYear = now.getFullYear();

        if (dateRange === 'Last Month') {
            const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            targetMonth = lastMonth.getMonth();
            targetYear = lastMonth.getFullYear();
        }

        const formattedMonth = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}`;

        try {
            const response = await getAdherence({
                month: formattedMonth,
                userCode: targetCode
            }).unwrap();

            if (response?.pdsePerformance && response.pdsePerformance.length > 0) {
                if (teamFilter === 'Entire Team' && response.pdsePerformance.length > 1) {
                    // Aggregate data for the whole team
                    const aggregated = response.pdsePerformance.reduce((acc: any, curr: any) => {
                        return {
                            ...curr,
                            totalVisitsScheduled: (acc.totalVisitsScheduled || 0) + (curr.totalVisitsScheduled || 0),
                            gpsVerified: (acc.gpsVerified || 0) + (curr.gpsVerified || 0),
                            customers: [...(acc.customers || []), ...(curr.customers || [])],
                        };
                    }, {});
                    
                    // Recalculate combined adherence rate
                    aggregated.adherenceRate = aggregated.totalVisitsScheduled > 0 
                        ? Math.round((aggregated.gpsVerified / aggregated.totalVisitsScheduled) * 100) 
                        : 0;
                    
                    setAdherenceData(aggregated);
                } else {
                    setAdherenceData(response.pdsePerformance[0]);
                }
            } else {
                setAdherenceData(null);
            }
        } catch (error) {
            console.error("Failed to fetch adherence data:", error);
            setAdherenceData(null);
        }
    };

    const renderItem = ({ item }: { item: any }) => {
        const customerName = getCustomerNameByCode(item.customerCode);
        return (
            <View style={styles.tableRow}>
                <Text style={[styles.cellText, { flex: 2 }]} numberOfLines={1}>
                    {customerName ?? item.customerCode}
                </Text>
                <Text style={[styles.cellText, { flex: 1, textAlign: 'center' }]}>{item.custPlannedVisits}</Text>
                <Text style={[styles.cellText, { flex: 1, textAlign: 'center' }]}>{item.custCompletedVisits}</Text>
            </View>
        );
    };

    if (isLoading && !adherenceData) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <DashboardHeader title="View Breakup" onBack={() => router.back()} />
                <View style={[styles.content, { justifyContent: 'center', alignItems: 'center' }]}>
                    <ActivityIndicator size="large" color="#09AE35" />
                    <Text style={{ marginTop: 12, color: '#545454' }}>Loading data...</Text>
                </View>
            </SafeAreaView>
        );
    }

    const adherenceRate = adherenceData?.adherenceRate || 0;
    const totalVisits = adherenceData?.totalVisitsScheduled || 0;
    const gpsVerified = adherenceData?.gpsVerified || 0;
    const customers = adherenceData?.customers || [];

    return (
        <SafeAreaView style={styles.safeArea}>
            <DashboardHeader title="View Breakup" onBack={() => router.back()} />

            <View style={styles.content}>
                <Text style={styles.sectionTitle}>Beatplan Adherence</Text>

                {/* Filters */}
                <View style={styles.filterRow}>
                    <FilterButton
                        selectedValue={dateRange}
                        onChange={setDateRange}
                        options={['This Month', 'Last Month']}
                    />
                    {/* Hide team filter when viewing a specific member's data */}
                    {!isViewingMember && userRole !== 'PDSE' && <FilterButton
                        selectedValue={teamFilter}
                        onChange={setTeamFilter}
                        options={teamOptions}
                        title="Filter Team"
                    />}
                </View>

                {/* Overview Card */}
                <View style={styles.overviewCard}>
                    <View style={styles.visitsOverview}>
                        <Text style={styles.cardHeaderTitle}>Visits Overview</Text>
                        <View style={styles.progressRow}>
                            <LargeCircularProgress percent={adherenceRate} color="#09AE35" />
                            <View style={styles.progressTextContainer}>
                                <Text style={styles.percentText}>{adherenceRate}%</Text>
                                <Text style={styles.percentLabel}>Beatplan Adherence</Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.metricsRow}>
                            <View style={styles.metricBox}>
                                <Text style={styles.metricValue}>{totalVisits} visits</Text>
                                <Text style={styles.metricLabel}>Planned Visits</Text>
                            </View>
                            <View style={styles.metricBox}>
                                <Text style={styles.metricValue}>{gpsVerified} visits</Text>
                                <View style={styles.labelWithIcon}>
                                    <Text style={styles.metricLabel}>GPS Verified</Text>
                                    <Ionicons name="checkmark-circle" size={14} color="#09AE35" style={{ marginLeft: 4 }} />
                                </View>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Summary Section */}
                <Text style={styles.summaryTitle}>Visits Summary</Text>

                <View style={styles.tableContainer}>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.headerText, { flex: 2 }]}>Customers</Text>
                        <Text style={[styles.headerText, { flex: 1, textAlign: 'center' }]}>Planned</Text>
                        <Text style={[styles.headerText, { flex: 1, textAlign: 'center' }]}>GPS Verified</Text>
                    </View>

                    {customers.length > 0 ? (
                        <FlatList
                            data={customers}
                            renderItem={renderItem}
                            keyExtractor={(item, index) => index.toString()}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={{ paddingBottom: 20 }}
                        />
                    ) : (
                        <View style={{ padding: 20, alignItems: 'center' }}>
                            <Text style={{ color: '#545454' }}>No customer data available</Text>
                        </View>
                    )}
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1E1E1E',
        fontFamily: FONT_FAMILY.archivoFont,
        marginBottom: 16,
    },
    filterRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    overviewCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    visitsOverview: {
        width: '100%',
    },
    cardHeaderTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1E1E1E',
        fontFamily: FONT_FAMILY.archivoFont,
        marginBottom: 12,
    },
    progressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F1F3F4',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    circularContainer: {
        marginRight: 16,
    },
    progressTextContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    percentText: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1E1E1E',
        fontFamily: FONT_FAMILY.archivoFont,
        marginRight: 20,
    },
    percentLabel: {
        fontSize: 14,
        color: '#1E1E1E',
        fontWeight: '500',
        fontFamily: FONT_FAMILY.archivoFont,
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F3F4',
        marginBottom: 16,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    metricBox: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#F1F3F4',
        borderRadius: 12,
        padding: 12,
    },
    metricValue: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E1E1E',
        fontFamily: FONT_FAMILY.archivoFont,
        marginBottom: 4,
    },
    metricLabel: {
        fontSize: 12,
        color: '#545454',
        fontFamily: FONT_FAMILY.archivoFont,
    },
    labelWithIcon: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    summaryTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E1E1E',
        fontFamily: FONT_FAMILY.archivoFont,
        marginBottom: 16,
    },
    tableContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F1F3F4',
        overflow: 'hidden',
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#F8FAFC',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderColor: '#F1F3F4',
    },
    headerText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#545454',
        fontFamily: FONT_FAMILY.archivoFont,
    },
    tableRow: {
        flexDirection: 'row',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderColor: '#F1F3F4',
    },
    cellText: {
        fontSize: 12,
        color: '#1E1E1E',
        fontWeight: '500',
        fontFamily: FONT_FAMILY.archivoFont,
    },
});

export default ViewAdherenceScreen;
