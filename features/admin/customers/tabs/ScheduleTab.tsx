import appTheme, { COLORS, FONT_FAMILY, SIZES } from "@/constants/theme";
import { User, } from 'lucide-react-native';
import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import DateRange from "../../../../components/admin/DateRange";

const UserIcon = User as any;
const MOCK_DATA = Array(6).fill(
    {
        id: '4',
        name: 'Ashu Kumar',
        designation: 'PDSE',
        fromDate: '04 Feb 2026',
        toDate: '04 Feb 2026',
        fromTime: '12:32 PM',
        toTime: '1:00 PM'
    },
);


export default function ScheduleTab() {
    const [datePickerVisible, setDatePickerVisible] = useState(false);
    const [dateRange, setDateRange] = useState("");
    const renderItemHandler = ({ item }: { item: typeof MOCK_DATA[0] }) => {
        return (
            <View style={styles.card}>
                <View style={styles.avatarPill}>
                    <UserIcon size={12} color={COLORS.color1E1E1E} fill={COLORS.color1E1E1E} /> {/* Scaled from 16 */}
                </View>
                <View style={styles.info}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.designation}>Designation : {item.designation}</Text>
                </View>
                <View style={styles.roleBox}>
                    <Text style={styles.roleText}>{item.fromDate} - {item.toDate}</Text>
                </View>
                <View style={styles.roleBox}>
                    <Text style={styles.roleText}>{item.fromTime} - {item.toTime}</Text>
                </View>
            </View>
        )
    }
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Schedule</Text>

            <DateRange setDatePickerVisible={setDatePickerVisible} datePickerVisible={datePickerVisible} onSelectDate={setDateRange} />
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
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12, 
        borderWidth: 1,
        borderColor: COLORS.colorEEEEEE,
        borderRadius: 6, 
        backgroundColor: COLORS.colorFFFFFF,
        width: '80%',
        marginVertical: 8
    },
    avatarPill: {
        width: 26, // Scaled from 32
        height: 26, // Scaled from 32
        borderRadius: 12, // Scaled from 16
        backgroundColor: COLORS.colorDAFDD2,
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


    designation: {
        fontSize: SIZES.fontSizeXS,
        fontFamily: FONT_FAMILY.archivoRegular,
        color: COLORS.color545454,
    },
    roleBox: {
        flex: 1,
    },
    roleText: {
        fontSize: SIZES.fontSizeS,
        fontFamily: FONT_FAMILY.archivoRegular,
        color: COLORS.color545454,
    },
})