import TeamActivityFilterModal from '@/components/admin/Teams/TeamActivityFilterModal';
import Toolbar from '@/components/admin/Teams/Toolbar';
import DataTable from '@/components/admin/ui/DataTable';
import Pill from '@/components/admin/ui/Pill';
import { COLORS, FONT_FAMILY, SIZES, } from '@/constants/theme';
import { useState } from 'react';
import { StyleSheet, Text, View } from "react-native";
import FeedbackModal from '../../customers/components/UI/FeedbackModal';

const MOCK_DATA = Array.from({ length: 45 }).map((_, i) => ({
    id: `sa_${i}`,
    activityType: ['Take Order', 'Call', 'Visit Note', 'BTL Activity', 'Workflow', 'Demo'][i % 6],
    scheduledOn: `${(i % 5) + 1} Mar 2026`,
    user: ['Rahul N', 'SAROJ BARAL', 'VIGNESH R', 'Amit Kumar', 'Priya Singh'][i % 5],
    customer: ['Customer A', 'Customer B', 'Customer C', 'Customer D', 'Customer E'][i % 5],
    activityDone: ['Yes', 'No'][i % 2],
    geotagged: ['No Activity Location Captured', '5.61 KM'][i % 2],
    location: 'Thanjavur, Tamil Nadu',
    role: ['PDSE', 'PDSM'][i % 2],
    subType: ['Retailer', 'HGPD', 'Mechanic', 'ARS'][i % 4],
}));

const scheduledFilters = [
  { key: 'activityType', label: 'Activity Type', options:['Take Order', 'Call', 'Visit Note', 'BTL Activity', 'Workflow', 'Demo'] },
  { key: 'activityDone', label: 'Activity Status', options: ['Yes', 'No']},
  { key: 'subType', label: 'Sub Type', options:['Retailer', 'HGPD', 'Mechanic', 'ARS']},
  { key: 'geotagged', label: 'Geotagging', options:['Geotagged', 'No Activity Location Captured'] },
];


export default function ScheduledActivities() {
    const [filterVisible, setFilterVisible] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [searchQuery, setSearchQuery] = useState('');
    const [dateRange, setDateRange] = useState<{ start: Date | null, end: Date | null }>({ start: null, end: null });
    const [showConfirm, setShowConfirm] = useState(false);
    const [dateRangeVisible, setDateRangeVisible] = useState(false);
    const [activeFilters, setActiveFilters] = useState<{ [key: string]: any[] }>({
        activityType: [],
        activityDone: [],
        subType: [],
        geotagged: [],
    });


    const filteredData = MOCK_DATA.filter(u => {
        // search filter
        if (
            searchQuery &&
            !u.user.toLowerCase().includes(searchQuery.toLowerCase()) &&
            !u.id.toLowerCase().includes(searchQuery.toLowerCase())
        ) return false;

        // date filter
        if (dateRange.start && dateRange.end) {
            const rowDate = new Date(u.scheduledOn.split('\n')[0]);
            if (rowDate < dateRange.start || rowDate > dateRange.end) return false;
        }

        // activityType filter
        if (
            activeFilters.activityType.length > 0 &&
            !activeFilters.activityType.includes(u.activityType)
        ) return false;

        // activityDone filter
        if (
            activeFilters.activityDone.length > 0 &&
            !activeFilters.activityDone.includes(u.activityDone)
        ) return false;

        // subType filter
        if (
            activeFilters.subType.length > 0 &&
            !activeFilters.subType.includes(u.subType)
        ) return false;

        // geotagged filter
        if (
            activeFilters.geotagged.length > 0 &&
            !activeFilters.geotagged.includes(u.geotagged)
        ) return false;

        return true;
    });
    const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
    const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // 👉 DYNAMIC PAGINATION MATH
    const displayStart = filteredData.length === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1;
    const displayEnd = Math.min(currentPage * itemsPerPage, filteredData.length);

    const renderRow = ({ item }: { item: any }) => (
        <View style={styles.tableRow}>
            <Text style={[styles.tdText, styles.textBold, { flex: 1.5, }]}>{item.activityType}</Text>
            <Text style={[styles.tdText, { flex: 1 }]}>{item.scheduledOn}</Text>
            <View style={[styles.tdText, { flex: 1.5, paddingLeft: 12 }]}>
                <Pill
                    text={item.role}
                    backgroundColor={'#FFEFE0'}
                    textColor={COLORS.color545454}
                />
                <Text style={styles.textBold}>{item.user}</Text>

            </View>
            {/* <Text style={[styles.tdText, { flex: 1.5 }]}>{item.user}</Text> */}
            <View style={[styles.tdText, { flex: 2, paddingLeft: 12 }]}>
                <Pill
                    text='Customer'
                    backgroundColor={'#F7F7F7'}
                    textColor={COLORS.color545454}
                />
                <Text style={styles.textBold}>{item.customer}</Text>
                <Text style={styles.tdText}>{item.location}</Text>

            </View>
            {/* <Text style={[styles.tdText, { flex: 2 }]}>{item.customer}</Text> */}
            <Text style={[styles.tdText, { flex: 1 }]}>{item.activityDone}</Text>
            <View style={[styles.tdText, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
                {item.geotagged === 'No Activity Location Captured' ? (
                    <>
                        <Text style={[styles.tdText, { textAlign: 'center' }]}>{item.geotagged}</Text>
                    </>
                ) : (
                    <>
                        <View style={{ alignContent: 'center', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                            <Text style={[styles.tdText, { textAlign: 'center' }]}>{item.geotagged}</Text>
                            <Pill
                                text='Geotagged'
                                backgroundColor={'#767BF1'}
                                textColor={COLORS.colorFFFFFF}
                            />
                        </View>

                    </>)}
            </View>

        </View>
    );

    const downloadCSV = () => {
        // Convert data to CSV format
        const header = ['Activity Type', 'Scheduled On', 'User', 'Customer/HGPD', 'Activity Done', 'Geotagged'];
        const rows = filteredData.map(item => [
            item.activityType,
            item.scheduledOn,
            item.user,
            item.customer,
            item.activityDone,
            item.geotagged
        ]);
        const csvContent = [header, ...rows].map(e => e.join(",")).join("\n");

        // Create a blob and trigger download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", "Scheduled_Activities.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    return (
        <View style={styles.container}>

            <Text style={styles.resultCount}>Displaying {displayStart}-{displayEnd} of <Text style={{ color: COLORS.colorAC2929 }}>{filteredData.length}</Text></Text>

            <Toolbar
                searchQuery={searchQuery}
                searchPlaceholder="Search by Phone No. or Name  "
                onSearchChange={(t) => {
                    setSearchQuery(t);
                    setCurrentPage(1);
                }}
                onOpenFilters={() => setFilterVisible(true)}
                dateRange={dateRange}
                viewDateRange={dateRangeVisible}
                onDateRangeSelect={(range) => {
                    setDateRange(range);
                    setCurrentPage(1);
                     setDateRangeVisible(true); 
                }}
                onDownload={() => setShowConfirm(true)}
            />

            <View style={styles.tableHeader}>
                <Text style={[styles.thText, { flex: 1.3, paddingLeft: 12 }]}>Activity Type</Text>
                <Text style={[styles.thText, { flex: 1.1, paddingLeft: 12 }]}>Scheduled On</Text>
                <Text style={[styles.thText, { flex: 1.2, paddingLeft: 12 }]}>User</Text>
                <Text style={[styles.thText, { flex: 2, paddingLeft: 12 }]}>Customer/HGPD</Text>
                <Text style={[styles.thText, { flex: 1 }]}>Activity Done</Text>
                <Text style={[styles.thText, { flex: 1, paddingLeft: 12 }]}>Geotagged</Text>
            </View>

            <DataTable data={paginatedData}
                keyExtractor={(item: any) => item.id}
                renderItem={renderRow}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage} />

            <TeamActivityFilterModal
                visible={filterVisible}
                onClose={() => setFilterVisible(false)}
                onApply={(filters: any) => {
                    setCurrentPage(1);
                    setActiveFilters(filters);
                }}
                filtersConfig={scheduledFilters}
            />

            <FeedbackModal
                visible={showConfirm}
                variant="warning"
                title="Are you sure?"
                subtitle="This will download the selected List of Scheduled Activities in CSV format "
                onClose={() => setShowConfirm(false)}
                onConfirm={() => downloadCSV()}
            />
        </View>
    )
}


const styles = StyleSheet.create({
    container: { flex: 1, margin: 10 },
    resultCount: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoMedium, color: COLORS.color545454, marginBottom: 12 },

    tableHeader: { flexDirection: 'row', marginTop: 10, paddingVertical: 12, },
    thText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
    tableRow: {
        flexDirection: 'row',
        padding: 12,
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 8,
        borderColor: COLORS.colorEEEEEE,
        alignItems: 'center', height: 90
    },
    tdText: {
        justifyContent: 'center', gap: 6,
        fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454
    },
    textBold: { fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E }
})