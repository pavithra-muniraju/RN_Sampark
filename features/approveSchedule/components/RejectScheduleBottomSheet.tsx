import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import appTheme from "@/constants/theme";

interface RejectScheduleBottomSheetProps {
    visible: boolean;
    onCancel: () => void;
    onReject: (reason: string) => void;
}

const RejectScheduleBottomSheet = ({
    visible,
    onCancel,
    onReject,
}: RejectScheduleBottomSheetProps) => {

    const [reason, setReason] = useState("");

    return (
        <EmptyModalComponent visible={visible} onClose={onCancel}>
                <View style={styles.sheet}>

                    {/* ICON */}
                    <View style={styles.rejectIconBox}>
                        <Feather name="alert-circle" size={28} color="#B42318" />
                    </View>

                    {/* TITLE */}
                    <Text style={styles.title}>Reject Request</Text>

                    {/* DESCRIPTION */}
                    <Text style={styles.subTitle}>
                        Are you sure you want to reject this schedule?
                        Give the rejection reason to proceed
                    </Text>

                    {/* TEXT AREA */}
                    <TextInput
                        value={reason}
                        onChangeText={setReason}
                        placeholder="Type here (max 256 characters allowed)"
                        style={styles.input}
                        multiline
                        maxLength={256}
                    />

                    <View style={styles.buttonsWrapper}>
                        <View style={styles.divider} />

                        <View style={styles.buttonsContainer}>

                            <TouchableOpacity
                                style={styles.primaryButton}
                                onPress={() => onReject(reason)}
                            >
                                <Text style={styles.primaryButtonText}>
                                    Reject Request
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.outlineButton}
                                onPress={onCancel}
                            >
                                <Text style={styles.outlineButtonText}>Cancel</Text>
                            </TouchableOpacity>

                        </View>

                    </View>

                </View>
        </EmptyModalComponent>
    );
};

export default RejectScheduleBottomSheet;

const styles = StyleSheet.create({

    sheet: {
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingVertical: 24,
        alignItems: "center",
    },

    successIconBox: {
        height: 56,
        width: 56,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#D1FADF",
    },

    rejectIconBox: {
        height: 56,
        width: 56,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FEE4E2",
    },

    title: {
        fontSize: 18,
        fontWeight: "600",
        marginTop: 18,
        color: appTheme.COLORS.color1E1E1E,
    },

    subTitle: {
        fontSize: 14,
        color: appTheme.COLORS.color545454,
        textAlign: "center",
        marginTop: 6,
        paddingHorizontal: 30,
        lineHeight: 20,
    },

    input: {
        marginTop: 18,
        width: "85%",
        minHeight: 90,
        borderWidth: 1,
        borderColor: "#E5E5E5",
        borderRadius: 10,
        padding: 12,
        textAlignVertical: "top",
    },

    buttonsWrapper: {
        width: "100%",
        marginTop: 20,
    },

    divider: {
        height: 1,
        backgroundColor: "#EEEEEE",
    },

    buttonsContainer: {
        paddingHorizontal: 20,
        marginTop: 20,
        gap: 12,
    },

    primaryButton: {
        backgroundColor: appTheme.COLORS.color1E1E1E,
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: "center",
    },

    primaryButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "600",
    },

    outlineButton: {
        borderWidth: 1,
        borderColor: appTheme.COLORS.color1E1E1E,
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: "center",
    },

    outlineButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: appTheme.COLORS.color1E1E1E,
    },
});