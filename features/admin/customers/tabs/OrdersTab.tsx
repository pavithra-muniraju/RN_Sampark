import StatusPill from "@/components/admin/ui/Pill";
import appTheme, { COLORS, FONT_FAMILY, FONT_SIZES, SIZES } from "@/constants/theme";
import { DownloadIcon } from '@assets/images/svg/';
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DateRange from "../../../../components/admin/DateRange";
import FloatingDropdownWeb from "../components/UI/FloatingDropdownWeb";
import PaymentStatusPill from "../components/UI/PaymentStatus";

const ORDER_STATUS = [{
    label: 'Partially Dispatched',
    value: 'Partially Dispatched'
}, {
    label: 'Closed',
    value: 'Closed',

}, {
    label: 'Pending',
    value: 'Pending',
}, {
    label: 'In Draft',
    value: 'In Draft'
}]

const ORDER_DETAILS = [
    {
        "id": 1,
        "orderId": "234-123-345",
        "status": "Partially Dispatched",
        "paymentStatus": "Payment Received",
        "orderValue": 12526,
        "date": "2025-11-30",
        "time": "13:03",
        "action": "View Order"
    },
    {
        "id": 2,
        "orderId": "234-123-345",
        "status": "Closed",
        "paymentStatus": "Payment Received",
        "orderValue": 12526,
        "date": "2025-11-25",
        "time": "12:44",
        "action": "View Order"
    },
    {
        "id": 3,
        "orderId": "234-123-345",
        "status": "Pending",
        "paymentStatus": "Payment Due",
        "orderValue": 12526,
        "date": "2025-11-08",
        "time": "16:56",
        "action": "View Order"
    },
    {
        "id": 4,
        "orderId": 'In Draft for 3 more days',
        "status": "In Draft",
        "paymentStatus": null,
        "orderValue": 12526,
        "date": "2025-11-30",
        "time": "13:03",
        "action": "View Draft"
    },
    {
        "id": 5,
        "orderId": '121-1323-1212',
        "status": "Rejected",
        "paymentStatus": null,
        "orderValue": 12526,
        "date": "2025-11-30",
        "time": "13:03",
        "action": "View Draft"
    }
]
export default function OrdersTab() {

    const [datePickerVisible, setDatePickerVisible] = useState(false);
    const [dateRange, setDateRange] = useState("")
    const [orderStatusVal, setOrderStatusVal] = useState("");

    const renderOrders = ({ item }: { item: typeof ORDER_DETAILS[0] }) => {
        const backgroundColor = (status: string) => {
            if (status == 'Partially Dispatched') return COLORS.colorLightPurple;
            if (status == 'Closed') return COLORS.colorE7FFEE;
            if (status == 'Pending' || status == 'In Draft') return COLORS.colorFFF9E1;
            if (status == 'Rejected') return COLORS.colorFFE2E2;
            return COLORS.colorAC2929;
        }
        const dotColor = (status: string) => {
            if (status == 'Partially Dispatched') return COLORS.color6F76D0;
            if (status == 'Closed') return COLORS.color09AE35;
            if (status == 'Pending' || status == 'In Draft') return COLORS.colorFFE229;
            if (status == 'Rejected') return COLORS.colorAC2929;
            return COLORS.colorAC2929;
        }
        const statusBgColor = (status?: string | null) => {
            if (status == 'Payment Due') return COLORS.colorFFE2E2;
            if (status == 'Payment Received') return COLORS.colorE7FFEE;
        }
        return (
            <View style={styles.activityCard}>
                <View style={styles.activityInfo}>
                    <View style={styles.rowBetween}>
                        {item.orderId ? <Text style={styles.orderIDRow}>{item.orderId}</Text> : <Text style={styles.orderIDRow}>{item.orderId}</Text>}

                        <Text style={styles.orderIDRow}>{item.date} |  {item.time}</Text>
                    </View>
                    <Text style={[styles.stautsRow, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
                        <StatusPill text={item.status} backgroundColor={backgroundColor(item.status)} textColor="black" dotColor={dotColor(item.status)} />
                        {item.paymentStatus && <PaymentStatusPill text={item.paymentStatus} backgroundColor={statusBgColor(item.paymentStatus)} textColor="black" />}
                    </Text>
                    <View style={styles.divider} />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={styles.orderValText}>Order Value <Text style={styles.orderValue}> ₹{item.orderValue}</Text></Text>
                        <TouchableOpacity>
                            <Text style={{
                                textDecorationLine: 'underline',
                                textDecorationStyle: 'solid',
                            }}>View Order</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </View>
        )
    }
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Order History</Text>

            <View style={styles.toolbar}>
                <FloatingDropdownWeb
                    label="Order Status"
                    options={ORDER_STATUS}
                    value={orderStatusVal}
                    onSelect={setOrderStatusVal}
                    usedForWeb={true}
                    customStyles={styles.inputStyles}
                />

                <DateRange setDatePickerVisible={setDatePickerVisible} datePickerVisible={datePickerVisible} onSelectDate={setDateRange} />

                <Pressable style={styles.iconBtn}>
                    <DownloadIcon width={12} height={12} strokeWidth={3} color={appTheme.COLORS.color1E1E1E} />
                    <Text style={styles.iconBtnText}>Download</Text>
                </Pressable>
            </View>

            <Text style={styles.monthHeader}>November 2025</Text>

            <View style={styles.contentRow}>
                <FlatList
                    data={ORDER_DETAILS}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderOrders}
                    contentContainerStyle={{ gap: 12, paddingRight: 0 }}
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
    inputStyles: {
        // width: 250, 
        height: 29,
        gap: 6,
        fontSize: appTheme.SIZES.fontSizeS,
        marginTop: -6,
        width: 250
    },
    iconBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: appTheme.COLORS.color1E1E1E, borderRadius: 6, paddingHorizontal: 9, height: 29 },
    iconBtnText: { fontSize: appTheme.SIZES.fontSizeS, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, color: appTheme.COLORS.color1E1E1E },
    monthHeader: { fontSize: appTheme.SIZES.fontSizeS, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, color: appTheme.COLORS.color1E1E1E, marginBottom: 12 },
    contentRow: { flexDirection: 'row', flex: 1 },
    activityCard: { borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE, borderRadius: 9, padding: 12, flexDirection: 'row', gap: 12, backgroundColor: appTheme.COLORS.colorFFFFFF },
    activityInfo: { flex: 1 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },

    orderIDRow: { fontSize: SIZES.fontSizeS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color1E1E1E, marginBottom: 8 },
    stautsRow: { flex: 1, alignItems: 'center', fontSize: FONT_SIZES.paragraph5, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color8C8C8C, marginBottom: 9, },
    divider: { height: 1, backgroundColor: COLORS.colorEEEEEE, marginVertical: 6 },
    orderValText: { fontSize: SIZES.fontSizeXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, paddingVertical: 6 },
    orderValue: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },

})