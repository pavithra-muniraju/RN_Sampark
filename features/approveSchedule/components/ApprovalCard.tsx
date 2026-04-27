import { Entypo } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import appTheme from "@/constants/theme";
import ApprovalIcon from "./ApprovalIcon";
import ApprovalStatusBadge from "./ApprovalStatusBadge";

const ApprovalCard = ({ data, approvals, teamName }: any) => {
  console.log('DATA', data);

  const rawDate = Object.keys(approvals || {})
    .sort((a, b) => a.localeCompare(b))
    .pop();

  const latestDate = rawDate
    ? rawDate.replace(/(\d{1,2})([A-Za-z]+)/, "$1 $2")
    : "";

  const getRoleStyle = (role?: string) => {
    const key = role?.toUpperCase();

  switch (key) {
    case "PDSE":
      return { bg: "#F1E3D3", text: appTheme.COLORS.color545454 };
    case "PDSM":
      return { bg: appTheme.COLORS.colorF5E0FF, text: appTheme.COLORS.color545454};
    case "HGPD":
      return { bg: appTheme.COLORS.colorC4F3FE, text: appTheme.COLORS.color545454 };
    default:
      return { bg: "#F5F5F5", text: appTheme.COLORS.color545454 };
  }
};
  return (
    <View style={styles.card}>

      <View style={styles.row}>
        <ApprovalIcon type={data.type} />

       <View style={{ flex: 1 }}>
  <Text style={styles.title}>{data.title}</Text>

  <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
    <Text style={styles.subtitle}>By {data.name} | </Text>

    <View
      style={[
        styles.role,
        { backgroundColor: getRoleStyle(data.role).bg }
      ]}
    >
      <Text style={{ color: getRoleStyle(data.role).text, fontSize: 12 }}>
        {data?.role}
      </Text>
    </View>
  </View>
</View>

        <Text style={styles.date}>{latestDate || ""}</Text>
      </View>

      <ApprovalStatusBadge status={data.status?.toLowerCase()} />

      <View style={styles.divider} />

      <View style={styles.bottomRow}>

        <Text style={styles.desc}>
          {data.description}{" "}
          <Text style={styles.bold}>{data.month} Schedule</Text>
        </Text>

        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname:
                "/pdsm/(stack)/approve-schedule/schedule-approval-actions-screen",
              params: {
                month: data.month,
                empCode: data.empCode,
                approvals: JSON.stringify(approvals),
                teamName: teamName,
                lastDate: latestDate,
                role: data?.role
              },
            })
          }
        >
          {/* <FontAwesome6 name="arrow-right-to-bracket" size={20} /> */}
          <Entypo name="chevron-small-right" size={22} color={appTheme.COLORS.color1E1E1E} />
        </TouchableOpacity>

      </View>

    </View>
  );
};

export default ApprovalCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 14,
    borderRadius: 16,
    padding: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  subtitle: {
    color: appTheme.COLORS.color545454,
  },
  role: {
    backgroundColor: "#F1E3D3",
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 12,
    overflow: "hidden",
  },
  date: {
    fontSize: 14,
    color: "#555",
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 12,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  desc: {
    color: "#555",
  },
  bold: {
    fontWeight: "600",
  },
});