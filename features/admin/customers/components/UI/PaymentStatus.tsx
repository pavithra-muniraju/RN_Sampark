import appTheme from "@/constants/theme";
import { AlertCircle, CheckCircle2 } from 'lucide-react-native';
import { StyleSheet, Text, View } from "react-native";
const AlertCircleIcon = AlertCircle as any;
const CheckCircle2Icon = CheckCircle2 as any;
export default function PaymentStatusPill({ text, backgroundColor, textColor }: any) {
    return (
        <View style={[styles.pill, { backgroundColor,left: 10, top: 4 }]}>
            {text == 'Payment Due' ? (
                <View style={[styles.warningIconBg,{ backgroundColor: appTheme.COLORS.colorAC2929 }] }>
                    <AlertCircleIcon size={28} color={appTheme.COLORS.colorFFFFFF} strokeWidth={1.5}/> {/* Scaled from 24 */}
                </View>
            ) : (
                <View style={[styles.warningIconBg, { backgroundColor: appTheme.COLORS.color09AE35 }]}>
                    <CheckCircle2Icon size={28} color={appTheme.COLORS.colorFFFFFF} strokeWidth={1.5} />
                </View>
            )}
            {/* {dotColor && <View style={[styles.pillDot, { backgroundColor: dotColor }]} />} */}
            <Text style={[styles.pillText, { color: textColor }]}>{text}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    pill: {
        flex:1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 30,
        alignSelf: 'flex-start',
        alignContent: 'center'
    },
    pillText: {
        fontSize: appTheme.SIZES.fontSizeXS,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    },
    warningIconBg: {
        width: 14, // Scaled from 48
        height: 14, // Scaled from 48
        borderRadius: 8, // Scaled from 8
        backgroundColor: appTheme.COLORS.colorFFE2E2,
        justifyContent: 'center',
        alignItems: 'center',
        // marginBottom: 6, // Scaled from 8
    },
})