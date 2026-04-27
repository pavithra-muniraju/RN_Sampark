import { getRole } from "@/services/authStorage.native";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CreateScheduleHeader from "./components/CreateScheduleHeader";
import CreateScheduleMonthCard from "./components/CreateScheduleMonthCard";
import CreateScheduleUserCard from "./components/CreateScheduleUserCard";



const getMonths = () => {
  const now = new Date();
  return [0, 1].map((offset) => {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    return d.toLocaleString("en-US", { month: "long" });
  });
};

const MONTHS = getMonths();

interface TeamMember {
  teamCode: string;
  teamName: string;
  teamRole: string;
}

const CreateScheduleScreen = () => {

  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const { selectedUser: selectedUserParam, team } = useLocalSearchParams();

  const parsedTeam: TeamMember[] = team ? JSON.parse(team as string) : [];
  const parsedUser: TeamMember | null = selectedUserParam
    ? JSON.parse(selectedUserParam as string)
    : null;

    console.log('PARSED USER--',parsedUser);
    

  const USERS = parsedTeam.map(user => ({
    label:
      user.teamRole === "(Me)"
        ? `${user.teamName} (Me)`
        : user.teamName,
    value: user.teamCode ?? "",
  }));

  const [selectedUser, setSelectedUser] = useState(parsedUser?.teamCode ?? "");
  const handleMonthPress = async(month: string) => {
    setSelectedMonth(month);
    const selectedUserObj = USERS.find(
      (user) => user.value === selectedUser
    );

      const selectedUserData = parsedTeam.find(
    (user) => user.teamCode === selectedUser
  );
const actualRole = await getRole();
    router.push({
      pathname: "/pdsm/(stack)/create-schedule/schedule-calendar-screen",
      params: {
        month,
        selectedUser,
        selectedUserName: selectedUserObj?.label ?? "",
        role: selectedUserData?.teamRole === '(Me)' ? actualRole : selectedUserData?.teamRole,
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <CreateScheduleHeader title="Create Schedule" />

      <View style={styles.content}>
        <CreateScheduleUserCard
          selectedUser={selectedUser}
          users={USERS}
          onSelectUser={setSelectedUser}
        />

        <CreateScheduleMonthCard
          months={MONTHS}
          selectedMonth={selectedMonth}
          onMonthPress={handleMonthPress}
        />
      </View>
    </SafeAreaView>
  );
};

export default CreateScheduleScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6F8",
  },

  content: {
    paddingHorizontal: 16,
    marginTop: 10,
  },
});