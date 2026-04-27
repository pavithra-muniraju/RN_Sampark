import { router } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import appTheme, { FONT_FAMILY } from "@/constants/theme";
import { getPdseCode } from "@/services/authStorage.native";
import { useFetchHelpSupportInfoMutation } from "@/services/helpSupportApi";
import HelpSupportHeader from "./components/HelpSupportHeader";
import SupportCard from "./components/SupportCard";



type SupportUser = {
    name: string;
    email: string,
    phoneNumber: string;
};

const HelpAndSupportScreen = () => {
    const [supportUsers, setSupportUsers] = useState<SupportUser[]>([]);
    const [fetchHelpSupportInfo] =
        useFetchHelpSupportInfoMutation();


    const getHelpSupportInfo = async () => {
        const now = new Date();
        try {
            const response = await fetchHelpSupportInfo({
                userCode: await getPdseCode(),
                year: now.getFullYear(),
                month: now.getMonth() + 1,
            }).unwrap();

            if (response?.success) {
                setSupportUsers(response.data);
            }

        } catch (error) {
            console.log("Help Support Error:", error);
        }
    };

    useEffect(() => {
        getHelpSupportInfo();
    }, [])

    
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" translucent />

            <HelpSupportHeader title="Help & Support" />

            <View style={styles.listContainer}>
                <Text style={styles.title}>Contact us</Text>
                <FlatList
                    data={supportUsers}
                    keyExtractor={(item) => item.phoneNumber}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <SupportCard
                            data={{
                                name: item.name,
                                phone: item.phoneNumber,
                                email: item.email,
                                role: "SUPPORT",
                                image: require("../../assets/images/user.jpg"),
                            }}
                            onPress={() =>
                                router.push({
                                    pathname: "pdsm/(stack)/help-support/help-support-details-screen",
                                    params: { user: JSON.stringify(item) },
                                })
                            }
                        />
                    )}
                />
            </View>
        </SafeAreaView>
    );
};

export default HelpAndSupportScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: appTheme.COLORS.colorF4F8FC,
    },

    title: {
        color: appTheme.COLORS.color1E1E1E,
        fontSize: 15,
        fontFamily: FONT_FAMILY.archivoFont,
        fontWeight: '700',
        marginTop: 18,
        marginBottom: 10,
    },

    listContainer: {
        paddingHorizontal: 20,
        marginTop: 10,
    },
});