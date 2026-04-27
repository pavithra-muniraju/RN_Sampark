import appTheme from "@/constants/theme";
import FilterButton from "@/features/dashboard/components/FilterButton";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DashboardHeader from "../../components/DashboardHeader";


const DATA = [
    { name: "Nisha Auto Motors", visits: "3/5", status: "1 Unverified" },
    { name: "Haribol automotors", visits: "0/4", status: "Not Visited" },
    { name: "Yadav Auto", visits: "3/4", status: "GPS Verified" },
];

const SummaryCard = ({ number, label }: { number: string; label: string }) => {
    return (
        <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{number}</Text>
            <Text style={styles.summaryLabel}>{label}</Text>
        </View>
    )
};

const AdherenceReportScreen = () => {
    const params = useLocalSearchParams<{ initialDateRange?: string }>();
    const [listData] = useState(DATA);

    const getStatusStyle = (status: string) => {
        if (status.includes("Unverified")) {
            return {
                backgroundColor: "#FFFBE0",
                textColor: "#B59D00",
            };
        }

        if (status.includes("Not Visited")) {
            return {
                backgroundColor: "#FFE2E2",
                textColor: "#F03726",
            };
        }

        if (status.includes("GPS Verified")) {
            return {
                backgroundColor: "#E7FFEE",
                textColor: "#09AE35",
            };
        }

        return {
            backgroundColor: "#EEE",
            textColor: "#000",
        };
    };


    const [dateRange, setDateRange] = React.useState(params.initialDateRange || 'This Month');
    const [visitStatus, setVisitStatus] = React.useState('Not Visited');
    const visitStatusOptions = [
        'GPS Verified Visit',
        'Unverified Visit',
        'Not Visited',
    ];
    return (
        <SafeAreaView style={styles.safeArea}>
            <DashboardHeader title="Adherence Report" onBack={() => router.back()} showDownloadButton />
            <View style={styles.container}>
                {/* Filters */}
                <View style={styles.filterRow}>
                    <FilterButton selectedValue={dateRange} onChange={setDateRange} />
                    <FilterButton selectedValue={visitStatus} onChange={setVisitStatus} options={visitStatusOptions} title="Visit Status" />
                </View>

                {/* Summary Cards */}
                <View style={styles.summaryRow}>
                    <SummaryCard number="350" label="Scheduled Visits" />
                    <SummaryCard number="234" label="Visits Completed" />
                    <SummaryCard number="116" label="Not Visited" />
                </View>

                {/* Table */}
                <View style={styles.tableContainer}>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.headerCell, { flex: 2 }]}>
                            Scheduled Customers
                        </Text>
                        <Text style={[styles.headerCell, { flex: 1 }]}>Visits</Text>
                        <Text style={[styles.headerCell, { flex: 1 }]}>Status</Text>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {listData.map((item, index) => {
                            const statusStyle = getStatusStyle(item.status);
                            return (
                                <View key={`adherence-${index + 1}`} style={styles.tableRow}>
                                    <Text style={{ flex: 2, color: '#545454', fontSize: 12, fontWeight: '500' }}>{item.name}</Text>
                                    <Text style={{ flex: 0.6, color: '#545454', fontSize: 12 }}>{item.visits}</Text>

                                    <View style={{ flex: 1.4 }}>
                                        <View style={[styles.statusBadge, { backgroundColor: statusStyle.backgroundColor }]}>
                                            <Text style={[styles.statusText, { color: statusStyle.textColor }]}>{item.status}</Text>
                                        </View>
                                    </View>
                                </View>
                            )
                        })}
                    </ScrollView>
                </View>
            </View>
        </SafeAreaView>
    );

};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
    },
    container: {
        padding: 16,
        flex: 1,
        backgroundColor: appTheme.COLORS.colorF4F8FC,
    },

    /* Header */
    topHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    screenTitle: {
        fontSize: 20,
        fontWeight: "600",
    },

    /* Filters */
    filterRow: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 20,
    },

    /* Summary */
    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    summaryCard: {
        backgroundColor: "#fff",
        paddingVertical: 14,
        paddingHorizontal: 4,
        borderRadius: 12,
        width: "31%",
    },
    summaryNumber: {
        fontSize: 14,
        fontWeight: "bold",
    },
    summaryLabel: {
        fontSize: 12,
        marginTop: 4,
        color: '#545454',
    },

    /* Table */
    tableContainer: {
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 16,
        overflow: "hidden",
        flex: 1,
    },
    tableHeader: {
        flexDirection: "row",
        backgroundColor: appTheme.COLORS.colorF4F8FC,
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
    },
    headerCell: {
        fontSize: 12,
        color: appTheme.COLORS.color545454,
    },
    tableRow: {
        flexDirection: "row",
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
    },

    /* Status Badge */
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: "flex-end",
    },

    statusText: {
        fontSize: 12,
        fontWeight: "500",
    },

});


export default AdherenceReportScreen;