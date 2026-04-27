import CustomButton from '@/components/admin/ui/CustomButton';
import Pill from "@/components/admin/ui/Pill";
import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { Phone, User } from '@assets/images/svg';
import { Image, StyleSheet, Text, View } from 'react-native';

interface ProfileHeaderProps {
    customerId: string;
    name: string;
    role: string;
    phNo: string;
    location: string;
    status: string;
    showEditButton?: boolean; // 👉 NEW: Optional prop to control button visibility
}

export default function ProfileHeader({
    customerId,
    name,
    role,
    phNo,
    location,
    status,
    showEditButton = true // 👉 NEW: Defaults to true so it works normally everywhere else
}: ProfileHeaderProps) {
    return (
        <View style={styles.container}>
            <View style={styles.leftSection}>
                <View style={styles.avatar}>
                    <User width={18} height={18} fill={COLORS.color1E1E1E} />
                </View>
                <View style={styles.infoBox}>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.role}>Role: {role}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.statsBox}>
                    <View style={styles.phoneIconBox}>
                        <Phone
                            width={10}
                            height={10}
                            fill={COLORS.color1E1E1E}
                        />
                    </View>
                    <View>
                        <Text style={styles.phone}>{phNo}</Text>
                    </View>

                    <View style={styles.smalldivider} />
                    <Pill
                        text={status}
                        backgroundColor={COLORS.colorE7FFEE}
                        textColor={COLORS.color1E1E1E}
                        dotColor={COLORS.color09AE35}
                    />
                    <View style={styles.smalldivider} />
                    <View style={styles.phoneIconBox}>
                        <Image
                            source={require("../../../../assets/images/map.png")}
                            style={styles.distanceIcon}
                        />
                    </View>

                    {/* <Text style={[styles.phone, { marginTop: 0 }]}>{location}</Text> */}

                </View>
            </View>

            {/* 👉 NEW: Conditionally render the button */}
            {showEditButton && (
                <CustomButton
                    title="Edit Profile"
                    onPress={() => {}}
                    // onPress={() => router.push(`/Teams/User/edit/${customerId}`)}
                />
            )}
        </View>
    );
}

// ... (keep all your existing styles the exact same)

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.colorFFFFFF,
        padding: 18, // Scaled from 24
        borderRadius: 6, // Scaled from 8
        marginBottom: 9, // Scaled from 12
    },
    leftSection: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 18, // Scaled from 24
    },
    avatar: {
        width: 47, // Scaled from 64
        height: 47, // Scaled from 64
        borderRadius: 24, // Scaled from 32
        backgroundColor: COLORS.colorEBFFF1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoBox: {
        gap: 3, // Scaled from 4
    },


    name: {
        fontSize: SIZES.fontSizeXM,
        fontFamily: FONT_FAMILY.ArchivoBold,
        color: COLORS.color1E1E1E,
    },

    role: {
        fontSize: SIZES.fontSizeXS,
        fontFamily: FONT_FAMILY.archivoRegular,
        color: COLORS.color545454,
    },
    divider: {
        width: 1,
        height: 40, // Scaled from 40
        backgroundColor: COLORS.colorEEEEEE,
        marginHorizontal: 6, // Scaled from 8
    },
    smalldivider: {
        width: 1,
        height: 20, // Scaled from 40
        backgroundColor: COLORS.colorEEEEEE,
        marginHorizontal: 6, // Scaled from 8
        marginTop: 3
    },
    statsBox: {
        gap: 12, // Scaled from 8
        // alignItems: 'flex-start',
        flexDirection: 'row',
    },


    phoneIconBox: { width: 25, height: 25, borderRadius: 20, backgroundColor: COLORS.colorF4F8FC, justifyContent: 'center', alignItems: 'center' },
    phone: {
        color: COLORS.color545454,
        fontFamily: FONT_FAMILY.archivoRegular,
        marginTop: 5
    },
    distanceIcon: {
        width: 16,
        height:16,
        // marginRight: 3,
    },
});