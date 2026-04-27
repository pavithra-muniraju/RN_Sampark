
import { dialCall } from "@/features/schedule/ScheduledVisitsScreen";
import React, { useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
} from "react-native";
import appTheme from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

interface InfoRowProps {
  label: string;
  value: string;
  valueStyle?: TextStyle;
}

interface Props {
  data: any,
  onNavigateMap: () => void;
}

/* -------------------------------------------------------------------------- */
/*                               PROFILE TAB                                  */
/* -------------------------------------------------------------------------- */

const ProfileTab = ({ data, onNavigateMap }: Props) => {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (!data) return;
    console.log('DATA2-', data);

    try {
      setProfile(data);
    } catch (error) {
      console.error("Invalid profile data", error);
    }
  }, [data]);


  return (
    <View style={styles.container}>
      {/* CONTACT DETAILS */}
      <Text style={styles.sectionTitle}>Contact Details</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.contactValue}>
            {!profile?.addressLine1 &&
              !profile?.addressLine2 &&
              !profile?.city &&
              !profile?.district &&
              !profile?.state &&
              !profile?.pincode ? (
              "No Address Available"
            ) : (
              <>
                {profile?.addressLine1 ? `${profile.addressLine1}, ` : ""}
                {profile?.addressLine2 ? `${profile.addressLine2}, ` : ""}
                {profile?.city ? profile.city : ""}
                {profile?.city &&
                  (profile?.district || profile?.state || profile?.pincode)
                  ? "\n"
                  : ""}
                {profile?.district ? `${profile.district}, ` : ""}
                {profile?.state ? `${profile.state}, ` : ""}
                {profile?.pincode ? profile.pincode : ""}
              </>
            )}
          </Text>

          <TouchableOpacity style={styles.iconCircle} onPress={onNavigateMap}>
            <Image
              source={require("../../assets/images/map.png")}
              style={styles.icon}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.seperator} />
        <View style={[styles.row, { marginTop: 14 }]}>
          {profile?.contact ?
            <Text style={styles.contactValue}>+91 {profile?.contact}</Text> :
            <Text style={styles.contactValue}>No Contact Available</Text>
          }
          <TouchableOpacity style={styles.iconCircle} onPress={() => (profile?.contact || profile?.contact?.mobile) ? dialCall(profile?.contact?.mobile || profile?.contact) : null}>
            <Image
              source={require("../../assets/images/phone.png")}
              style={styles.icon}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* GENERAL DETAILS */}
      <Text style={styles.sectionTitle}>General Details</Text>

      <View style={styles.card}>
        <Text style={styles.subSection}>Outlet Details</Text>

        <InfoRow label="Outlet Name" value={profile?.name} />
        {/* <InfoRow
          label="Outlet Status"
          value="Active"
          valueStyle={styles.activeStatus}
        /> */}
        {/* Outlet status section */}
        <View style={[styles.infoRow, { alignSelf: 'flex-end' }]}>
          <Text style={[styles.label, { flex: 0.5 }]} numberOfLines={1}>{'Outlet Status'}</Text>

          <View style={{ flex: 0.5, alignItems: 'flex-end' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 20, justifyContent: 'flex-end', backgroundColor: '#E7FFEE', paddingHorizontal: 12, gap: 4 }}>
              <View style={styles.greenDot} />
              <Text style={[styles.activeStatus]}>{"Active"}</Text>
            </View>
          </View>
        </View>
        {/* Outlet status section */}


        <InfoRow label="GST No." value="GSTIN128493487380" />
        <InfoRow label="Customer ID" value={profile?.customerCode} />

        <View style={styles.seperator} />

        <Text style={[styles.subSection, { marginTop: 16 }]}>
          Retailer Details
        </Text>

        <InfoRow label="Retailer Name" value={profile?.name} />
        <InfoRow label="Joined Since" value="11 Apr 2024" />
      </View>

      {/* TEAM ASSIGNED */}
      <View style={styles.teamHeader}>
        <Text style={styles.sectionTitle}>Team Assigned</Text>

        {/* <TouchableOpacity>
          <Text style={styles.link}>View History →</Text>
        </TouchableOpacity> */}
      </View>

      <View style={styles.teamCard}>
        {/* Route */}
        {/* <Text style={styles.routeText}>
          Route <Text style={styles.routeValue}>loremipsum124</Text>
        </Text> */}

        {/* <View style={styles.teamDivider} /> */}

        {/* Members */}
        <View style={styles.teamRow}>
          <View style={styles.teamColumn}>
            <Text style={styles.teamRole}>PDSM</Text>
            <Text style={styles.teamName}>Suresh Mehta</Text>
          </View>

          <View style={styles.teamColumn}>
            <Text style={styles.teamRole}>PDSE</Text>
            <Text style={styles.teamName}>Surya Sharma</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ProfileTab;

/* -------------------------------------------------------------------------- */
/*                           REUSABLE INFO ROW                                 */
/* -------------------------------------------------------------------------- */

const InfoRow = ({ label, value, valueStyle }: InfoRowProps) => {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
      <Text style={[styles.value, valueStyle]} numberOfLines={1}>{value}</Text>
    </View>
  );
};

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    marginTop: 20,
    marginBottom: 10,
  },

  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  label: {
    fontSize: 16,
    color: appTheme.COLORS.color545454,
    fontWeight: "400",
    flex: 1
  },

  value: {
    fontSize: 16,
    lineHeight: 24,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "600",
    maxWidth: "70%",
    flex: 1
  },

  contactValue: {
    fontSize: 16,
    lineHeight: 24,
    color: appTheme.COLORS.color545454,
    fontWeight: "400",
    maxWidth: "70%",
  },

  subSection: {
    fontSize: 14,
    fontWeight: "600",
    color: appTheme.COLORS.color545454,
    marginBottom: 6,
  },

  iconCircle: {
    height: 40,
    width: 40,
    borderRadius: 20,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.25,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },

  icon: {
    height: 25,
    width: 25,
  },

  seperator: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    marginTop: 15,
  },
  greenDot: {
    backgroundColor: '#09AE35',
    height: 6,
    width: 6,
    borderRadius: 3,
    // marginRight: 6
  },
  activeStatus: {
    color: appTheme.COLORS.color09AE35,
    maxWidth: undefined,
    flex: undefined,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600",
  },

  teamHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },

  link: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "400",
  },

  teamCard: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 12,
    padding: 16,
  },

  routeText: {
    fontSize: 16,
    color: appTheme.COLORS.color545454,
  },

  routeValue: {
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "600",
  },

  teamDivider: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    marginVertical: 14,
  },

  teamRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  teamColumn: {
    width: "48%",
  },

  teamRole: {
    fontSize: 16,
    color: appTheme.COLORS.color545454,
    marginBottom: 4,
  },

  teamName: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },
});
