import FilterInputColumn from "@/components/admin/FilterInputColumn";
import CustomButton from "@/components/admin/ui/CustomButton";
import appTheme from "@/constants/theme";
import { router } from "expo-router";
import {
    Archive,
    CheckSquare,
    Clock,
    Download,
    MapPinXInside,
    Search,
    SlidersVertical,
    Square,
    Users,
    UserX
} from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import CustomerTableData from "./components/customersTable";
import FilterModal from "./components/FilterModal";
import Map from "./components/Map.web";
import FeedbackModal from "./components/UI/FeedbackModal";

const SearchIcon = Search as any;
const UsersIcon = Users as any;
const ClockIcon = Clock as any;
const UserXIcon = UserX as any;
const MapPinIcon = MapPinXInside as any;
const FilterIcon = SlidersVertical as any;
const DownloadIcon = Download as any;
const SquareIcon = Square as any;
const ArchiveIcon = Archive as any;
const CheckSquareIcon = CheckSquare as any;


const stats = [
    { label: "Total Customers", value: "76269", icon: UsersIcon },
    { label: "Pending Approvals", value: "48", icon: ClockIcon },
    { label: "Unassigned Customer", value: "7234", icon: UserXIcon },
    { label: "Location not Available", value: "22758", icon: MapPinIcon },
];

type Customer = {
    name: string;
    location: string;
    id: string;
    phone: string;
    subtype: string;
    pdse: string;
    status: "Approved" | "Pending" | "Rejected";
    archived: boolean;
};



const customers: Customer[] = Array.from({ length: 8 }).map((_, index) => ({
    name: "Rose Auto Spares",
    location: "Thanjavur, Tamil Nadu",
    id: `500180-02-RC-95-${index}`,
    phone: "9524511773",
    subtype:[ "Retailer",  "Mechanic", "Technician"][index % 3],
    pdse: "BALA B,Parthiban J,KALAIYARASAN",
    status: Math.random() > 0.5 ? "Approved" : "Pending",
    archived: true
}));

function AllCustomers() {

    const [customerNameOrId, setCustomerNameorId] = useState("");
    const [filters, setFilters] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [archived, showArchived] = useState(false);
    const [customersData, setCustomersData] = useState<Customer[]>(customers);
    const [showConfirm, setShowConfirm] = useState(false);
    const [createMenuVisible, setCreateMenuVisible] = useState(false);


    const downloadCSV = () => {
        setShowConfirm(false);
        if (customersData.length === 0) {
            alert("No data available to download.");
            return;
        }

        // 1. Define the columns in the exact order you requested
        const headers = [
            "Customer Name",
            "Customer Code",
            "Location",
            "Phone",
            "Subtype",
            "PDSE",
            "Status"
        ];

        const csvRows = [];

        // Add the header row first
        csvRows.push(headers.join(","));

        // 2. Flatten the data: loop through parents, then loop through their children
        customersData.forEach((group) => {
            const parentData = [
                group.name || "N/A",
                group.id || "N/A",
                group.location || "N/A",
                group.phone || "N/A",
                group.subtype || "N/A",
                group.pdse || "N/A",

                group.status || "N/A"
            ];

            if (group.pdse && group.pdse.length > 0) {

                const escapedRow = parentData.map(cell => {
                    const cellString = String(cell);
                    return cellString.includes(",") ? `"${cellString}"` : cellString;
                });

                csvRows.push(escapedRow.join(","));
            } else {
                // Optional: If a user has NO plans, you can still export them with empty child columns
                const emptyPlanData = ["N/A", "N/A", "N/A", "N/A", "N/A", "N/A"];
                const rowData = [...parentData, ...emptyPlanData];

                // Safely escape parent data just in case their name has a comma!
                const escapedRow = rowData.map(cell => {
                    const cellString = String(cell);
                    return cellString.includes(",") ? `"${cellString}"` : cellString;
                });

                csvRows.push(escapedRow.join(","));
            }
        });

        // 3. Convert array to CSV string
        const csvString = csvRows.join("\n");

        // 4. Trigger the download (Standard Web approach)
        const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;

        // Name the file dynamically based on today's date
        const dateStr = new Date().toISOString().split("T")[0];
        link.setAttribute("download", `Customer_Data_${dateStr}.csv`);

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    function handleApply(filters: Record<string, string[]>) {
        setFilters(true);
        console.log('Filters applied:', filters);
        if (!filters || Object.keys(filters).length === 0) {
            setCustomersData(customers);
        }
        else {
            const filteredData = customersData.filter(item => {
                const subtypeMatch =
                    !filters.subtype?.length ||
                    filters.subtype.some(
                        f => f.toLowerCase() === item.subtype.toLowerCase()
                    );

                const statusMatch =
                    !filters.customerStatus?.length ||
                    filters.customerStatus.some(
                        f => f.toLowerCase() === item.status.toLowerCase()
                    );

                return subtypeMatch && statusMatch;
            });

            console.log(filteredData);
            setCustomersData(filteredData);
        }


    }

    const createNewCustomer = () => {
        setCreateMenuVisible(false);
        router.push("/(admin)/customers/all-customers/create-new-customer");
    }

    const uploadCustomers = () => {
        setCreateMenuVisible(false);
        router.push("/(admin)/customers/all-customers/upload-customers");
    }
    return (
        <View style={styles.container}>
            {/* stats row */}
            <View style={styles.statsRow}>
                {stats.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <View key={index} style={styles.card}>
                            <Icon size={18} color="#555" style={styles.icon} />
                            <View style={styles.cardDetails}>
                                <Text style={styles.cardLabel}>{item.label}</Text>
                                <Text style={styles.cardValue}>{item.value}</Text>
                            </View>
                        </View>
                    );
                })}
            </View>

            <View style={styles.mainCard}>
                <View style={styles.headerRow}>
                    <View>
                        <Text style={styles.pageTitle}>Manage Customers</Text>
                        <Text style={styles.pageSubtitle}>View complete profile of customer</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <CustomButton title="Configure" variant="outline" onPress={() => { }} style={{ flex: 1 }} />
                        <CustomButton title="Create New" onPress={() => setCreateMenuVisible(!createMenuVisible)} />
                        {createMenuVisible && (
                            <>

                                {Platform.OS === 'web' && (
                                    <Pressable style={styles.overlay} onPress={() => setCreateMenuVisible(false)} />
                                )}
                                <View style={styles.createDropdown}>
                                    <Pressable style={({ pressed }) => [styles.createDropdownItem, { borderBottomWidth: 1, borderBottomColor: appTheme.COLORS.colorEEEEEE }, pressed && { backgroundColor: appTheme.COLORS.colorF4F8FC }]} onPress={createNewCustomer}>
                                        <Text style={styles.createDropdownText}>Single User</Text>
                                    </Pressable>
                                    <Pressable style={({ pressed }) => [styles.createDropdownItem, { borderBottomWidth: 1, borderBottomColor: appTheme.COLORS.colorEEEEEE }, pressed && { backgroundColor: appTheme.COLORS.colorF4F8FC }]} onPress={uploadCustomers}>
                                        <Text style={styles.createDropdownText}>Multiple User</Text>
                                    </Pressable>
                                </View>
                            </>
                        )}

                        {/* <MyMenu /> */}
                    </View>
                </View>

                <View style={styles.filtersRow}>
                    <FilterInputColumn
                        flex={3} /* Roughly double the size of the others */
                        label=""
                        placeholder="Search by Customer ID or name"
                        icon={<SearchIcon size={20} color={appTheme.COLORS.color8C8C8C} />}
                        value={customerNameOrId}
                        onChangeText={setCustomerNameorId}
                    // customStyle={styles.inputStyle}
                    />
                    <Pressable style={[styles.actionBtn, styles.actionBtnSelected]} onPress={() => setFilters(!filters)}>
                        <FilterIcon size={16} color={appTheme.COLORS.color1E1E1E} />
                        <Text style={styles.actionBtnText}>Filter</Text>
                    </Pressable>

                    <Pressable style={[styles.actionBtn, styles.actionBtnSelected]} onPress={() => setShowMap(!showMap)}>
                        {showMap ? <CheckSquareIcon size={20} color={appTheme.COLORS.color1E1E1E} /> : <SquareIcon size={20} color={appTheme.COLORS.color8C8C8C} />}

                        <Text style={styles.actionBtnText}>Show Map</Text>
                    </Pressable>

                    <Pressable style={[styles.actionBtn, styles.actionBtnSelected,]} onPress={() => showArchived(!archived)}>
                        <ArchiveIcon size={16} color={appTheme.COLORS.color1E1E1E} />
                        <Text style={styles.actionBtnText}>Archived</Text>
                    </Pressable>
                    <Pressable
                        style={[styles.actionBtn, styles.actionBtnSelected, customersData.length === 0 && { opacity: 0.5 }]}
                        onPress={() => setShowConfirm(true)}
                        disabled={customersData.length === 0}
                    >
                        <DownloadIcon size={16} color={appTheme.COLORS.color1E1E1E} />
                        <Text style={styles.actionBtnText}>Download</Text>
                    </Pressable>
                    <View style={{ flex: 3 }}></View>
                </View>
                {!showMap ? (
                    <CustomerTableData data={customersData} />
                ) : <Map />}

            </View>
            <FeedbackModal
                visible={showConfirm}
                variant="warning"
                title="Are you sure?"
                subtitle="This will download the selected List of Customers in CSV format "
                onClose={() => setShowConfirm(false)}
                onConfirm={() => downloadCSV()}
            />


            <FilterModal
                visible={filters}
                onClose={() => setFilters(false)}
                onApply={handleApply}
            />


        </View>

    )

}
export default AllCustomers;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 14,
        backgroundColor: appTheme.COLORS.colorF4F8FC
    },
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 16,
    },
    icon: {
        padding: 10,
        backgroundColor: appTheme.COLORS.colorF4F8FC,
        borderRadius: 10,
    },
    card: {
        width: "23%",
        backgroundColor: 'white',
        padding: 14,
        borderRadius: 10,
        gap: 6,
        flexDirection: "row",
    },
    cardDetails: {
        flexDirection: 'column',
        marginLeft: 10
    },
    inputStyle: { width: 200 },
    cardValue: {
        fontSize: appTheme.FONT_SIZES.subHeading1,
        color: appTheme.COLORS.color1E1E1E,
        fontWeight: '600'
    },

    cardLabel: {
        color: appTheme.COLORS.color545454,
        fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
    },

    mainCard: {
        flex: 1,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 10,
        paddingVertical: 0,
        paddingHorizontal: 10,
        shadowColor: appTheme.COLORS.color000000,
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    headerRow: {
        flexDirection: 'row',
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 10,
        paddingVertical: 18,
        paddingLeft: 12,
        paddingRight: 12,
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
        gap: 100,
        zIndex: 1000
    },
    pageTitle: {
        fontSize: appTheme.SIZES.fontSizeM,
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, // 600
    },
    pageSubtitle: {
        fontSize: appTheme.SIZES.fontSizeXM,
        color: appTheme.COLORS.color8C8C8C,
        marginTop: 6,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular, // 400
    },
    headerActions: {
        flexDirection: 'row',
        gap: 12,
        // zIndex: 9999,
    },

    filtersRow: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        marginBottom: 16,
        zIndex: 1,
        gap: 15,
        marginHorizontal: 10
    },
    actionBtn: {
        cursor: 'pointer',
        marginTop: 6,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        height: 38,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        color: appTheme.COLORS.colorEEEEEE,
        borderRadius: 8,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        minWidth: 100,
        // flex: 1
    },
    actionBtnSelected: {
        borderColor: appTheme.COLORS.color000000,
    },
    actionBtnText: {
        color: appTheme.COLORS.color1E1E1E,
        fontSize: appTheme.SIZES.fontSizeXM,
        fontFamily: appTheme.FONT_FAMILY.ArchivoBold, // 500
    },

    modalOverlayView: { flex: 1, backgroundColor: 'rgba(0,0,0,0.15)', justifyContent: 'center', alignItems: 'center' },
    modalContentCard: { width: 454, backgroundColor: appTheme.COLORS.colorFFFFFF, borderRadius: 15, paddingVertical: 42, paddingHorizontal: 51, alignItems: 'center', shadowColor: appTheme.COLORS.color000000, shadowOpacity: 0.1, shadowRadius: 40, elevation: 10, gap: 16 },

    modalTitleText: {
        fontSize: appTheme.SIZES.fontSizeXL,
        color: appTheme.COLORS.color1E1E1E,
        marginTop: 16,
        marginBottom: 8,
        fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
        lineHeight: 24
    },

    modalSubText: {
        fontSize: appTheme.SIZES.fontSizeM,
        color: appTheme.COLORS.color545454,
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular
    },

    modalActionsContainer: { flexDirection: 'row', gap: 15, marginTop: 16 },
    modalButtonYesPressable: { width: 168, height: 45, backgroundColor: appTheme.COLORS.color1E1E1E, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },

    modalButtonYesText: {
        color: appTheme.COLORS.colorFFFFFF,
        fontSize: appTheme.SIZES.fontSizeM,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
        lineHeight: 20
    },

    modalButtonNoPressable: { width: 168, height: 45, backgroundColor: appTheme.COLORS.colorFFFFFF, borderWidth: 1, borderColor: appTheme.COLORS.color1E1E1E, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },

    modalButtonNoText: {
        color: appTheme.COLORS.color1E1E1E,
        fontSize: appTheme.SIZES.fontSizeM,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
        lineHeight: 20
    },

    createDropdown: { position: 'absolute', top: 40, right: 0, backgroundColor: appTheme.COLORS.colorFFFFFF, borderRadius: 6, width: 110, paddingVertical: 6, boxShadow: '0px 3px 9px rgba(0, 0, 0, 0.1)' as any, zIndex: 9999 },
    createDropdownItem: {
        paddingVertical: 9, paddingHorizontal: 12,
        // position: 'absolute',
        overflow: 'visible',
        zIndex: 9999,        // 🔥 increase this
        // elevation: 20, 
    },
    createDropdownText: { textAlign: 'center', fontSize: appTheme.SIZES.fontSizeXS, fontFamily: appTheme.FONT_FAMILY.ArchivoMedium, color: appTheme.COLORS.color1E1E1E },

    // NEW: Full screen invisible overlay for closing dropdowns
    overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90 } as any,

})