import React from "react";
import {
    Alert,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import appTheme, { FONT_FAMILY } from "@/constants/theme";
import { dialCall } from "@/features/schedule/ScheduledVisitsScreen";
import { showSuccess } from "@/utils/toast";
import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";


type Props = {
    icon: "phone" | "mail";
    label: string;
    value: string;
};

export const openEmail = async (email: string) => {
    const subject = "Hello from my app";
    const body = "This is the email body text";

    const url = `mailto:${email}?subject=${encodeURIComponent(
        subject
    )}&body=${encodeURIComponent(body)}`;

    const supported = await Linking.canOpenURL(url);

    if (supported) {
        await Linking.openURL(url);
    } else {
        Alert.alert("Error", "No email app available on this device.");
    }
};

const ContactRow = ({ icon, label, value }: Props) => {

    const copy = async () => {
        await Clipboard.setStringAsync(value);
        console.log("Copied:", value);
        showSuccess({
            title: "Copied",
            message: "Copied to clipboard",
            position: "top",
        });
    };

    const handlePress = () => {
        if (icon === "phone") {
            dialCall(value);
        }

        if (icon === "mail") {
            openEmail(value);
        }
    };

    return (
        <View style={styles.row}>

            {/* ICON */}
            <TouchableOpacity style={styles.iconBox} onPress={handlePress}>
                <Feather name={icon} size={18} color={appTheme.COLORS.color1E1E1E} />
            </TouchableOpacity>

            {/* TEXT */}
            <View style={styles.textContainer}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.value}>{value}</Text>
            </View>

            {/* COPY */}
            <TouchableOpacity onPress={copy}>
                <Feather name="copy" size={18} color={appTheme.COLORS.color1E1E1E} />
            </TouchableOpacity>

        </View>
    );
};

export default ContactRow;

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
    },

    iconBox: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: "#F4F8FC",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },

    textContainer: {
        flex: 1,
    },

    label: {
        fontSize: 12,
        color: appTheme.COLORS.color545454,
        fontWeight: '400',
        fontFamily: FONT_FAMILY.archivoFont
    },

    value: {
        fontSize: 14,
        fontWeight: "600",
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: FONT_FAMILY.archivoFont,
        marginTop: 2,
    },
});