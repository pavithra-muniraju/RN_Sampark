import appTheme, { FONT_FAMILY } from "@/constants/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const LastLoginRow = ({
    date,
    status,
}: {
    date: string;
    status: "warning" | "danger";
}) => {
    const dotColor =
        status === "danger" ? "#D32F2F" : "#FBC02D";

    return (
        <View style={styles.container}>
            <View style={[styles.dot, { backgroundColor: dotColor }]}>
                <MaterialCommunityIcons name="exclamation" size={12} color={appTheme.COLORS.colorFFFFFF} />
            </View>

            <Text style={styles.text}>Last Login: {date}</Text>
        </View>
    );
};

export default LastLoginRow;

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
    },

    dot: {
        width: 13,
        height: 13,
        borderRadius: 7,
        marginRight: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },

    text: {
        fontSize: 13,
        fontFamily: FONT_FAMILY.archivoFont,
        color: appTheme.COLORS.color1E1E1E,
    },
});