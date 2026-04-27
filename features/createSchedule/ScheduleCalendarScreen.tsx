import { getRole } from "@/services/authStorage.native";
import { useScheduleVisitMutation } from "@/services/scheduleVisitApi";
import { showError } from "@/utils/toast";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CalendarContainer from "./components/CalendarContainer";
import CreateScheduleHeader from "./components/CreateScheduleHeader";
import ScheduleFooter from "./components/ScheduleFooter";
import ScheduleUserInfo from "./components/ScheduleUserInfo";

const monthMap: Record<string, number> = {
  January: 0, February: 1, March: 2, April: 3, May: 4, June: 5,
  July: 6, August: 7, September: 8, October: 9, November: 10, December: 11,
};

type Customer = { id: string; name: string; code: string };

const ScheduleCalendarScreen = () => {
  // Non-green date multi-selection (for Schedule Customers flow)
  const [selectedDates, setSelectedDates] = useState<number[]>([]);
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>([]);

  // Submit / success modals
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  // Single-selected saved (green) date — shows inline card below calendar
  const [selectedSavedDay, setSelectedSavedDay] = useState<number | null>(null);

  const params = useLocalSearchParams<{
    month?: string | string[];
    selectedUserName?: string;
    selectedUser?: string;
    allSchedules?: string;
    pdseCode?: string;
    userId?: string;
    source?: string;
    role?: string;
  }>();

  console.log('LOCALPARAMS-->', params);


  const [scheduleVisit, { isLoading }] = useScheduleVisitMutation();

  const today = new Date();
  const year = today.getFullYear();
  const monthParam = Array.isArray(params.month) ? params.month[0] : params.month;
  // Support both named months ("April") and numeric strings ("3") from different navigation paths
  let monthIndex = today.getMonth();

  if (monthParam) {
    const mappedMonth = monthMap[monthParam];

    monthIndex =
      mappedMonth ?? Number.parseInt(monthParam, 10);
  }

  const monthName = useMemo(() =>
    new Date(year, monthIndex).toLocaleString("default", { month: "long" }),
    [monthIndex, year]
  );

  const schedulesMap = useMemo<Record<string, Customer[]>>(() => {
    try { return JSON.parse(params.allSchedules ?? "{}"); } catch { return {}; }
  }, [params.allSchedules]);

  const savedDayNumbers = useMemo<number[]>(() => {
    return Object.keys(schedulesMap).map(day => Number.parseInt(day, 10));
  }, [schedulesMap]);

  const savedCustomers = useMemo<Customer[]>(() => {
    if (!selectedSavedDay) return [];
    return schedulesMap[String(selectedSavedDay)] || [];
  }, [schedulesMap, selectedSavedDay]);

  // ── Date handlers ──────────────────────────────────────────────────────────

  const handleSelectDate = (day: number) => {
    if (savedDayNumbers.includes(day)) {
      // Green date: single-select / toggle; clear normal selection
      setSelectedDates([]);
      setSelectedWeekdays([]);
      setSelectedSavedDay(prev => (prev === day ? null : day));
      return;
    }
    // Normal date: clear saved selection, multi-select
    setSelectedSavedDay(null);
    setSelectedDates(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSelectWeekday = (weekday: number) => {
    setSelectedSavedDay(null);
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const dates: number[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, monthIndex, d);
      if (date.getDay() === weekday && date >= todayMidnight) dates.push(d);
    }
    if (selectedWeekdays.includes(weekday)) {
      setSelectedWeekdays(prev => prev.filter(w => w !== weekday));
      setSelectedDates(prev => prev.filter(d => !dates.includes(d)));
    } else {
      setSelectedWeekdays(prev => [...prev, weekday]);
      setSelectedDates(prev => [...new Set([...prev, ...dates])]);
    }
  };

  // ── Submit API call ────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      // Group dates by identical customer combinations to minimize API calls
      const groups = new Map<string, number[]>(); // Map<JSON(customerCodes), dayNumbers[]>

      Object.entries(schedulesMap).forEach(([day, customers]) => {
        const codes = JSON.stringify(customers.map(c => c.code || String(c.id)).sort((a, b) => a.localeCompare(b)));
        if (!groups.has(codes)) {
          groups.set(codes, []);
        }
        groups.get(codes)!.push(Number.parseInt(day, 10));
      });

      const pad = (n: number) => n.toString().padStart(2, "0");
      const currentYear = year;
      const currentMonth = monthIndex;

      // Execute sequential API calls for each unique customer-to-dates grouping
      for (const [codesJson, days] of groups.entries()) {
        const customerCodes = JSON.parse(codesJson);
        const formattedDates = days.map(day => {
          const m = currentMonth + 1;
          return `${currentYear}-${pad(m)}-${pad(day)}`;
        });

        const source = await getRole();

        const res = await scheduleVisit({
          customerCodes,
          pdseCode: params.selectedUser ?? params.pdseCode ?? "",
          scheduleType: "VISIT",
          beatPlanDates: formattedDates,
          source: source,
          userId: params.userId ?? "",
        }).unwrap();
        setMessage(res.message);
      }

      setShowSuccessModal(true);
      setShowSubmitModal(false);
    } catch (error: any) {
      console.log('ERROR->', error);

      showError({ title: "Schedule Failed", message: error?.data?.message || "Something went wrong", position: "top" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────

  const formatDay = (day: number) =>
    new Date(year, monthIndex, day).toLocaleDateString("en-IN", { day: "numeric", month: "long" });

  // Show the inline card only when a saved day is selected


  const handleEditPress = async () => {
    const actualRole = await getRole();

    // NOSONAR
    // eslint-disable-next-line sonarjs/prefer-string-replace-all
    const normalizedRole = String(params?.role ?? "").replace(/[()]/g, "")
      .trim()
      .toUpperCase();

    // ✅ STORE BEFORE RESET
    const dayToSend = selectedSavedDay;

    // now reset
    setSelectedSavedDay(null);

    router.replace({
      pathname: "/pdsm/(stack)/create-schedule/add-customer-screen",
      params: {
        updatedCustomers: JSON.stringify(savedCustomers || []),

        // ✅ SAFE VALUE
        selectedDates: dayToSend
          ? JSON.stringify([dayToSend])
          : JSON.stringify([]),

        month: String(monthIndex),
        year: String(year),
        selectedUser: params.selectedUser ?? "",
        selectedUserName: params.selectedUserName ?? "",
        allSchedules: params.allSchedules,
        role: normalizedRole === "ME" ? actualRole : normalizedRole,
      },
    });
  };

  const showDateCard = selectedSavedDay !== null;
  // Show the footer button only when normal dates are selected AND no green date active
  const showFooter = selectedDates.length > 0 && !showDateCard;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      <CreateScheduleHeader
        title={`${monthName} ${year}`}
        showDoneButton={savedDayNumbers.length > 0}
        onDonePress={() => setShowSubmitModal(true)}
      />

      <ScheduleUserInfo
        name={params?.selectedUserName ?? ""}
        // role={String(params?.selectedUserName ?? "").includes("(Me)") ? "PDSM" : "PDSE"}
        role={String(params?.role ?? "")}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <CalendarContainer
          month={monthIndex}
          year={year}
          selectedDates={selectedDates}
          scheduledDates={[]}
          savedDates={savedDayNumbers}
          selectedWeekdays={selectedWeekdays}
          onSelectDate={handleSelectDate}
          onSelectWeekday={handleSelectWeekday}
        />

        {/* ─── Inline Date Info Card (below calendar) ─── */}
        {showDateCard && (
          <View style={styles.dateCard}>
            <View style={styles.dateCardLeft}>
              <Text style={styles.dateCardTitle}>{formatDay(selectedSavedDay)}</Text>
              <View style={styles.dateCardSubRow}>
                <Feather name="users" size={13} color="#757575" style={{ marginRight: 5 }} />
                <Text style={styles.dateCardSubtitle}>
                  {savedCustomers.length} Customer{savedCustomers.length > 1 ? "s" : ""} Scheduled
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.editBtn} onPress={handleEditPress}>
              <Feather name="edit-2" size={13} color="#1E1E1E" style={{ marginRight: 4 }} />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* ─── Schedule Customers footer (normal date selection) ─── */}
      <ScheduleFooter
        visible={showFooter}
        selectedDates={selectedDates}
        month={monthIndex}
        year={year}
        selectedUser={params.selectedUser ?? ""}
        selectedUserName={params.selectedUserName}
        allSchedules={params.allSchedules}
        role={params.role}
      />

      {/* ─── Loading Overlay ─── */}
      {isLoading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      )}

      {/* ─── Submit Schedule Modal ─── */}
      <Modal transparent animationType="slide" visible={showSubmitModal} onRequestClose={() => setShowSubmitModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.infoIconBox}>
              <Text style={styles.infoIconText}>i</Text>
            </View>
            <Text style={styles.modalTitle}>Submit Schedule</Text>
            <Text style={styles.modalMessage}>
              Seems like some dates are yet to be scheduled.{"\n"}Are you sure you want to submit it now?
            </Text>
            <TouchableOpacity
              style={[styles.submitButton, (isSubmitting || isLoading) && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={isSubmitting || isLoading}
            >
              {isSubmitting || isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.submitButtonText}>Submit</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cancelButton, (isSubmitting || isLoading) && styles.disabledButton]}
              onPress={() => setShowSubmitModal(false)}
              disabled={isSubmitting || isLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Sent for Approval Modal ─── */}
      <Modal transparent animationType="fade" visible={showSuccessModal} onRequestClose={() => { }}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.successIconBox}>
              <Text style={styles.successCheckmark}>✓</Text>
            </View>
            <Text style={styles.modalTitle}>Sent for Approval</Text>
            <Text style={styles.modalMessage}>
              {message}
            </Text>
            <TouchableOpacity style={styles.submitButton} onPress={() => { setShowSuccessModal(false); router.replace("/pdsm/(tabs)/schedule"); }}>
              <Text style={styles.submitButtonText}>Got It</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ScheduleCalendarScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F6F8" },

  scrollContent: { paddingBottom: 120 },

  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },

  // ── Inline Date Info Card ──
  dateCard: {
    marginHorizontal: 18,
    marginTop: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },

  dateCardLeft: { flex: 1 },

  dateCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1E1E1E",
    marginBottom: 4,
  },

  dateCardSubRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  dateCardSubtitle: {
    fontSize: 13,
    color: "#757575",
  },

  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#F8F8F8",
  },

  editBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1E1E1E",
  },

  // ── Submit / Success Modals ──
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },

  modalSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
    alignItems: "center",
  },

  infoIconBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: "#F0F4FF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E8FF",
    marginBottom: 20,
  },

  infoIconText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E1E1E",
    fontStyle: "italic",
  },

  successIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#D1FAE5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  successCheckmark: { fontSize: 26, color: "#16A34A", fontWeight: "700" },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E1E1E",
    marginBottom: 10,
    textAlign: "center",
  },

  modalMessage: {
    fontSize: 14,
    color: "#545454",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
  },

  submitButton: {
    width: "100%",
    backgroundColor: "#1E1E1E",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },

  submitButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  cancelButton: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#1E1E1E",
  },

  cancelButtonText: { color: "#1E1E1E", fontSize: 16, fontWeight: "600" },

  disabledButton: { opacity: 0.6 },
});