import { MaterialIcons } from "@expo/vector-icons";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import appTheme from "../../../constants/theme";
import { EmptyModalComponent } from "../EmptyModalComponent";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface ForgetPasswordBottomSheetProps {
    visible: boolean;
    onCancel: () => void;
    onDone: () => void;
}

/* -------------------------------------------------------------------------- */

const ForgetPasswordBottomSheet = ({
    visible,
    onCancel,
    onDone,
}: ForgetPasswordBottomSheetProps) => {
    return (
            <EmptyModalComponent visible={visible} onClose={()=> null} scrollEnabled>
            <View style={styles.sheet}>

                <View style={styles.lockIcon}>
                    <MaterialIcons name="lock-outline" size={32} color={appTheme.COLORS.color1E1E1E} />
                </View>

                <Text style={styles.title}>Reset Password</Text>
                <Text style={styles.subTitle}>To change your password, raise a ticket to <Text style={styles.email}>parts.l1@heromotocorp.com</Text>.</Text>

                <View style={styles.buttonsContainer}>
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={onDone}
                    >
                        <Text style={styles.primaryButtonText}>Raise Ticket</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.outlineButton}
                        onPress={onCancel}
                    >
                        <Text style={styles.outlineButtonText}>
                            Cancel
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
            </EmptyModalComponent>
    );
};

export default ForgetPasswordBottomSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
    modal: {
        justifyContent: "flex-end",
        margin: 0,
    },

    sheet: {
        // width: "100%",
        // maxHeight: "70%",
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        shadowColor: appTheme.COLORS.color000000,
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 12,
        paddingVertical: 20,
        alignItems: 'center'
    },
    lockIcon: {
        height: 56,
        width: 56,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: appTheme.COLORS.colorEBF1F6,
    },
    title: {
        fontSize: 16,
        fontWeight: "600",
        color: appTheme.COLORS.color1E1E1E,
        textAlign: "center",
        marginTop: 20,
    },

    subTitle: {
        fontSize: 14,
        color: appTheme.COLORS.color545454,
        // marginBottom: 40,
        textAlign: "center",
        marginTop: 5,
    },

    email:{
 textDecorationLine: 'underline',
    textDecorationStyle: 'solid',
    },

    buttonsContainer: {
        width: '100%',
        borderTopColor: appTheme.COLORS.colorEEEEEE,
        borderTopWidth: 1, 
        paddingHorizontal: 20,
        marginTop: 20,
    },

    outlineButton: {
        borderWidth: 1,
        borderColor: appTheme.COLORS.color1E1E1E,
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: "center",
        width: "100%",
        alignSelf: 'center',
        marginTop: 15,
    },

    outlineButtonText: {
        fontSize: 18,
        fontWeight: "700",
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: "Archivo-VariableFont_wdth-wght",
    },

    primaryButton: {
        backgroundColor: appTheme.COLORS.color1E1E1E,
        borderRadius: 10,
        paddingVertical: 14,
        width: "100%",
        alignItems: "center",
        marginTop: 20,
    },

    primaryButtonText: {
        color: appTheme.COLORS.colorFFFFFF,
        fontSize: 14,
        fontWeight: "600",
    },

    errorIcon: {
        width: 56,
        height: 56,
        marginBottom: 20,
    },
});

