import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Divider } from "react-native-paper";

type Props = {
    visible: boolean;
    onClose: () => void;
    onTypeSearch?: () => void;
    onScanAgain?: () => void;
};

export const ScanFailed = ({
    visible,
    onClose,
    onTypeSearch,
    onScanAgain,
}: Props) => {
    return (
        <EmptyModalComponent visible={visible} onClose={onClose}>
            <View style={styles.container}>
                {/* Icon */}
                <View style={styles.iconWrapper}>
                    <Ionicons name="alert-circle" size={32} color="#AC2929" />
                </View>

                {/* Title */}
                <Text style={styles.title}>Can’t Scan the Code</Text>

                {/* Description */}
                <Text style={styles.description}>
                    Try adjusting your camera, or search the product manually.
                </Text>
                <Divider
                    bold
                    style={styles.divider}
                />


                {/* Buttons */}
                <View style={styles.buttonRow}>
                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={onTypeSearch}
                    >
                        <Text style={styles.secondaryText}>Type to search</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={onScanAgain}
                    >
                        <Text style={styles.primaryText}>Scan Again</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </EmptyModalComponent>
    );
};

const FONT = "Archivo-VariableFont_wdth-wght";

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        paddingVertical: 32,
    },

    iconWrapper: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: "#FDECEC",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
    },

    title: {
        fontFamily: FONT,
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
        marginBottom: 8,
    },

    description: {
        fontFamily: FONT,
        fontSize: 16,
        fontWeight: "400",
        color: "#545454",
        textAlign: "center",
        lineHeight: 22,
        marginTop: 4
    },

    buttonRow: {
        flexDirection: "row",
        gap: 12,
        paddingHorizontal: 20
    },

    secondaryButton: {
        borderWidth: 1,
        borderColor: "#000",
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 12,
        flex:1
    },

    secondaryText: {
        fontFamily: FONT,
        fontSize: 14,
        fontWeight: "500",
        color: "#000",
        textAlign: 'center'
    },

    primaryButton: {
        backgroundColor: "#000",
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        flex:1
    },

    primaryText: {
        fontFamily: FONT,
        fontSize: 14,
        fontWeight: "600",
        color: "#FFF",
        textAlign: 'center'
    },

    divider: {
        width: "100%",
        marginVertical: 24,
        backgroundColor: "#E0E0E0",
    },

});

