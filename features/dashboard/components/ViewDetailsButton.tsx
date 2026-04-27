import appTheme, { FONT_FAMILY } from "@/constants/theme";
import { StyleSheet, Text, TouchableOpacity } from "react-native";


export default function ViewDetailsButton({ onPress, text }: Readonly<{ onPress: () => void, text?: string }>) {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <Text style={styles.text}>{text ?? "View Details"}</Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        borderBottomWidth: 1,
        borderColor: appTheme.COLORS.color1E1E1E,
    },
    text: {
        fontSize: 12,
        fontWeight: '400',
        fontFamily: FONT_FAMILY.archivoFont,
        color: appTheme.COLORS.color1E1E1E,
    },
})