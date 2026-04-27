import appTheme from '@/constants/theme';
import { useAppSelector } from '@/hooks';
import { ActivityItem } from '@/services/activitiesApi';
import { useGetSchedulesListMutation } from '@/services/visits.api';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface OverviewTabProps {
    notes: any;
    visits: any;
    activities: ActivityItem[];
    recentOrder: any;
    isAttendanceMarked: boolean;
    onNextTabChange: (value: any) => void;
    customerCode: string
}

const todayDate = new Date().toISOString().split("T")[0];


const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";

    const datePart = dateStr.split("T")[0]; // 2026-03-03
    if (!datePart) return "—";

    const [, month, day] = datePart.split("-");

    const monthNames = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    return `${day} ${monthNames[Number(month) - 1]}`;
};

const formatTime = (dateStr?: string) => {
    if (!dateStr) return "—";

    const timePart = dateStr.split("T")[1]; // 15:55:27.001Z
    if (!timePart) return "—";

    const cleanTime = timePart.replace("Z", "");
    const [hourStr, minuteStr] = cleanTime.split(":");

    let hour = Number.parseInt(hourStr, 10);
    const minute = minuteStr;

    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
};

const getDotColor = (item: any) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const visitDate = item.dateOfPlan ? new Date(item.dateOfPlan) : null;
    if (visitDate) visitDate.setHours(0, 0, 0, 0);

    const isPastDate = visitDate && visitDate < today;

    // ❌ No visit happened
    if (!item.ifVisitHappen) {
        return isPastDate
            ? appTheme.COLORS.colorE23636 // 🔴 missed
            : appTheme.COLORS.colorCDE0FF; // ⚪ upcoming
    }

    // ✅ Visit happened
    const distance =
        item.farDistance !== null && item.farDistance !== undefined
            ? Number(item.farDistance)
            : null;

    if (distance === null || distance > 300) {
        return appTheme.COLORS.colorFBDC2D; // 🟡 far
    }

    return appTheme.COLORS.color73E792; // 🟢 correct
};

const OverviewTab = ({ notes, visits, activities, recentOrder, isAttendanceMarked, onNextTabChange, customerCode }: OverviewTabProps) => {
    const [getScheduledVisitsList] = useGetSchedulesListMutation();
    const user = useAppSelector(state => state.auth?.user)
    const [visitsData, setVisitsData] = useState<any[]>([]);
    const [visitsLoaded, setVisitsLoaded] = useState(false)

    useEffect(() => {
        getVisitsOverview()
    }, [visits])


    const getVisitsOverview = async () => {
        if (!customerCode || !user?.user_code) return;

        const today = new Date();

        const fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
        const toDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        const formatDate = (date: string | Date) => {
            const d = typeof date === "string" ? new Date(date) : date;
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0'); // month is 0-based
            const dd = String(d.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}`;
        };

        const payload = {
            customerCode: customerCode,
            pdseCode: user?.user_code,
            fromDate: formatDate(fromDate),
            toDate: formatDate(toDate)
        };

        try {
            const res = await getScheduledVisitsList(payload).unwrap();
            console.log('res :>> ', res);

            if (res?.success && res?.data) {
                setVisitsData(res.data);
            }
        } catch (err) {
            console.log("Visits API error:", err);
        } finally {
            setVisitsLoaded(true)
        }
    };

    const lastActivity = useMemo(() => {
        if (!activities?.length) return null;
        // Since activities are already sorted by timestamp desc in the utility
        return activities[0];
    }, [activities]);

    const renderVisits = () => {

        if (!visitsLoaded) {
            return (
                <View>
                    <ActivityIndicator animating />
                </View>
            )
        }
        const todayStr = new Date().toISOString().split("T")[0];

        let updated = [...visitsData];

        if (!updated.some(item => item.dateOfPlan === todayStr)) {
            updated.push({
                dateOfPlan: todayStr,
                ifVisitHappen: false,
                farDistance: null,
                verified: false,
            });
        }

        updated.sort(
            (a, b) =>
                new Date(a.dateOfPlan).getTime() -
                new Date(b.dateOfPlan).getTime()
        );

        const todayIndex = updated.findIndex(
            item => item.dateOfPlan === todayStr
        );

        const start = Math.max(0, todayIndex - 3);
        const end = Math.min(updated.length, todayIndex + 3);

        let visibleVisits = updated.slice(start, end);

        if (visibleVisits.length < 6) {
            const missing = 6 - visibleVisits.length;

            const newStart = Math.max(0, start - missing);
            const newEnd = Math.min(updated.length, end + missing);

            visibleVisits = updated.slice(newStart, newEnd);
        }

        return (
            <>
                {
                    visibleVisits.length > 0 ?
                        <View style={styles.timeline}>
                            {visibleVisits
                                .map((item: any, index: number) => (
                                    <View key={`${item?.dateOfPlan}`} style={styles.timeItem}>
                                        <View
                                            style={[
                                                styles.dot,
                                                { backgroundColor: getDotColor(item) },
                                            ]}
                                        />
                                        <Text style={styles.date}>
                                            {formatDate(item.dateOfPlan)}
                                        </Text>
                                    </View>
                                ))}
                        </View>
                        : <Text style={styles.subLabel}>No Visits Available</Text>
                }
            </>
        )
    }

    const getOrderStatusLabel = (order: any) => {
        if (!order) return '';

        const status = order.orderStatus?.toLowerCase();
        const rawStatus = order.raw?.order_status?.toLowerCase();

        if (status === 'processing' && rawStatus === 'offline') {
            return 'Not Synced';
        } else if (status === 'processing') {
            return 'Synced';
        } else {
            return order.orderStatus || '';
        }
    };

    return (
        <>
            <View style={styles.row}>
                <View style={styles.smallCard}>

                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>{activities.length}</Text>
                        <TouchableOpacity onPress={() => onNextTabChange('Activities')}>
                            <Image source={require('../../assets/images/arrow-right.png')} style={styles.arrow} />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.label}>Activities Performed</Text>
                    {activities.length === 0 ? (
                        <Text style={styles.label}>No Activity Found</Text>
                    ) : (
                        <View style={styles.activity}>

                            {/* Main activity pill */}
                            <View style={styles.mainPill}>
                                <View style={styles.btl}>
                                    <Text
                                        style={styles.subLabel}
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                    >
                                        {lastActivity?.type}
                                    </Text>
                                </View>
                            </View>

                            {/* Remaining count pill */}
                            {activities.length > 1 && (
                                <View style={styles.btl}>
                                    <Text style={styles.subLabel}>
                                        +{activities.length - 1}
                                    </Text>
                                </View>
                            )}

                        </View>
                    )}
                </View>

                <View style={styles.smallCard}>

                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Recent Order</Text>
                        <TouchableOpacity onPress={() => onNextTabChange('Orders')}>
                            <Image source={require('../../assets/images/arrow-right.png')} style={styles.arrow} />
                        </TouchableOpacity>
                    </View>
                    {recentOrder ?
                        <>
                            <Text style={styles.subLabel}>{formatDate(recentOrder.placedDateTime)} <Text style={styles.verticalLine}>|</Text> {formatTime(recentOrder.placedDateTime)}</Text>
                            <View style={styles.dispatchStatus}>
                                <Image source={require('../../assets/images/dot_yellow.png')} style={styles.dotRound} />
                                <Text style={styles.distatchStatusLable}>
                                    {getOrderStatusLabel(recentOrder)}
                                </Text>
                            </View>
                        </> : <Text style={styles.subLabel}>No Recent Order</Text>
                    }

                </View>
            </View>

            <View style={styles.card}>

                <View style={styles.visitsCardHeader}>
                    <Text style={styles.cardTitle}>Visits Overview</Text>
                    <TouchableOpacity onPress={() => onNextTabChange("Visits")}>
                        <Image
                            source={require("../../assets/images/arrow-right.png")}
                            style={styles.arrow}
                        />
                    </TouchableOpacity>
                </View>
                {renderVisits()}
            </View>

            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Recent Notes</Text>
                    <TouchableOpacity onPress={() => onNextTabChange('Notes')}>
                        <Image source={require('../../assets/images/arrow-right.png')} style={styles.arrow} />
                    </TouchableOpacity>
                </View>

                {notes.length > 0 ? (
                    notes.slice().sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .map((note: any, index: number, arr: any[]) => (
                            <View key={`${note.date}-${note.text.slice(0, 10)}`} style={styles.noteWrapper}>
                                <View style={styles.noteTiming}>
                                    <View style={styles.noteIconPill}>
                                        <Image
                                            source={require("../../assets/images/account-note.png")}
                                            style={styles.noteIcon}
                                        />
                                    </View>

                                    <View style={styles.timing}>
                                        <Text style={styles.subLabel}>
                                            {new Date(note.date).toLocaleDateString("en-GB", {
                                                day: "numeric",
                                                month: "short",
                                            })}{" "}
                                            <Text style={styles.verticalLine}>|</Text>{" "}
                                            {new Date(note.date).toLocaleTimeString("en-US", {
                                                hour: "numeric",
                                                minute: "numeric",
                                                hour12: true,
                                            })}
                                        </Text>

                                        <Text style={styles.noteText}>
                                            {note.text || "No details"}
                                        </Text>
                                    </View>
                                </View>

                                {/* Full-width divider */}
                                {index !== arr.length - 1 && (
                                    <View style={styles.noteDivider} />
                                )}
                            </View>
                        ))
                ) : (
                    <Text style={styles.subLabel}>No Notes Available</Text>
                )}
            </View>
        </>
    )
}

export default OverviewTab;

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        margin: 16,
        borderRadius: 12,
        padding: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10
    },
    cardTitle: { fontSize: 16, fontWeight: "600", color: appTheme.COLORS.color1E1E1E },
    arrow: { height: 16, width: 16 },
    progressBar: {
        height: 8,
        backgroundColor: "#E6E6E6",
        borderRadius: 4,
        overflow: "hidden",
    },
    progressFill: {
        width: "71%",
        height: "100%",
        backgroundColor: "#36B37E",
    },

    rowBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 10,
    },
    target: {},
    targetType: { flexDirection: "row", alignItems: 'center' },
    dotRound: { height: 6, width: 6 },
    targetLable: { color: appTheme.COLORS.color545454, fontSize: 12, lineHeight: 17, marginLeft: 5 },
    greenText: { color: "#36B37E", fontWeight: "600" },
    targetValue: { fontWeight: "600", color: appTheme.COLORS.color1E1E1E, fontSize: 16, alignSelf: 'flex-end' },
    row: {
        flexDirection: "row",
        marginHorizontal: 16,
        marginTop: 20,
        gap: 12,
    },

    smallCard: {
        flex: 1,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 12,
        padding: 14,
    },
    dispatchStatus: { width: '90%', marginTop: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: appTheme.COLORS.colorFFFBE0, paddingVertical: 5, borderRadius: 30, paddingHorizontal: 10 },
    distatchStatusLable: { fontSize: 12, color: appTheme.COLORS.color1E1E1E, marginLeft: 5 },
    count: { fontSize: 14, fontWeight: "700" },
    label: { marginTop: 4, fontWeight: "500" },
    noteTiming: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    noteIconPill: { height: 40, width: 40, backgroundColor: appTheme.COLORS.colorE1EBF5, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
    noteIcon: { height: 24, width: 24, },
    timing: { marginLeft: 10, flex: 1, flexShrink: 1 },
    visitsCardHeader: { flexDirection: "row", alignItems: 'center', justifyContent: "space-between" },
    todayActivityLabel: { color: appTheme.COLORS.color1E1E1E, fontSize: 12, lineHeight: 12, fontWeight: '100', fontFamily: "Archivo-VariableFont_wdth-wght" },
    timeline: { flexDirection: "row", justifyContent: "flex-start", marginTop: 20, gap: 20 },
    timeItem: { alignItems: "center" },
    dot: {
        width: 36,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#D0D0D0",
        marginBottom: 6,
    },
    date: { fontSize: 12, color: appTheme.COLORS.color545454 },
    noteText: { marginTop: 4, fontSize: 14 },
    verticalLine: { color: appTheme.COLORS.colorDEDEDE },

    noteWrapper: {
        width: "100%",
    },

    noteDivider: {
        height: 1,
        backgroundColor: appTheme.COLORS.colorEEEEEE,
        marginVertical: 12,
        width: "100%",   // full width
    },
    activity: {
        marginTop: 10,
        flexDirection: 'row',
        alignItems: 'center',
    },

    mainPill: {
        flex: 1,       // takes available space
        marginRight: 6 // spacing between pills
    },

    btl: {
        paddingVertical: 3,
        paddingHorizontal: 10,
        borderColor: appTheme.COLORS.colorEEEEEE,
        borderWidth: 1,
        borderRadius: 30,
        alignSelf: 'flex-start',
    },

    subLabel: {
        color: appTheme.COLORS.color1E1E1E,
        fontSize: 12,
    },
})