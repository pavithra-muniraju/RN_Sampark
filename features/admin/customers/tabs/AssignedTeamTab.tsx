import { User } from "@/assets/images/svg";
import appTheme from "@/constants/theme";
import { StyleSheet, Text, View } from "react-native";
const data = [
    { label: 'Venkataramana B', color: appTheme.COLORS.colorFFEFE0 },
    { label: 'MSR-500275', color: appTheme.COLORS.colorF5E0FF },
    { label: 'Shri Dhaneshwari Auto Agencies', color: appTheme.COLORS.colorC4F3FE },
];
export default function AssignedTeam() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Assigned Customers</Text>


            <View style={styles.table}>
                {/* Header */}
                {/* <View style={styles.headerRow}>
                    <Text style={styles.headerText}>PDSE</Text>
                    <Text style={styles.headerText}>PDSE</Text>
                    <Text style={[styles.headerText, styles.noRightBorder]}>PDSE</Text>
                </View> */}
                <View style={styles.headerRow}>
                    {data.map((_, index) => (
                        <Text key={index} style={[styles.headerText, index === data.length - 1 && styles.noRightBorder, // remove border for last column
                            ]}>
                            PDSE
                        </Text>
                    ))}
                </View>

                {/* Data Row */}
                <View style={styles.dataRow}>
                    {data.map((item, index) => (
                        <View key={index} style={[styles.cell, index === data.length - 1 && styles.noRightBorder, // remove border for last column
                        ]}>
                            <View style={[styles.userIcon, { backgroundColor: item.color }]}>
                                <User width={12} height={12} fill={appTheme.COLORS.color1E1E1E} />

                            </View>
                            <View>
                                <Text style={styles.cellText} numberOfLines={1} ellipsizeMode="tail">
                                    {item.label}
                                </Text>
                            </View>
                            {/* <View style={styles.circle} />
            <Text style={styles.cellText}>{item.label}</Text> */}
                        </View>
                    ))}
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    
    title: { 
        fontSize: appTheme.SIZES.fontSizeXM, 
        fontFamily: appTheme.FONT_FAMILY.ArchivoBold, 
        color: appTheme.COLORS.color1E1E1E, 
        marginBottom: 18,
        paddingBottom: 12,
    borderBottomWidth: 1, 
    borderBottomColor: appTheme.COLORS.colorEEEEEE, },

    table: {
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        borderRadius: 10
    },
    headerRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
    },
    headerText: {
        flex: 1,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
        fontSize: appTheme.FONT_SIZES.paragraph2,
        paddingHorizontal: 18,
        paddingTop: 16,
        paddingBottom: 12,
        borderRightWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
    },
    dataRow: {
        flexDirection: 'row',
        // padding: 18,
    },
    cell: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        padding: 14,
        borderRightWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
    },
    userIcon:
    {
        width: 25,
        height: 25,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    cellText: {
        justifyContent: "center",
        alignItems: "center",
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
        fontSize: appTheme.SIZES.fontSizeXM,
        color: appTheme.COLORS.color1E1E1E,
        marginLeft: 10,
        flex: 1
    },
    noRightBorder: {
        borderRightWidth: 0, // removes right border
    },
});