import { Strings } from "@/constants/Constant";
import { getPdseCodeSync, getRole, getUserId } from "@/services/authStorage";
import { useScheduleVisitMutation } from "@/services/scheduleVisitApi";
import { formatDateYYYYMMDD } from "@/utils/dateFormatter"; // ✅ FIXED IMPORT
import { showError, showWarning } from "@/utils/toast";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import PrimaryButton from "../../components/mobile/PrimaryButton";
import VisitHeader from "../../components/mobile/VisitHeader";

import appTheme from "../../constants/theme";

const ScheduleVisitScreen = () => {
  const { selectedCustomers } = useLocalSearchParams<{ selectedCustomers: string }>();

  const [customerData, setCustomerData] = useState<any[]>(
    selectedCustomers ? JSON.parse(selectedCustomers) : []
  );

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [scheduleType, setScheduleType] = useState<"VISIT" | "CALL">("VISIT");

  // ✅ RTK mutation with loader state
  const [scheduleVisit, { isLoading }] = useScheduleVisitMutation();

  const onRemoveCustomer = (id: number) => {
    setCustomerData(prev => prev.filter(item => item.id !== id));
  };

  const scheduleVisits = async () => {
    if (!customerData.length) {
      // Alert.alert("Validation", "Please select at least one customer");
      showWarning({
        title: "Validation",
        message: "Please select at least one customer",
        position: "top",
      })
      return;
    }

    try {
      // const storedValue = await getPdseCode();
      // const pdseCode = JSON.parse(storedValue ?? "0");
      const pdseCode = getPdseCodeSync();
      const role = await getRole();
      const userId = await getUserId();
      const res = await scheduleVisit({
        customerCodes: customerData.map(item => item.id),
        pdseCode,
        scheduleType,
        scheduleDate: formatDateYYYYMMDD(selectedDate),
        source: role === 'PDSM' ? 'PDSM' : 'PDSE',
        userId: userId
      }).unwrap();

      if (res?.success) {
        Alert.alert("Success", "Schedule created successfully", [
          {
            text: "OK",
            onPress: () => router.replace("/pdse/(tabs)/schedule"),
          },
        ]);
      }
    } catch (error: any) {
      // Alert.alert(
      //   "Schedule Failed",
      //   error?.data?.message || "Something went wrong"
      // );
      showError({
        title: "Schedule Failed",
        message: error?.data?.message || "Something went wrong",
        position: "top",
      })
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <VisitHeader title="Schedule Visit/Call" onBack={() => {
        router.push({
          pathname: "/pdse/(stack)/schedule/schedule-customer-list-screen",
          params: {
            updatedCustomers: JSON.stringify(customerData),
          },
        });
      }} />

      <KeyboardAvoidingView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>

          {/* Selected Customers */}
          <View style={styles.selectedBox}>
            <View style={styles.selectedHeader}>
              <View style={styles.customerCount}>
                <Text style={styles.selectedTitle}>
                  {Strings.SELECTED_CUSTOMER}

                </Text>
                <View style={styles.countContainer}>
                  <Text style={styles.countStyle}>{customerData.length < 10 ? '0' : null}{customerData.length}</Text>
                </View>
              </View>


              <TouchableOpacity onPress={() => {
                router.push({
                  pathname: "/pdse/(stack)/schedule/schedule-customer-list-screen",
                  params: {
                    updatedCustomers: JSON.stringify(customerData),
                  },
                });
              }} style={styles.addMore}>
                <Text style={styles.plus}>+ </Text>
                <Text style={styles.addNewBtn}> Add More</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.scrollContainer}
            >
              {customerData.map(item => (
                <View key={item.id} style={styles.customerCard2}>

                  <View style={styles.customerInfo}>
                    <Text style={styles.custName} numberOfLines={1}>
                      {item.name}
                    </Text>

                    <Text style={styles.custCode} numberOfLines={1}>
                      {item.id}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.remove}
                    onPress={() => onRemoveCustomer(item.id)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#e53935" />
                  </TouchableOpacity>

                </View>
              ))}
            </ScrollView>
          </View>

          {/* Schedule Type */}
          <Text style={styles.sectionLabel}>Schedule Type</Text>
          <View style={styles.row}>
            {(["VISIT", "CALL"] as const).map(type => (
              <TouchableOpacity
                key={type}
                style={styles.radioBox}
                onPress={() => setScheduleType(type)}
              >
                <Image
                  source={
                    scheduleType === type
                      ? require("../../assets/images/radio-selected.png")
                      : require("../../assets/images/radio-unselected.png")
                  }
                  style={styles.radio}
                />
                <Text style={styles.radioText}>
                  {type === "VISIT" ? "Schedule Visit" : "Schedule Call"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Date */}
          <Text style={styles.sectionLabel}>Select Date</Text>
          <TouchableOpacity
            style={styles.dateBox}
            onPress={() => setShowDatePicker(true)}
          >
            <Image
              source={require("../../assets/images/schedule-calendar.png")}
              style={styles.timeIcon}
            />
            <Text style={styles.dateText}>
              {formatDateYYYYMMDD(selectedDate)}
            </Text>
          </TouchableOpacity>

          {/* {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display={Platform.OS === "ios" ? "default" : "calendar"}
              minimumDate={new Date()}
              onChange={(_: DateTimePickerEvent, date?: Date) => {
                setShowDatePicker(false);
                if (date) setSelectedDate(date);
              }}
            />
          )} */}

          {/* ANDROID */}
          {showDatePicker && Platform.OS === "android" && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="calendar"
              minimumDate={new Date()}
              onChange={(_, date) => {
                setShowDatePicker(false);
                if (date) setSelectedDate(date);
              }}
            />
          )}

          {/* iOS */}
          {Platform.OS === "ios" && (
            <Modal
              transparent
              animationType="slide"
              visible={showDatePicker}
              onRequestClose={() => setShowDatePicker(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="inline"
                    minimumDate={new Date()}
                    onChange={(_, date) => {
                      if (date) setSelectedDate(date);
                    }}
                  />

                  <TouchableOpacity
                    style={styles.doneButton}
                    onPress={() => setShowDatePicker(false)}
                  >
                    <Text style={styles.doneText}>Done</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          )}


          {/* Time */}
          {/* <View style={styles.timeRow}>
            {[{ label: "Start Time", value: startTime, set: setStartTime, show: showStartPicker, toggle: setShowStartPicker },
            { label: "End Time", value: endTime, set: setEndTime, show: showEndPicker, toggle: setShowEndPicker },
            ].map((item) => (
              <View key={item.label} style={styles.timeBox}>
                <Image
                  source={require("../../assets/images/schedule-clock.png")}
                  style={styles.timeIcon}
                />
                <TouchableOpacity onPress={() => item.toggle(true)}>
                  <Text style={styles.timeLabel}>{item.label}</Text>
                  <Text style={styles.timeValue}>
                    {item.value.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </TouchableOpacity>

                {item.show && (
                  <DateTimePicker
                    value={item.value}
                    mode="time"
                    onChange={(_: DateTimePickerEvent, date?: Date) => {
                      item.toggle(false);
                      if (date) item.set(date);
                    }}
                  />
                )}
              </View>
            ))}
          </View> */}

          {/* Purpose */}
          {/* <Text style={styles.sectionLabel}>Select Purpose Of Schedule</Text> */}
          {/* <View style={styles.purposeWrap}>
            {purposes.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.purposeChip,
                  selectedPurpose.includes(item) &&
                  styles.purposeChipActive,
                ]}
                onPress={() => onSelectPurpose(item)}
              >
                <Text
                  style={[
                    styles.purposeText,
                    selectedPurpose.includes(item) && { color: "#fff" },
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View> */}

          {/* Remark */}
          {/* <Text style={styles.sectionLabel}>Add remark</Text>
          <TextInput
            value={remark}
            onChangeText={setRemark}
            placeholder="Type here (max 256 characters allowed)"
            style={styles.remarkBox}
            multiline
          /> */}

        </ScrollView>

        {/* Footer Button */}
        <View style={styles.footerBtn}>
          <PrimaryButton
            title="Schedule"
            onPress={scheduleVisits}
            disabled={isLoading || !customerData.length}
          />
        </View>
      </KeyboardAvoidingView>

      {/* ✅ Loader Overlay */}
      {isLoading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      )}
    </SafeAreaView>
  );
};

export default ScheduleVisitScreen;




const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },

  /* ---------- Selected Customer ---------- */

  selectedBox: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    marginTop: 20,
    padding: 14,
    paddingVertical: 30,
  },

  selectedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  customerCount: { flexDirection: 'row', alignItems: 'center' },
  countContainer: { marginLeft: 10, paddingHorizontal: 10, paddingVertical: 2, backgroundColor: appTheme.COLORS.color1E1E1E, borderRadius: 16 },
  countStyle: { color: appTheme.COLORS.colorFFFFFF, fontSize: 14, fontWeight: '500' },

  selectedTitle: {
    fontSize: 20,
    fontWeight: "600",
  },

  countBadge: {
    marginLeft: 6,
    backgroundColor: "#F1F1F1",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },

  countText: {
    fontWeight: "600",
    fontSize: 12,
  },
  addMore: {
    flexDirection: "row",
    alignItems: 'center',
  },
  plus: {
    fontSize: 15,
    fontWeight: "400",
    color: appTheme.COLORS.color1E1E1E,
  },
  addNewBtn: {
    fontSize: 15,
    fontWeight: "400",
    color: appTheme.COLORS.color1E1E1E,
    textDecorationLine: 'underline',

  },

  customerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },





  // custName: {
  //   fontSize: 15,
  //   fontWeight: "600",
  //   flex: 1,
  // },
  // remove: { marginLeft: 5},
  // custCode: {
  //   fontSize: 13,
  //   color: "#606060",
  //   flex: 1
  //   // marginTop: 3,
  // },

  removeText: {
    fontSize: 13,
    marginLeft: 6,
    fontWeight: "600",
    color: "#D0021B",
  },

  customerScroll: {
    paddingVertical: 6,
  },

  scrollContainer: {
    paddingHorizontal: 16,
  },

  customerCard2: {
    width: 190,              // fixed width
    flexShrink: 0,           // VERY IMPORTANT (prevents shrink)

    backgroundColor: "#FFF",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginRight: 12,

    borderWidth: 1,
    borderColor: "#EEEEEE",

    flexDirection: "row",
    // alignItems: "center",
    // justifyContent: "space-between",

    elevation: 2,
  },

  customerInfo: {
    flex: 1,
    marginRight: 8,
  },

  custName: {
    fontSize: 15,
    fontWeight: "600",
  },

  custCode: {
    fontSize: 13,
    color: "#606060",
    marginTop: 5,
  },

  remove: {
    padding: 4,
  },


  /* ---------- Remaining Existing Styles ---------- */

  sectionLabel: {
    fontSize: 18,
    color: appTheme.COLORS.color1E1E1E,
    marginTop: 30,
    paddingHorizontal: 20,
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700'
  },
  row: {
    flexDirection: "row",
    marginTop: 25,
    paddingHorizontal: 20,
  },
  radioBox: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 28,
  },
  radio: {
    width: 24,
    height: 24,
  },
  radioText: {
    fontSize: 15,
    marginLeft: 10
  },
  dateBox: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    color: appTheme.COLORS.color1E1E1E,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginTop: 12,
  },
  timeBox: {
    width: "48%",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 12,
    padding: 12,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    height: 24,
    width: 24,
    marginRight: 10,
  },
  timeLabel: {
    fontSize: 14,
    color: appTheme.COLORS.color8C8C8C,
  },
  timeValue: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: "500",
    color: appTheme.COLORS.color1E1E1E,
  },
  purposeWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: 20,
    marginTop: 12,
  },
  purposeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    marginRight: 8,
    marginBottom: 8,
  },
  purposeChipActive: {
    backgroundColor: appTheme.COLORS.color000000,
    borderColor: appTheme.COLORS.color000000,
  },
  purposeText: {
    fontSize: 16,
    color: "#8C8C8C",
  },
  remarkBox: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    minHeight: 80,
    borderRadius: 12,
    padding: 14,
    textAlignVertical: "top",
    marginHorizontal: 20,
    marginTop: 12,
    elevation: 2,
  },
  footerBtn: {
    width: '100%',
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    padding: 14,
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  pickerContainer: {
    backgroundColor: "#fff",
    paddingTop: 12,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    alignItems: 'center',
  },

  doneButton: {
    padding: 14,
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#eee",
  },

  doneText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#007AFF",
  },


});

