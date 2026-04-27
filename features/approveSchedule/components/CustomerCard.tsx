import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import appTheme from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";

type Props = {
  data: {
    name: string;
    customerCode: string;
  };
  status?: "pending" | "approved" | "rejected";
  selected: boolean;
  onToggle: () => void;
};



const CustomerCard = ({ data, status, selected, onToggle }: Props) => {

  const currentStatus = status || "pending";

  const isPending = currentStatus === "pending";
  const isApproved = currentStatus === "approved";
  const isRejected = currentStatus === "rejected";

return (
  <TouchableOpacity
    style={[
      styles.card,
      isApproved && styles.approvedCard,
      isRejected && styles.rejectedCard
    ]}
    onPress={onToggle}
    disabled={!isPending}
  >

    {/* Status badge */}
    <View
      style={[
        styles.statusBadge,
        isPending && styles.pendingBadge,
        isApproved && styles.approvedBadge,
        isRejected && styles.rejectedBadge
      ]}
    >
      <Text style={[styles.badgeText, isPending && styles.pendingBadgeText,
        isApproved && styles.approveBadgeText,
        isRejected && styles.rejectBadgeText]}>
        {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
      </Text>
    </View>

    <View style={styles.row}>

      {isPending && (
        <Ionicons
          name={selected ? "checkbox" : "square-outline"}
          size={22}
          color="#1E1E1E"
          style={{ marginRight: 10 }}
        />
      )}

      <Image
        source={require("@/assets/images/retailer.jpg")}
        style={styles.image}
      />

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{data.name}</Text>
        <Text style={styles.code}>{data.customerCode}</Text>
      </View>

    </View>

  </TouchableOpacity>
);
};

export default CustomerCard;

const styles = StyleSheet.create({

  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  image: {
    width: 42,
    height: 42,
    borderRadius: 8,
    marginRight: 10,
  },

  name: {
    fontSize: 15,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },

  code: {
    fontSize: 13,
    color: appTheme.COLORS.color8C8C8C,
    marginTop: 2,
  },

  badge: {
    backgroundColor: "#FDE2E1",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "500",
  },

  pendingBadgeText: {
    color: appTheme.COLORS.colorB59D00,
  },
 approveBadgeText: {
color: appTheme.COLORS.color09AE35,
  },
   rejectBadgeText: {
color: appTheme.COLORS.colorF03726,
  },


statusBadge: {
  position: "absolute",
  top: 0,
  right: 0,
  paddingHorizontal: 10,
  paddingVertical: 4,
  borderTopRightRadius: 14,
  borderBottomLeftRadius: 5,
  zIndex: 2
},

pendingBadge:{
 backgroundColor: appTheme.COLORS.colorFFFBE0
},

approvedBadge:{
 backgroundColor:appTheme.COLORS.colorE7FFEE
},

rejectedBadge:{
 backgroundColor: appTheme.COLORS.colorFFE2E2,
},

statusText:{
 fontSize:12,
 fontWeight:"600"
},

approvedCard:{
 borderColor:appTheme.COLORS.colorEEEEEE
},

rejectedCard:{
 borderColor:appTheme.COLORS.colorEEEEEE
}

});