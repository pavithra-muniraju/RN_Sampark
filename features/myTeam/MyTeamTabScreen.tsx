import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StatusBar,
    StyleSheet,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import HomeHeader from "@/components/mobile/HomeHeader";
import appTheme from "@/constants/theme";
import { useAppSelector } from "@/hooks";
import { useFetchPdsmTeamMutation } from "@/services/fetchPdsmTeam";
import { router } from "expo-router";
import SectionHeader from "./components/SectionHeader";
import TeamCard from "./components/TeamCard";


const teamData = [
    {
        id: "1",
        name: "Surya Sharma",
        role: "PDSE",
        lastLogin: "3 Jan",
        status: "warning",
    },
    {
        id: "2",
        name: "Ankit Verma",
        role: "PDSE",
        lastLogin: "11 Dec’25",
        status: "danger",
    },
];


interface TeamMember {
    teamCode: string | null;
    teamName: string | null;
    teamRole: string;
}


const MyTeamTabScreen = () => {
    const [team, setTeam] = useState<TeamMember[]>([]);
    const [fetchPdsmTeam, { isLoading }] = useFetchPdsmTeamMutation();
    const user = useAppSelector((state) => state.auth.user);
    const getTeam = async () => {
        try {
            const res = await fetchPdsmTeam({
                userCode: user?.user_code,
                role: user?.role,
                fetchType: "child",
            }).unwrap();

            if (res?.success) {
                setTeam(res.teamUsers || []);
                console.log('TEAM--', JSON.stringify(res.teamUsers, null, 2))
            }
        } catch (error) {
            console.log("TEAM ERROR:", error);
        }
    };




    useEffect(() => {
        getTeam();
    }, [])
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" translucent />

            <HomeHeader
                onSearchPress={() => {

                    router.push("/pdse/(stack)/customer-search/customer-search-screen");
                }}
                onProfilePress={() => router.push("/pdse/(stack)/user-profile/user-profile-screen")}
                showCartIcon
            />

            <View style={styles.content}>
                <SectionHeader title="My Team" />
                {isLoading ?
                    <View style={styles.emptyContainer}>
                        <ActivityIndicator size="large" color="#000" />
                    </View>
                    :
                    <FlatList
                        data={team}
                        keyExtractor={(item) => item.teamCode}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <TeamCard data={item} role={user?.role} />
                        )}
                    />
                }
            </View>
        </SafeAreaView>
    );
};

export default MyTeamTabScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: appTheme.COLORS.colorF4F8FC,
    },
    emptyContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 120,
    },
    content: {
        paddingHorizontal: 20,
        marginTop: 10,
    },
});