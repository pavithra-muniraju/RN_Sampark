import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";


import appTheme, { FONT_FAMILY } from "@/constants/theme";

import { dialCall } from "@/features/schedule/ScheduledVisitsScreen";
import { Entypo, FontAwesome } from "@expo/vector-icons";
import { router } from "expo-router";
import StatusBadge from "./StatusBadge";

const PDSMCard = ({ data }: any) => {
    console.log('CARD DATA-->', data);

    return (
        <TouchableOpacity style={styles.card} onPress={() => router.push({
            pathname: "/pdsm/(stack)/team-performance/team-performance-screen",
            params: { from: "team", data: JSON.stringify(data) },
        })}>
            {/* LEFT CONTENT */}
            <View style={styles.left}>
                <Text style={styles.name}>{data?.teamName}</Text>

                <View style={styles.row}>
                    <StatusBadge label={data?.teamRole} />

                    {/* <LastLoginRow
                        date={data.lastLogin}
                        status={data.status}
                    /> */}
                </View>
            </View>

            {/* RIGHT ICONS */}
            <View style={styles.right}>
                <TouchableOpacity style={styles.callBtn} onPress={() => dialCall(data?.mobileNumber)}>
                    <FontAwesome name={'phone'} size={18} color={appTheme.COLORS.color1E1E1E} />
                </TouchableOpacity>
                <Entypo name="chevron-small-right" size={22} color={appTheme.COLORS.color1E1E1E} />
            </View>
        </TouchableOpacity>
    );
};

export default PDSMCard;

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",

        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },

    left: {
        flex: 1,
    },

    name: {
        fontSize: 16,
        fontFamily: FONT_FAMILY.archivoFont,
        fontWeight: "700",
        color: appTheme.COLORS.color1E1E1E,
        marginBottom: 6,
    },

    row: {
        flexDirection: "row",
        alignItems: "center",
    },

    right: {
        flexDirection: "row",
        alignItems: "center",
    },

    callBtn: {
        backgroundColor: appTheme.COLORS.colorF7F7F7,
        padding: 8,
        borderRadius: 20,
        marginRight: 10,
    },
});