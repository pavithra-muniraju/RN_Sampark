import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import appTheme from "@/constants/theme";
import { SafeAreaView } from "react-native-safe-area-context";

interface Props {
  onReject?: () => void;
  onApprove?: () => void;
}

const BottomActions = ({ onReject, onApprove}: Props) => {
  return (

    <View style={styles.wrapper}>
      <SafeAreaView edges={["bottom"]} style={styles.container}>

        <TouchableOpacity
          style={styles.rejectButton}
          onPress={onReject}
        >
          <Text style={styles.rejectText}>Reject</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.approveButton}
          onPress={onApprove}
        >
          <Text style={styles.approveText}>Approval</Text>
        </TouchableOpacity>

      </SafeAreaView>
    </View>

  );
};

export default BottomActions;

const styles = StyleSheet.create({

 wrapper: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  borderTopWidth: 1,
  borderTopColor: "#EEEEEE",
  backgroundColor: appTheme.COLORS.colorF4F8FC,

  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  paddingHorizontal: 20,
  paddingVertical: 12,
  gap: 12,
  minHeight: 64,   // keeps consistent height

},

// wrapper:{
//   height:80,
//   position:"absolute",
//   bottom:0,
//   left:0,
//   right:0,
//   backgroundColor:"#FFF",
//   paddingHorizontal:20,
//   flexDirection:"row",
//   alignItems:"center",
//   gap:12,
// },

  container: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 12,
  },

rejectButton: {
  flex: 1,
  borderWidth: 1,
  borderColor: appTheme.COLORS.color1E1E1E,
  borderRadius: 12,
  alignItems: "center",
  justifyContent: "center",
  height: 44,  // fixed height gives perfect centering
},

  rejectText: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },

 approveButton: {
  flex: 1,
  backgroundColor: appTheme.COLORS.color1E1E1E,
  borderRadius: 12,
  alignItems: "center",
  justifyContent: "center",
  height: 44,
},

  approveText: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.colorFFFFFF,
  },

});