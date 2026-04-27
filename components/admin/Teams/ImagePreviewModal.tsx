import { COLORS } from "@/constants/theme";
import { X } from 'lucide-react-native';
import { Image, Pressable, StyleSheet, View } from "react-native";
import BaseModal from "../ui/BaseModal";
const XIcon = X as any;
interface ImagePreviewModalProps {
    visible: boolean;
    onClose: () => void;
    imageUrl: string;
}
export default function ImagePreviewModal({ visible, onClose, imageUrl }: ImagePreviewModalProps) {
    return (
        <BaseModal visible={visible} onClose={onClose}>
            <View style={styles.container}>
                <Image source={require("../../../assets/images/user.jpg")} style={styles.container} />
                {/* <Image source={{ uri: imageUrl }} style={styles.container} /> */}
                <Pressable onPress={onClose} style={styles.closeBtn}>
                    <XIcon size={12} color={COLORS.color1E1E1E} /> {/* Scaled from 16 */}
                </Pressable>
            </View>

        </BaseModal>

    )
}

const styles = StyleSheet.create({
    container: {
        padding: 40, // Scaled from 40
        borderRadius: 12, // Scaled from 16
        alignItems: 'center',
        width: 400, // Scaled from 400
        gap: 16, // Scaled from 16
        flexDirection: 'row',
        justifyContent: 'center',
    },
    closeBtn: {
        padding: 4,
        backgroundColor: COLORS.colorF4F8FC,
        borderRadius: 15,
        top: -150
    },

})