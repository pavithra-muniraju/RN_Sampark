import FloatingDropdown from "@/components/mobile/FloatingDropdown";
import appTheme from "@/constants/theme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface Props {
  selectedUser: string;
  users: { label: string; value: string }[];
  onSelectUser: (value: string) => void;
}

const CreateScheduleUserCard = ({
  selectedUser,
  users,
  onSelectUser,
}: Props) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Create Schedule For</Text>

      <FloatingDropdown
        label="Select User"
        value={selectedUser}
        options={users}
        onSelect={onSelectUser}
      />
    </View>
  );
};

export default CreateScheduleUserCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EEEEEE",
    marginBottom: 16,
  },

  title: {
    fontSize: 14,
    marginBottom: 12,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
    color: appTheme.COLORS.color1E1E1E,
  },
});