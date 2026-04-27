import appTheme from "@/constants/theme";
import ViewDetailsButton from "@/features/dashboard/components/ViewDetailsButton";
import { useAppSelector } from "@/hooks";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function ActivityCard({ item, from }: any) {
  console.log('ITEM--', item)
  const user = useAppSelector((state) => state.auth.user);
  const getIcon = () => {
    switch (item.type) {
      case "Check-In":
        return <Ionicons name="location-outline" size={20} />;
      case "Check-Out":
        return <Ionicons name="location-sharp" size={20} />;
      case "Order":
        return <MaterialCommunityIcons name="cube-outline" size={20} />;
      case "BTL Activity":
        return <MaterialCommunityIcons name="note-text-outline" size={20} />;
      default:
        return <Ionicons name="document-text-outline" size={20} />;
    }
  };

  return (
    <View style={{ marginBottom: 12 }}>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.iconBox}>{getIcon()}</View>

          <View style={{ flex: 1, justifyContent:'center' }}>
            <View style={styles.topRow}>
              <Text style={styles.title}>{item.type}</Text>
              <Text style={styles.date}>
                {item.date} | {item.time}
              </Text>
            </View>

            {item.distance && <Text style={styles.distance}>{item.distance}</Text>}

            {(item.viewDetail || from != 'customerProfile') && <View style={styles.divider} />}

            {item.viewDetail && (
              <View style={{ width: "25%", marginTop: 8 }}>
                <ViewDetailsButton
                  text="View Details"
                  onPress={() => {
                    router.push({
                      pathname: "/pdse/(stack)/user-profile/view-submission-form-screen",
                      params: {
                        workflowId: item.activityId,
                        customerName: item.name,
                        customerCode: item.customerCode,
                        reportedOn: `${item.date} | ${item.time}`,
                        workerName: item.doneByName || user?.name || "",
                        isReadOnly: "true",
                      },
                    });
                  }}
                />
              </View>
            )}
            {from != 'customerProfile' && <Text style={styles.name}>{item.name}</Text>}
          </View>
        </View>
      </View>
      {
        user?.role != 'PDSE' && item?.doneByName &&
        <View style={styles.createdUserNameContainer}>
          <Text style={styles.createdUserName}>By {item?.doneByName}</Text>
        </View>
      }
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
  },
  row: {
    flexDirection: "row",
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#EEF2F5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  date: {
    fontSize: 12,
    color: "#777",
  },
  distance: {
    fontSize: 13,
    color: "#777",
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: "#EEE",
    marginVertical: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: "500",
  },
  createdUserNameContainer: {
    backgroundColor: appTheme.COLORS.colorE1EBF5,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    paddingVertical: 14,
    paddingRight: 12,
    paddingLeft: 12,
    // paddingBottom: 8,
    marginTop: -10
  },
  createdUserName: {},
});