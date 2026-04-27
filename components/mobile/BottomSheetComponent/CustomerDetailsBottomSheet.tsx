
import { DisplayCustomer } from "@/app/GlobalTypes";
import { dialCall } from "@/features/schedule/ScheduledVisitsScreen";
import { FontAwesome5 } from "@expo/vector-icons";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import { SafeAreaView } from "react-native-safe-area-context";
import appTheme from "../../../constants/theme";
import { deviceHeight, deviceWidth } from "../../../utilities/dimensions";

interface Props {
  visible: boolean;
  onClose: () => void;
  onCheckin: () => void;
  onViewProfile: () => void;
  onMapPress: () => void;
  data: DisplayCustomer | null;
};


const SHEET_HEIGHT = deviceHeight * 0.48;

const CustomerDetailsBottomSheet = ({
  visible,
  onClose,
  onCheckin,
  onViewProfile,
  onMapPress,
  data,
}: Props) => {
  if (!data) return null;

  let parsedNotes = [];

  if (data?.noteHistory) {
    if (typeof data.noteHistory === "string") {
      parsedNotes = JSON.parse(data.noteHistory);
    } else {
      parsedNotes = data.noteHistory;
    }
  }

  const latestNote = parsedNotes
    .slice()
    .sort((a: any, b: any) => {
      const dateA = new Date(`${a.noteCreatedDate}T${a.noteCreatedAt}`);
      const dateB = new Date(`${b.noteCreatedDate}T${b.noteCreatedAt}`);
      return dateB.getTime() - dateA.getTime();
    })[0];

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      backdropOpacity={0.28}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      animationInTiming={300}
      animationOutTiming={250}
      useNativeDriver
      statusBarTranslucent
      style={styles.modal}
    >
      <SafeAreaView style={styles.container}>
        {/* Header / Close */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
          >
            <Image source={require('../../../assets/images/filter-close-circle.png')} style={styles.closeIcon} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.contentContainer}>
          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
                {data.name}
              </Text>
              <Text style={styles.subtitle}>
                {data.customerCode}
              </Text>
              <Text style={styles.subtitle}>
                {data.category}
              </Text>
            </View>

            <View style={styles.rightIcons}>
              {data.distance &&

                <TouchableOpacity style={styles.location} onPress={onMapPress}>
                  <Image
                    source={require('../../../assets/images/map.png')}
                    style={styles.iconSm}
                  />
                  <Text style={styles.distance}>
                    {data.distance}
                  </Text>
                </TouchableOpacity>}

              <View style={styles.phone}>
                <TouchableOpacity onPress={() => dialCall(data?.contact as string)}>
                  <FontAwesome5
                    name="phone-alt"
                    size={18}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Info */}
          <View style={styles.infoRow}>

            <View style={styles.info}>
              <Text style={styles.label}>
                Last Visited On
              </Text>
              <Text style={styles.value}>
                {data.lastVisited ?? "-"} {/* Use lastVisited or fallback */}
              </Text>
            </View>


            <View style={styles.info}>
              <Text style={styles.label}>
                Planned Visits
              </Text>
              {/* <Text style={styles.value}>{data?.plannedVisit?.toString().padStart(2, "0") ?? ""}</Text> */}
              <Text style={styles.value}>{(data.plannedVisit ?? 0).toString().padStart(2, "0")}</Text>
            </View>

            <View style={styles.info}>
              <Text style={styles.label}>
                GPS Verified Visits
              </Text>
              {/* <Text style={styles.value}>{data.actualVisit.toString().padStart(2, "0")}</Text> */}
              <Text style={styles.value}>
                {(data.actualVisit ?? 0).toString().padStart(2, "0")}
              </Text>
            </View>
          </View>

          {/* Notes */}
          <View style={styles.notesContainer}>
            <Text style={styles.notesLabel}>
              Recent Note
            </Text>
            <Text style={styles.notesText} numberOfLines={2}>
              {latestNote?.noteDetail ?? "No notes available"} {/* Fallback if not from backend */}
            </Text>
          </View>
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.viewBtn} onPress={onViewProfile}>
            <Text style={styles.viewBtnText}>
              View Profile
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.checkinBtn}
            onPress={onCheckin}
          >
            <Text style={styles.checkinBtnText}>
              Check-In
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default CustomerDetailsBottomSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },

  container: {
    width: "100%",
    maxHeight: "88%",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: appTheme.COLORS.color000000,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
  },



  header: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 5,
    alignItems: "center",
    width: "100%",
  },

  closeBtn: {
    alignSelf: "flex-end",
  },

  closeIcon: {
    width: 24,
    height: 24,
  },

  contentContainer: {
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
    borderBottomWidth: 1,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  subtitle: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    marginTop: 3,
  },

  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: '0%',
  },

  location: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
    paddingHorizontal: 8,
    backgroundColor: appTheme.COLORS.colorF7F7F7,
    borderRadius: 30,
  },

  phone: {
    paddingVertical: 5,
    paddingHorizontal: 6,
    backgroundColor: appTheme.COLORS.colorF7F7F7,
    borderRadius: 50,
    marginLeft: 5,
  },

  iconSm: {
    width: 22.74,
    height: 22.74,
  },

  iconPhone: {
    width: 24,
    height: 24,
  },

  distance: {
    marginLeft: 3,
    fontSize: 12,
    color: "#444",
  },

  infoRow: {
    marginTop: 18,
    marginRight: 15,
  },

  info: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },

  label: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
  },

  value: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "500",
  },

  notesContainer: {
    marginTop: 15,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    padding: 12,
    borderRadius: 8,
  },

  notesLabel: {
    fontSize: 16,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "600",
  },

  notesText: {
    marginTop: 4,
    fontSize: 18,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "400",
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    paddingHorizontal: 30,
    paddingBottom: 20,
  },

  viewBtn: {
    height: 48,
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    width: deviceWidth * 0.4,
  },

  viewBtnText: {
    color: appTheme.COLORS.color1E1E1E,
    fontSize: 18,
    fontWeight: "300",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  checkinBtn: {
    height: 48,
    backgroundColor: appTheme.COLORS.color000000,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    width: deviceWidth * 0.4,
  },

  checkinBtnText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: 18,
    fontWeight: "300",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
});