import appTheme, { COLORS, FONT_FAMILY, SIZES } from "@/constants/theme";
import { FilterIcon, SearchIcon } from '@assets/images/svg/';
import { Package } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import DateRange from "../../../../components/admin/DateRange";

const PackageIcon = Package as any;

const MOCK_DATA = Array(8).fill({
    id: 1,
    name: 'Order',
    distance: "0 Meter Away",
    orderAmount: '10,000.00',
    customerName: 'Shiv Hero Honda Service Center',
    orderDate: '30 Apr 2026',
    orderTime: '12: 30 Pm'
})
export default function ActivityHistoryTab() {
    const [datePickerVisible, setDatePickerVisible] = useState(false);
    const [filterVisible, setFilterVisible] = useState(false);
    const [dateRange, setDateRange] = useState("")
    //   const [selectedFilters, setSelectedFilters] = useState<string[]>(['Order']); 

    const renderItemHandler = ({ item }: { item: typeof MOCK_DATA[0] }) => {
        return (
            <View style={styles.card}>
                <View style={styles.avatarPill}>
                    <PackageIcon size={12} color={COLORS.color1E1E1E} /> {/* Scaled from 16 */}
                </View>
                <View style={styles.info}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.distance}>{item.distance}</Text>
                </View>
                <View style={[styles.roleBox, ]}>
                    <Text style={[styles.roleText,styles.pill]}>{item.orderAmount}</Text>
                </View>
                <View style={styles.roleBox}>
                    <Text style={styles.roleText}>{item.customerName}</Text>
                </View>

                <View style={[styles.roleBox, { alignItems: 'flex-end' }]}>
                    <Text style={styles.roleText}>{item.orderDate}
                        <Text style={styles.divider}> | </Text>{item.orderTime}</Text>
                </View>
            </View>
        )
    }
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Activity History</Text>

            <View style={styles.toolbar}>
                <View style={styles.searchBox}>
                    <SearchIcon width={14} height={14} stroke={appTheme.COLORS.color8C8C8C} strokeWidth={2.5} />
                    <TextInput placeholder="Search by Scheme Name" style={styles.searchInput} placeholderTextColor={appTheme.COLORS.color8C8C8C} />
                </View>

                <Pressable style={styles.iconBtn} onPress={() => setFilterVisible(true)}>
                    <FilterIcon height={12} width={12} strokeWidth={1.2} stroke={COLORS.color1E1E1E} />
                    <Text style={styles.iconBtnText}>Filters</Text>
                </Pressable>
                <DateRange setDatePickerVisible={setDatePickerVisible} datePickerVisible={datePickerVisible} onSelectDate={setDateRange} />

            </View>

            <Text style={styles.monthHeader}>November 2025</Text>

            <View style={[styles.container, { marginTop: 5 }]}>
                <FlatList
                    data={MOCK_DATA}
                    renderItem={renderItemHandler}
                    keyExtractor={(item) => item.id}
                />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    },

    title: {
        fontSize: appTheme.SIZES.fontSizeXM,
        fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
        color: appTheme.COLORS.color1E1E1E,
        marginBottom: 18,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: appTheme.COLORS.colorEEEEEE,
    },
    toolbar: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        marginBottom: 18,
        zIndex: 10,
        gap: 12
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        borderRadius: 6, paddingHorizontal: 9, width: 250, height: 29, gap: 6
    },
    searchInput: {
        flex: 1,
        fontSize: appTheme.SIZES.fontSizeS,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
        outlineStyle: 'none'
    } as any,
    iconBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.color1E1E1E, borderRadius: 6, paddingHorizontal: 9, height: 29 },
    iconBtnText: { fontSize: SIZES.fontSizeS, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
    monthHeader: { fontSize: appTheme.SIZES.fontSizeS, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, color: appTheme.COLORS.color1E1E1E, marginBottom: 12 },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderWidth: 1,
        borderColor: COLORS.colorEEEEEE,
        borderRadius: 6,
        backgroundColor: COLORS.colorFFFFFF,
        width: '100%',
        marginVertical: 8,
        // gap: 12
    },
    avatarPill: {
        width: 26, // Scaled from 32
        height: 26, // Scaled from 32
        borderRadius: 4, // Scaled from 16
        backgroundColor: COLORS.colorE1EBF5,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 9, // Scaled from 12
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: SIZES.fontSizeS,
        fontFamily: FONT_FAMILY.ArchivoSemiBold,
        color: COLORS.color1E1E1E,
    },
    distance: {
        fontSize: SIZES.fontSizeXS,
        fontFamily: FONT_FAMILY.archivoRegular,
        color: COLORS.color545454,
    },
    roleBox: {
        flex: 1,
        
    },
    pill: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4, 
    paddingHorizontal: 8, 
    paddingVertical: 5, 
    borderRadius: 30, 
    alignSelf: 'flex-start',
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    // width: 100
  },
    roleText: {
        fontSize: SIZES.fontSizeS,
        fontFamily: FONT_FAMILY.archivoRegular,
        color: COLORS.color545454,
    },
    divider: { marginHorizontal: 2, color: appTheme.COLORS.colorDEDEDE }
})