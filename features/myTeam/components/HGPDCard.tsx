import { useState } from "react";
import {
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View
} from "react-native";

import appTheme, { FONT_FAMILY } from "@/constants/theme";
import { dialCall } from "@/features/schedule/ScheduledVisitsScreen";
import { Entypo, FontAwesome } from "@expo/vector-icons";
import { router } from "expo-router";
import StatusBadge from "./StatusBadge";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const HGPDCard = ({ data, role }: any) => {


  const [expanded, setExpanded] = useState(false);

  const team = data?.teamUsers || []; // ✅ from parent

  const handleToggle = () => {
    LayoutAnimation.easeInEaseOut();
    setExpanded(!expanded);
  };

  const renderTeam = (users: any[], level = 0) => {
    return users.map((item: any) => (
      <View key={item.teamCode} style={{ marginLeft: level * 16 }}>

        <View style={styles.childCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.childName}>{item.teamName}</Text>

            <View style={styles.row}>
              <StatusBadge label={item.teamRole} />
            </View>
          </View>

          <View style={styles.right}>
            <TouchableOpacity
              style={styles.callBtn}
              onPress={() => dialCall(item?.mobileNumber)}
            >
              <FontAwesome name="phone" size={16} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/pdsm/(stack)/team-performance/team-performance-screen",
                  params: { from: "team", data: JSON.stringify(item) },
                })
              }
            >
              <Entypo name="chevron-right" size={22} />
            </TouchableOpacity>
          </View>
        </View>

        {/* 🔥 Recursive call */}
        {item.teamUsers?.length > 0 &&
          renderTeam(item.teamUsers, level + 1)}
      </View>
    ));
  };

  const countPDSE = (users: any[]): number => {
    let count = 0;

    users.forEach((user) => {
      if (user.teamRole === "PDSE") {
        count++;
      }

      if (user.teamUsers?.length) {
        count += countPDSE(user.teamUsers);
      }
    });

    return count;
  };

  return (
    <View style={[styles.card, expanded && styles.expandedCard]}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{data.teamName}</Text>

          <View style={styles.row}>
            {/* <StatusBadge label={data.teamRole} role={role}/> */}
            <View style={data.teamRole === 'PDSE' ? styles.badge : styles.pdsmBadge}>
              <Text style={styles.badgeText}>{data.teamRole}</Text>
            </View>
          </View>
        </View>

        <View style={styles.right}>
          <TouchableOpacity style={styles.callBtn} onPress={() => dialCall(data?.mobileNumber)}>
            <FontAwesome name="phone" size={18} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() =>
            router.push({
              pathname: "/pdsm/(stack)/team-performance/team-performance-screen",
              params: { from: "team", data: JSON.stringify(data) },
            })
          }>
            <Entypo name="chevron-small-right" size={22} />
          </TouchableOpacity>
        </View>
      </View>

      {/* DIVIDER */}
      <View style={styles.divider} />

      {/* TEAM LIST */}
      {expanded && (
        <View>
          <Text style={styles.subTitle}>
            {countPDSE(team)} PDSEs report to this user:
          </Text>

          {renderTeam(team)}
        </View>
      )}

      {/* TOGGLE */}
      <TouchableOpacity
        style={styles.toggle}
        onPress={handleToggle}
      >
        <Text style={styles.toggleText}>
          {expanded ? "Hide Team" : "Show Team"}
        </Text>

        <Entypo
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
        />
      </TouchableOpacity>
    </View>
  );
};
export default HGPDCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },

  expandedCard: {
    borderColor: appTheme.COLORS.color1E1E1E,
    borderWidth: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
  },

  name: {
    fontSize: 16,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },

  right: {
    flexDirection: "row",
    alignItems: "center",
  },

  callBtn: {
    backgroundColor: appTheme.COLORS.colorF7F7F7,
    padding: 8,
    borderRadius: 20,
    marginRight: 10,
  },

  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 12,
  },

  subTitle: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 10,
  },

  childCard: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 10,
    padding: 12,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderWidth: 1,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  childName: {
    fontSize: 14,
    fontWeight: "600",
  },

  toggle: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },

  toggleText: {
    fontSize: 14,
    fontWeight: "600",
    marginRight: 5,
  },

  loading: {
    textAlign: "center",
    marginVertical: 10,
  },

  badge: {
    backgroundColor: appTheme.COLORS.colorF5ECE2,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginRight: 10,
  },
  pdsmBadge: {
    backgroundColor: appTheme.COLORS.color868CE0,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginRight: 10,
  },

  badgeText: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: "600",
    color: appTheme.COLORS.color545454,
  },
});