import React, { useState } from "react";
// 1. Added ActivityIndicator to imports
import { Image as ExpoImage } from "expo-image";
import { useRouter } from "expo-router";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Download,
  MinusCircle,
  PlusCircle,
  Search,
  Settings,
  Square,
  User,
} from "lucide-react-native";
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

// Clean absolute import for your theme
import FilterInputColumn from "@/components/admin/FilterInputColumn";
import StatusDropdown from "@/components/admin/StatusDropdown";
import Pill from "@/components/admin/ui/Pill";
import appTheme from "@/constants/theme";

// Imported your new custom hook!
import { useBeatPlan } from "@/features/admin/workzones/hooks/useBeatPlan";
import { formatName } from "@/features/schedule/ScheduledVisitsScreen";
import { ApprovePlanRequest, Plan } from "@/services/admin/beatPlanApi";
import { getUserCode } from "@/services/authStorage.web";

// TS Workarounds for Lucide
const SearchIcon = Search as any;
const SettingsIcon = Settings as any;
const DownloadIcon = Download as any;
const ChevronDownIcon = ChevronDown as any;
const PlusCircleIcon = PlusCircle as any;
const MinusCircleIcon = MinusCircle as any;
const CheckSquareIcon = CheckSquare as any;
const SquareIcon = Square as any;
const CheckCircle2Icon = CheckCircle2 as any;
const AlertCircleIcon = AlertCircle as any;
const UserIcon = User as any;

// 👉 SCALED CONSTANTS
const LINE_COLOR = appTheme.COLORS.colorDDDDDD;
const VERTICAL_LINE_WIDTH = 1.5; // Scaled from 2
const HORIZONTAL_STUB_WIDTH = 28; // Scaled from 38
const CONNECTOR_LEFT_OFFSET = -28; // Scaled from -38

function formatDate(dateStr: any) {
  const months: any = {
    Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
    Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
  };

  const [day, month, year] = dateStr.split("-");
  return `${day}/${months[month]}/${year}`;
}

export default function BeatPlanScreen() {
  const router = useRouter();

  // 👉 Hook now returns `sortOrder` and `setSortOrder`
  const { approvals, sortOrder, setSortOrder, isLoading, isError, submitApprovalDecision, isApproving } = useBeatPlan();

  const [activeTab, setActiveTab] = useState("Pending Approval");
  const [expandedRows, setExpandedRows] = useState<string[]>(["1"]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [selectedRoutes, setSelectedRoutes] = useState<string[]>([]);

  const [modalState, setModalState] = useState<{ isOpen: boolean, type: "approve" | "reject" }>({ isOpen: false, type: "approve" });
  const [statusFilter, setStatusFilter] = useState("All");
  const [userNameFilter, setUserNameFilter] = useState("");
  const [hgpdCodeFilter, setHgpdCodeFilter] = useState("");
  const [reportingPersonFilter, setReportingPersonFilter] = useState("");
  const [uploadedByFilter, setUploadedByFilter] = useState("");

  // Custom dropdown state for Date Sort
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);

  const toggleRow = (id: string) => setExpandedRows(prev => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]);

  const toggleUserSelection = (uniqueRowId: string, planIds: string[]) => {
    const isAlreadySelected = selectedUsers.includes(uniqueRowId);

    if (isAlreadySelected) {
      setSelectedUsers(prev => prev.filter(u => u !== uniqueRowId));

      setSelectedRoutes(curr =>
        curr.filter(id => !planIds.includes(id))
      );
    } else {
      setSelectedUsers(prev => [...prev, uniqueRowId]);

      setSelectedRoutes(curr =>
        Array.from(new Set([...curr, ...planIds]))
      );
    }
  };
  const toggleRouteSelection = (planIdStr: string, parentUniqueRowId: string) => {
    const isSelected = selectedRoutes.includes(planIdStr);

    if (isSelected) {
      setSelectedRoutes(prev =>
        prev.filter(id => id !== planIdStr)
      );

      setSelectedUsers(users =>
        users.filter(u => u !== parentUniqueRowId)
      );
    } else {
      setSelectedRoutes(prev => [...prev, planIdStr]);
    }
  };

  const renderStatusPill = (status: string) => {
    switch (status?.toUpperCase()) {
      case "APPROVED":
        return (
          <Pill
            text="Approved"
            backgroundColor={appTheme.COLORS.colorE7FFEE}
            textColor={appTheme.COLORS.color1E1E1E}
            dotColor={appTheme.COLORS.color09AE35}
          />
        );
      case "REJECTED":
        return (
          <Pill
            text="Rejected"
            backgroundColor={appTheme.COLORS.colorFFE2E2}
            textColor={appTheme.COLORS.color1E1E1E}
            dotColor={appTheme.COLORS.colorAC2929}
          />
        );
      case "PENDING":
      default:
        return (
          <Pill
            text="Pending"
            backgroundColor={appTheme.COLORS.colorFFFBE0}
            textColor={appTheme.COLORS.color1E1E1E}
            dotColor={appTheme.COLORS.colorFFE229}
          />
        );
    }
  };

  const handleConfirmAction = async () => {
    if (!modalState.isOpen) return;

    const approverUserCode = await getUserCode() ?? "";

    const payload = buildApprovalPayload(
      approverUserCode,
      modalState.type === "approve" ? "APPROVED" : "REJECTED"
    );

    const success = await submitApprovalDecision(modalState.type, payload);

    if (success) {
      setModalState(prev => ({ ...prev, isOpen: false }));
      setSelectedUsers([]);
      setSelectedRoutes([]);
    }
  };

  const buildApprovalPayload = (
    approverUserCode: string,
    mode: "APPROVED" | "REJECTED"
  ): ApprovePlanRequest => {

    const groups: Record<string, Set<string>> = {};

    selectedRoutes.forEach(planIdStr => {
      const plan = approvals
        .flatMap(g => g.plans || [])
        .find(p => p.planId.toString() === planIdStr);

      if (plan) {
        const pdseCode = plan.pdseCode ?? '';

        if (!groups[pdseCode]) {
          groups[pdseCode] = new Set();
        }

        groups[pdseCode].add(planIdStr);
      }
    });

    const allPlans = approvals.flatMap(g => g.plans || []);

    const pdseDetails = Object.entries(groups).map(([pdseCode, planIdsSet]) => {
      const planIds = Array.from(planIdsSet);

      const dateToCustomers: Record<string, string[]> = {};

      planIds.forEach(planIdStr => {
        const planById = new Map<string, Plan>();

        for (const p of allPlans) {
          planById.set(p.planId.toString(), p);
        }
        const plan = planById.get(planIdStr);

        if (!plan) return;

        const date = formatDate(plan.startDate);

        if (!dateToCustomers[date]) {
          dateToCustomers[date] = [];
        }

        dateToCustomers[date].push(plan.customerCode);
      });


      const dailyPlans = Object.entries(dateToCustomers).map(
        ([plannedDate, customerCodes]) => ({
          plannedDate,
          customerCodes,
        })
      );

      return {
        userCode: pdseCode,
        dailyPlans,
      };
    });

    return {
      approverUserCode,
      status: mode,
      userDetails: pdseDetails,
    };
  };

  const splitApprovals = React.useMemo(() => {
    const result: any[] = [];

    (approvals || []).forEach((group) => {
      if (!group.plans || group.plans.length === 0) {
        result.push({ ...group, overallStatus: "PENDING", splitId: `${group.userCode}-PENDING` });
        return;
      }

      const plansByStatus: Record<string, any[]> = { APPROVED: [], PENDING: [], REJECTED: [] };

      group.plans.forEach(plan => {
        const s = plan.status?.toUpperCase() || "PENDING";
        if (plansByStatus[s]) {
          plansByStatus[s].push(plan);
        } else {
          plansByStatus.PENDING.push(plan);
        }
      });

      if (plansByStatus.APPROVED.length > 0) {
        result.push({ ...group, plans: plansByStatus.APPROVED, overallStatus: "APPROVED", splitId: `${group.userCode}-APPROVED` });
      }
      if (plansByStatus.PENDING.length > 0) {
        result.push({ ...group, plans: plansByStatus.PENDING, overallStatus: "PENDING", splitId: `${group.userCode}-PENDING` });
      }
      if (plansByStatus.REJECTED.length > 0) {
        result.push({ ...group, plans: plansByStatus.REJECTED, overallStatus: "REJECTED", splitId: `${group.userCode}-REJECTED` });
      }
    });

    return result;
  }, [approvals]);

  const filteredApprovals = splitApprovals.filter((group: any) => {
    const overallStatus = group.overallStatus;
    const matchesUser = !userNameFilter || group.userName?.toLowerCase().includes(userNameFilter.toLowerCase());
    const matchesHgpd = !hgpdCodeFilter || group.hgpdCode?.toLowerCase().includes(hgpdCodeFilter.toLowerCase());

    const matchesReporting = !reportingPersonFilter || group.reportingPerson?.toLowerCase().includes(reportingPersonFilter.toLowerCase());
    const matchesUploaded = !uploadedByFilter || group.uploadedBy?.toLowerCase().includes(uploadedByFilter.toLowerCase());

    const matchesStatus = statusFilter === "All" || overallStatus.toUpperCase() === statusFilter.toUpperCase();

    return matchesUser && matchesHgpd && matchesReporting && matchesUploaded && matchesStatus;
  });

  const downloadCSV = () => {
    // ... CSV logic remains untouched ...
  };

  const getValidPlanIds = (plans: any[]) => {
    const validPlanIds: string[] = [];

    for (const plan of plans || []) {
      const status = (plan.status || "").trim().toLowerCase();

      if (status !== "rejected" && status !== "approved") {
        validPlanIds.push(plan.planId.toString());
      }
    }

    return validPlanIds;
  };

  const handleRoutePress = (planId: string, uniqueRowId: string) => {
    return () => {
      toggleRouteSelection(planId, uniqueRowId);
    };
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={{ padding: 29, alignItems: 'center' }}>
          <ActivityIndicator size="small" color={appTheme.COLORS.color1E1E1E} />
          <Text style={{ marginTop: 9, fontFamily: appTheme.FONT_FAMILY.archivoRegular, color: appTheme.COLORS.color545454 }}>
            Loading approvals...
          </Text>
        </View>
      );
    }

    if (isError) {
      return (
        <View style={{ padding: 29, alignItems: 'center' }}>
          <Text style={{ color: appTheme.COLORS.colorAC2929, fontFamily: appTheme.FONT_FAMILY.archivoRegular }}>
            Failed to load data. Please try again.
          </Text>
        </View>
      );
    }

    if (filteredApprovals.length === 0) {
      return (
        <View style={{ padding: 29, alignItems: 'center' }}>
          <Text style={{ color: appTheme.COLORS.color8C8C8C, fontFamily: appTheme.FONT_FAMILY.archivoRegular }}>
            {approvals.length === 0
              ? "No pending approvals found."
              : "No results match your search."}
          </Text>
        </View>
      );
    }

    return filteredApprovals.map((approvalGroup: any, index) => {
      // 👇 keep your existing mapping logic unchanged
      const uniqueRowId = `${approvalGroup.splitId}-${index}`;
      const planIds = approvalGroup.plans?.map((p: any) => p.planId.toString()) || [];
      const isExpanded = expandedRows.includes(uniqueRowId);
      const isparentSelected =
        selectedUsers.includes(uniqueRowId) ||
        (planIds.length > 0 && planIds.every((id: any) => selectedRoutes.includes(id)));

      const overallStatus = approvalGroup.overallStatus;

      return (
        <View key={uniqueRowId}>
          <View style={[styles.dataRow, { height: undefined, borderColor: isparentSelected ? appTheme.COLORS.color8C8C8C : appTheme.COLORS.colorEEEEEE, marginBottom: isExpanded ? 0 : 9 }]}>

            {/* User Name */}
            <View style={[styles.leftCell, { flexDirection: 'row', flex: 1.8 }]}>
              <Pressable onPress={() => toggleRow(uniqueRowId)}>
                {isExpanded ?
                  <MinusCircleIcon size={16} color={appTheme.COLORS.color8C8C8C} /> :
                  <Image
                    source={require("@/assets/images/add-circle.png")}
                    style={{ width: 16, height: 16 }}
                    resizeMode="contain"
                  />
                }
              </Pressable>

              <Pressable
                disabled={overallStatus?.toLowerCase() === 'approved' || overallStatus?.toLowerCase() === 'rejected'}
                onPress={() => {
                  const validPlanIds = getValidPlanIds(approvalGroup.plans);
                  toggleUserSelection(uniqueRowId, validPlanIds);
                }}>
                {isparentSelected ? (
                  <CheckSquareIcon size={16} color={appTheme.COLORS.color1E1E1E} />
                ) : (
                  <SquareIcon size={16} color={appTheme.COLORS.color8C8C8C} />
                )}
              </Pressable>

              <View style={[styles.avatarAndUser, { flex: 1 }]}>
                <View style={styles.avatar}><UserIcon size={14} color={appTheme.COLORS.color09AE35} /></View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.cellBold}>{approvalGroup.userName}</Text>
                  <Text style={styles.cellSub}>Designation : {approvalGroup.designation}</Text>
                </View>
              </View>
            </View>

            {/* Other Parent Cols */}
            <View style={[styles.cell, { flex: 1 }]}><Text style={styles.cellText}>{approvalGroup.hgpdCode}</Text></View>
            <View style={[styles.cell, { flex: 1 }]}><Text style={styles.cellText}>{approvalGroup.reportingPerson}</Text></View>
            <View style={[styles.cell, { flex: 1 }]}><Text style={styles.cellText}>{approvalGroup.uploadedBy}</Text></View>

            {/* 👉 NEW: Parent Date Col */}
            <View style={[styles.cell, { flex: 1 }]}>
              <Text style={styles.cellText}>{approvalGroup.uploadedDate}</Text>
              <Text style={[styles.cellSub, { textAlign: 'center' }]}>{approvalGroup.uploadedTime}</Text>
            </View>

            <View style={[styles.rightCell, { flex: 1 }]}>{renderStatusPill(overallStatus)}</View>
          </View>

          {/* Expanded Children */}
          {isExpanded && approvalGroup.plans && approvalGroup.plans.length > 0 && (
            <View style={styles.expandedWrapper}>
              {approvalGroup.plans.map((plan: any, childIndex: number) => {
                const isRouteSelected = selectedRoutes.includes(plan.planId.toString());
                const isLastChild = childIndex === approvalGroup.plans.length - 1;
                return (
                  <View key={plan.planId} style={[styles.childCard, { flex: 1, borderColor: isRouteSelected ? appTheme.COLORS.color8C8C8C : appTheme.COLORS.colorEEEEEE, marginBottom: 0 }]}>
                    <View style={[styles.verticalLine, isLastChild && { height: 34 }]} />
                    <View style={styles.horizontalStub} />

                    <View style={[styles.childCardLeft, { flex: 1.8, alignItems: 'center' }]}>
                      <Pressable
                        disabled={plan.status.toLowerCase() == 'approved' || plan.status.toLowerCase() == 'rejected'}
                        onPress={handleRoutePress(plan.planId.toString(), uniqueRowId)}
                        style={{ marginRight: 12 }}>
                        {isRouteSelected ? <CheckSquareIcon size={15} color={appTheme.COLORS.color1E1E1E} /> : <SquareIcon size={15} color={appTheme.COLORS.color8C8C8C} />}
                      </Pressable>
                      <View style={{ flexDirection: 'row', flex: 1 }}>
                        {
                          (plan.customerImage && plan.customerImage !== 'N/A') ?
                            <ExpoImage
                              source={{ uri: `https://uat-apim.heromotocorp.com/sampark/${plan.customerImage}` }}
                              style={styles.childImage}
                            />
                            :
                            <View style={[styles.childImage, { backgroundColor: appTheme.COLORS.colorEEEEEE, justifyContent: 'center', alignItems: 'center' }]}>
                              <UserIcon size={16} color={appTheme.COLORS.color8C8C8C} />
                            </View>
                        }
                        <View style={{ paddingRight: 1, flex: 1 }}>
                          <Text numberOfLines={1} style={[styles.cellBold, { flex: 1 }]}>{formatName(plan.customerName)}</Text>
                          <Text style={[styles.cellSub, {}]}>{formatName(plan?.customerAddress?.city)}, {formatName(plan?.customerAddress?.state)}</Text>
                        </View>
                      </View>
                    </View>

                    <View style={{ flex: 1, alignItems: "center", gap: 3 }}>
                      <Text style={styles.childLabel}>Distributor Name</Text>
                      <Text style={styles.childValue}>{plan.distributorName}</Text>
                    </View>

                    {/* Plan Date (Replaces Uploaded By column alignment) */}
                    <View style={{ flex: 1, gap: 3, alignItems: 'center' }}>
                      <Text style={styles.childLabel}>Plan Date</Text>
                      <Text style={styles.childValue}>{plan.startDate}</Text>
                    </View>

                    <View style={{ flex: 1, gap: 3, alignItems: 'center' }}>
                      <Text style={styles.childLabel}>Day</Text>
                      <Text style={styles.childValue}>{formatName(plan.day)}</Text>
                    </View>

                    {/* 👉 NEW: Child Time alignment */}
                    {/* <View style={{ flex: 1, gap: 3, alignItems: 'center' }}>
                              <Text style={styles.childLabel}>Time</Text>
                              <Text style={styles.childValue}>{plan.time || "Pending"}</Text>
                            </View> */}

                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                      {renderStatusPill(plan.status)}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      );
    });
  };

  return (
    <View style={styles.container}>

      {/* HEADER SECTION */}
      <View style={styles.headerRow}>

        <View style={styles.headerText}>
          <Text style={styles.pageTitle}>Manage Beat Plan</Text>
          <Text style={styles.pageSubtitle}>View, Upload , Approve for Teams or Users</Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            style={styles.configureBtn}
          >
            <Text style={styles.configureBtnText}>Configure</Text>
          </Pressable>
          <Pressable
            style={styles.uploadBtn}
            onPress={() => router.push("/(admin)/workzones/upload-plan")}
          >
            <Text style={styles.uploadBtnText}>Upload Beatplan</Text>
          </Pressable>
        </View>

      </View>

      {/* MAIN WHITE CARD */}
      <View style={styles.mainCard}>

        {/* TABS & ACTIONS */}
        <View style={styles.cardHeader}>
          <View style={styles.tabsContainer}>
            <Pressable onPress={() => setActiveTab("Pending Approval")} style={[styles.tab, activeTab === "Pending Approval" && styles.selectedTab]}>
              <Text style={[styles.tabText, activeTab === "Pending Approval" && styles.activeTabText]}>Approval Requests</Text>
            </Pressable>
          </View>

          <View style={styles.tableActions}>
            <Pressable
              style={[styles.actionBtn, filteredApprovals.length === 0 && { opacity: 0.5 }]}
              onPress={downloadCSV}
              disabled={filteredApprovals.length === 0}
            >
              <DownloadIcon size={12} color={appTheme.COLORS.color1E1E1E} />
              <Text style={styles.actionBtnText}>Download</Text>
            </Pressable>

            <Pressable
              onPress={() => setModalState({ isOpen: true, type: "reject" })}
              disabled={selectedRoutes.length === 0}
              style={[
                styles.actionBtn,
                // styles.rejectBtn,
                selectedRoutes.length === 0 && { opacity: 0.5 }
              ]}
            >
              <Text style={styles.actionBtnText}>Reject</Text>
            </Pressable>

            <Pressable
              style={[
                styles.actionBtn,
                // styles.approveBtn,
                selectedRoutes.length === 0 && { opacity: 0.5 }
              ]}
              onPress={() => setModalState({ isOpen: true, type: "approve" })}
              disabled={selectedRoutes.length === 0}
            >
              <Text style={styles.actionBtnText}>Approve</Text>
            </Pressable>

          </View>
        </View>

        {/* FILTERS (Now including Date Dropdown) */}
        <View style={styles.filtersRow}>
          <FilterInputColumn
            flex={1.8}
            label="User Name"
            placeholder="Search by Name"
            icon={<SearchIcon size={15} color={appTheme.COLORS.color8C8C8C} />}
            value={userNameFilter}
            onChangeText={setUserNameFilter}
          />
          <FilterInputColumn flex={1} label="HGPD Code" placeholder="Search by HGPD Code" value={hgpdCodeFilter}
            onChangeText={setHgpdCodeFilter} />
          <FilterInputColumn flex={1} label="Reporting Person" placeholder="Search by Reporting Person" value={reportingPersonFilter}
            onChangeText={setReportingPersonFilter} />
          <FilterInputColumn flex={1} label="Uploaded By" placeholder="Search Uploaded by" value={uploadedByFilter}
            onChangeText={setUploadedByFilter} />

          {/* 👉 NEW: Date Sorting Column */}
          <View style={{ flex: 1, zIndex: 1000, position: 'relative' }}>
            <Text style={styles.colHeader}>Date</Text>
            <Pressable
              style={[styles.inputBox, { justifyContent: 'space-between' }]}
              onPress={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
            >
              <Text style={styles.inputText}>{sortOrder === "recent" ? "Recent" : "Oldest"}</Text>
              <ChevronDownIcon size={12} color={appTheme.COLORS.color1E1E1E} />
            </Pressable>

            {/* Date Sort Dropdown Menu */}
            {isSortDropdownOpen && (
              <View style={styles.sortDropdown}>
                <Pressable
                  style={styles.sortOption}
                  onPress={() => { setSortOrder("recent"); setIsSortDropdownOpen(false); }}
                >
                  <Text style={[styles.sortText, sortOrder === "recent" && styles.sortTextActive]}>Recent First</Text>
                  {sortOrder === "recent" && <CheckCircle2Icon size={12} color={appTheme.COLORS.color1E1E1E} />}
                </Pressable>
                <Pressable
                  style={styles.sortOption}
                  onPress={() => { setSortOrder("oldest"); setIsSortDropdownOpen(false); }}
                >
                  <Text style={[styles.sortText, sortOrder === "oldest" && styles.sortTextActive]}>Oldest First</Text>
                  {sortOrder === "oldest" && <CheckCircle2Icon size={12} color={appTheme.COLORS.color1E1E1E} />}
                </Pressable>
              </View>
            )}
          </View>

          {/* Status column dropdown */}
          <View style={{ flex: 1, zIndex: 999 }}>
            <Text style={styles.colHeader}>Status</Text>
            <StatusDropdown
              selectedStatus={statusFilter}
              onSelect={setStatusFilter}
            />
          </View>
        </View>

        {/* DATA TABLE */}
        <ScrollView style={styles.tableScroll} showsVerticalScrollIndicator={true}>
          {renderContent()}
        </ScrollView>
      </View>

      {/* CONFIRMATION MODALS */}
      <Modal visible={modalState.isOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {modalState.type === "approve" ? <CheckCircle2Icon size={29} color={appTheme.COLORS.color09AE35} /> : <AlertCircleIcon size={29} color={appTheme.COLORS.colorAC2929} />}
            <View style={styles.modalText}>
              <Text style={styles.modalTitle}>Are you sure?</Text>
              <Text style={styles.modalSub}>
                Are you sure you want to <Text style={{ color: modalState.type === "approve" ? appTheme.COLORS.color09AE35 : appTheme.COLORS.colorAC2929, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold }}>{modalState.type === "approve" ? "Approve" : "Reject"}</Text> the selected beat plan?
              </Text>
            </View>

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalBtnYes, isApproving && { opacity: 0.7 }]}
                onPress={handleConfirmAction}
                disabled={isApproving}
              >
                <Text style={styles.modalBtnYesText}>Yes</Text>
              </Pressable>

              <Pressable style={styles.modalBtnNo} onPress={() => setModalState(prev => ({ ...prev, isOpen: false }))}>
                <Text style={styles.modalBtnNoText}>No</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    backgroundColor: appTheme.COLORS.colorF4F8FC
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 8,
    padding: 12,
    paddingRight: 9,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerText: {
    flex: 1,
    gap: 8,
  },
  pageTitle: {
    fontSize: appTheme.SIZES.fontSizeM,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  pageSubtitle: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color8C8C8C,
    marginTop: 3,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },
  headerActions: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },

  configureBtn: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingHorizontal: 16,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: appTheme.COLORS.color1E1E1E,
  },
  configureBtnText: {
    color: appTheme.COLORS.color1E1E1E,
    fontSize: appTheme.SIZES.fontSizeXM,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  uploadBtn: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    paddingHorizontal: 16,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  uploadBtnText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: appTheme.SIZES.fontSizeXM,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },

  mainCard: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 8,
    paddingHorizontal: 12,
    shadowColor: appTheme.COLORS.color000000,
    shadowOpacity: 0.03,
    shadowRadius: 7,
    elevation: 2,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 18,
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 17,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
  },
  tab: {
    position: 'relative',
    paddingTop: 4,
    paddingBottom: 12,
    paddingInline: 6,
  },
  selectedTab: {
    borderBottomWidth: 3,
    borderBottomColor: appTheme.COLORS.color1E1E1E,
  },
  tabText: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  activeTabText: {
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },

  tableActions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 6,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  actionBtnText: {
    color: appTheme.COLORS.color1E1E1E,
    fontSize: appTheme.SIZES.fontSizeXM,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  // rejectBtn: {
  //   backgroundColor: appTheme.COLORS.colorFFE2E2,
  //   borderColor: appTheme.COLORS.colorF03726,
  // },
  // rejectBtnText: {
  //   color: appTheme.COLORS.colorF03726,
  //   fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  // },
  // approveBtn: {
  //   backgroundColor: appTheme.COLORS.colorE7FFEE,
  //   borderColor: appTheme.COLORS.color09AE35,
  // },
  approveBtnText: {
    color: appTheme.COLORS.color09AE35,
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },

  filtersRow: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    paddingVertical: 16,
    zIndex: 1000,
    gap: 8,
  },

  colHeader: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color1E1E1E,
    marginBottom: 6,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 6,
    padding: 8,
    paddingLeft: 12,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  input: {
    flex: 1,
    fontSize: appTheme.SIZES.fontSizeXXS,
    color: appTheme.COLORS.color1E1E1E,
    outlineStyle: 'none',
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  } as any,
  inputText: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color8C8C8C,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },

  // 👉 NEW: Dropdown Styles for Date Sorting
  sortDropdown: {
    position: 'absolute',
    top: 55,
    left: 0,
    right: 0,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 6,
    zIndex: 1001,
    boxShadow: '0px 3px 9px rgba(0, 0, 0, 0.1)',
  },
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 9,
  },
  sortText: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },
  sortTextActive: {
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },

  tableScroll: {
    flex: 1,
  },
  dataRow: {
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
    gap: 15,
  },
  leftCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    justifyContent: 'flex-start'
  },
  avatarAndUser: {
    alignItems: 'center',
    gap: 8,
    flexDirection: 'row',
  },
  cell: {
    justifyContent: 'flex-start',
    flex: 1,
    alignItems: 'center',
  },
  rightCell: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end'
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 32,
    backgroundColor: appTheme.COLORS.colorE7FFEE,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },
  cellBold: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  cellBoldUppercase: {
    fontSize: appTheme.SIZES.fontSizeXXS,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    textTransform: 'uppercase',
  },
  cellSub: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color8C8C8C,
    marginTop: 1,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },
  cellText: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    flexWrap: 'wrap',
    textAlign: 'center',
  },

  expandedWrapper: {
    paddingLeft: 50,
    paddingTop: 9,
    paddingBottom: 12,
    gap: 7,
    width: '90%'
  },
  childCard: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingLeft: 13,
    paddingRight: 12,
    borderWidth: 1,
    borderRadius: 6,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    marginBottom: 7,
  },
  verticalLine: {
    position: "absolute",
    left: CONNECTOR_LEFT_OFFSET,
    top: -9,
    bottom: 0,
    width: VERTICAL_LINE_WIDTH,
    backgroundColor: LINE_COLOR,
    zIndex: -1,
  },

  horizontalStub: {
    position: "absolute",
    left: CONNECTOR_LEFT_OFFSET,
    top: "50%",
    width: HORIZONTAL_STUB_WIDTH,
    height: VERTICAL_LINE_WIDTH,
    backgroundColor: LINE_COLOR,
    transform: [{ translateY: -VERTICAL_LINE_WIDTH / 2 }],
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
    zIndex: -1,
  },
  childCardLeft: {
    flexDirection: 'row',
    paddingLeft: 3,
    gap: 12,
  },
  childImage: {
    width: 32,
    height: 32,
    borderRadius: 30,
    marginRight: 9,
  },
  childLabel: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color1E1E1E,
    marginBottom: 3,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  childValue: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 11,
    paddingVertical: 42,
    paddingHorizontal: 50,
    gap: 24,
    alignItems: 'center',
    shadowColor: appTheme.COLORS.color000000,
    shadowOpacity: 0.1,
    shadowRadius: 29,
    elevation: 10,
  },
  modalText: {
    gap: 12,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: appTheme.SIZES.fontSizeL,
    color: appTheme.COLORS.color1E1E1E,

    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  modalSub: {
    maxWidth: 250,
    fontSize: appTheme.SIZES.fontSizeM,
    color: appTheme.COLORS.color545454,
    textAlign: 'center',
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },
  modalActions: {
    flexDirection: 'row',
    flex: 1,
    gap: 24,
  },
  modalBtnYes: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 12,
    width: 160,
    paddingVertical: 14,
    paddingHorizontal: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBtnYesText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: appTheme.SIZES.fontSizeL,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  modalBtnNo: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 12,
    width: 160,
    paddingVertical: 14,
    paddingHorizontal: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBtnNoText: {
    color: appTheme.COLORS.color1E1E1E,
    fontSize: appTheme.SIZES.fontSizeL,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
});