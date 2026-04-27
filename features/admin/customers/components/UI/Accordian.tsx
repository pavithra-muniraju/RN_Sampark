import appTheme from "@/constants/theme";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { LayoutAnimation, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const ChevronUpIcon = ChevronUp as any;
const ChevronDownIcon = ChevronDown as any;
export default function Section({ title, isOpen, onToggle, children }: any) {
    return (
        <View style={styles.sectionContainer}>
            <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() => {
                    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                    onToggle()
                }}
            >
                <Text style={styles.sectionTitle}>{title}
                    <Text style={{ color: 'red' }}>*</Text>
                </Text>
                {isOpen ? <ChevronUpIcon color={appTheme.COLORS.color1E1E1E} size={18} /> : <ChevronDownIcon color={appTheme.COLORS.color1E1E1E} size={18} />}
            </TouchableOpacity>
            {isOpen && <View style={styles.sectionBody}>{children}</View>}
        </View>
    )
}

const styles = StyleSheet.create({
    sectionContainer: {
        marginHorizontal: 10,
        marginBottom: 12,
        borderRadius: 10,
        // overflow: "auto",
        borderColor: appTheme.COLORS.colorEEEEEE,
        borderWidth: 1,
        backgroundColor: appTheme.COLORS.colorFFFFFF

    },

    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        padding: 10,
    },

    sectionTitle: {
        fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
        fontSize: appTheme.SIZES.fontSizeXM,
        color: appTheme.COLORS.color1E1E1E,
        padding: 5
    },

    sectionBody: {
        paddingHorizontal: 16,
        // borderTopWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
    },
})