import appTheme, { FONT_FAMILY } from "@/constants/theme";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, StatusBar, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import HelpSupportHeader from "./components/HelpSupportHeader";
import SupportContactCard from "./components/SupportContactCard";
import SupportProfileCard from "./components/SupportProfileCard";

const HelpAndSupportDetailsScreen = () => {
    const { user } = useLocalSearchParams();

    const parsedUser = user ? JSON.parse(user as string) : null;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" translucent />

            <HelpSupportHeader title="Help & Support" />

           
     <Text style={styles.title}>Contact us</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
            
                <SupportProfileCard user={parsedUser} />

                <SupportContactCard
                    phone={parsedUser.phoneNumber}
                    email={parsedUser.email}
                />
            </ScrollView>
        </SafeAreaView>
    );
};

export default HelpAndSupportDetailsScreen;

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
        paddingHorizontal: 20,
         marginTop: 18,
    },
});