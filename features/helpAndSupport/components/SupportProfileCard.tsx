import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

const SupportProfileCard = ({ user }: any) => {
    return (
        <View style={styles.card}>
            <Image
                source={
                    user?.image
                        ? user.image
                        : require("../../../assets/images/user.jpg")
                }
                style={styles.avatar}
            />

            <Text style={styles.name}>{user.name}</Text>

            <View style={styles.badge}>
                <Text style={styles.badgeText}>SUPPORT</Text>
            </View>
        </View>
    );
};

export default SupportProfileCard;

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        alignItems: "center",
        padding: 20,
        marginHorizontal: 20,
        marginTop: 10,
        elevation: 3,
    },

    avatar: {
        width: 70,
        height: 70,
        borderRadius: 35,
        marginBottom: 10,
    },

    name: {
        fontSize: 20,
        fontWeight: "600",
        marginBottom: 6,
    },

    badge: {
        backgroundColor: "#E9EEF5",
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 8,
    },

    badgeText: {
        fontSize: 12,
        fontWeight: "500",
    },
});