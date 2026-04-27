// UploadPlanScreen.tsx
import appTheme from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import DownloadIcon from "@images/svg/DownloadIcon.svg";
import FileUploadIcon from "@images/svg/FileUploadIcon.svg";
import { CheckCircle2, Trash2, XCircle } from "lucide-react-native";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { UploadError, useBeatPlanUpload } from "./hooks/useBeatPlanUpload";

const TrashIcon = Trash2 as any;
const XCircleIcon = XCircle as any;
const CheckIcon = CheckCircle2 as any;

export default function UploadPlanScreen() {
  const {
    uploadState,
    fileName,
    parsedData,
    uploadErrors,
    uploadSummary,
    showReviewModal,
    isGenerating,
    handleDownloadTemplate,
    pickCSVFile,
    submitForApproval,
    setShowReviewModal,
    resetUpload,
    closeReviewModal,
  } = useBeatPlanUpload();

  const isReadyForSubmit = uploadState === "ready";
  const showValidationIcons = Boolean(uploadSummary);

  const getCellError = (rowIndex: number, col: number) => {
    return uploadErrors.find(
      (e) => e.rowNumber === rowIndex + 1 && e.columnNumber === col
    );
  };

  let uploadText: string;

  if (!uploadSummary) {
    uploadText = uploadState === "ready" ? "File ready" : "";
  } else if (uploadSummary.failed > 0) {
    uploadText = "";
  } else {
    uploadText = "Upload successful";
  }

  const uploadTextStyle = uploadSummary?.failed
    ? { color: appTheme.COLORS.colorAC2929 }
    : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ flex: 1 }}>

      <View style={styles.uploadCard}>
        <View style={styles.headerRow}>
          <Text style={styles.pageTitle}>Upload Plan</Text>
          <Text style={styles.pageSubtitle}>
            Upload a beat plan for scheduling approval
          </Text>
        </View>

        {/* DOWNLOAD TEMPLATE */}
        <View style={styles.downloadZone}>
          <View style={styles.zoneContent}>
            <DownloadIcon
              width={23} // Scaled from 32
              height={23} // Scaled from 32
              color={appTheme.COLORS.color1E1E1E}
            />
            <View style={styles.zoneTextGroup}>
              <Text style={styles.zoneTitle}>Click Here</Text>
              <Text style={styles.zoneSubtitle}>
                To download beatplan template
              </Text>
            </View>

            <Pressable
              style={styles.darkBtn}
              onPress={handleDownloadTemplate}
              disabled={isGenerating}
            >
              <Text style={styles.darkBtnText}>
                {isGenerating ? "Downloading..." : "Download"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* UPLOAD ZONE */}
        <View style={styles.uploadZone}>
          <View style={styles.zoneContent}>
            <FileUploadIcon width={23} height={23} color="#1E1E1E" /> {/* Scaled from 32 */}

            <View style={styles.zoneTextGroup}>
              <Text style={styles.zoneTitle}>
                {isReadyForSubmit
                  ? "File ready for submission"
                  : "Select data file"}
              </Text>

              <Text style={styles.zoneSubtitle}>
                File size should not be up to 10MB (.CSV)
              </Text>
            </View>

            <Pressable
              disabled={uploadSummary?.failed}
              style={[styles.darkBtn,
              isReadyForSubmit ? { backgroundColor: appTheme.COLORS.colorE7FFEE, borderColor: appTheme.COLORS.color09AE35, borderWidth: 1 }
                : null,
              uploadSummary?.failed ? { backgroundColor: appTheme.COLORS.color8C8C8C, borderColor: appTheme.COLORS.color8C8C8C, borderWidth: 1 } : null]
              }
              onPress={isReadyForSubmit ? submitForApproval : pickCSVFile}
            >
              <Text style={[styles.darkBtnText, isReadyForSubmit ? { color: appTheme.COLORS.color09AE35 } : null, uploadSummary?.failed ? { color: appTheme.COLORS.colorFFFFFF } : null]}>
                {isReadyForSubmit ? "Submit For Approval" : "Choose & Upload"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* FILE INFO */}
        {fileName && uploadState !== "idle" && (
          <View style={styles.progressContainer}>
            <View style={styles.progressTextRow}>
              <View>
                <Text style={styles.fileName}>{fileName}</Text>

                <Text style={[styles.fileStats, uploadTextStyle]}>
                  {uploadText}
                </Text>
              </View>

              <View style={{ flexDirection: "row", gap: 9 }}> {/* Scaled from 12 */}
                <View>
                  <Pressable
                    onPress={() => setShowReviewModal(true)}
                    style={[
                      styles.viewFileBtn,
                      uploadSummary?.failed && styles.viewFileBtnError,
                    ]}
                  >
                    <Text style={styles.viewFileText}>View Uploaded File</Text>
                  </Pressable>
                </View>

                <Pressable
                  onPress={resetUpload}
                  style={styles.trashIconContainer}
                >
                  <TrashIcon
                    size={15} // Scaled from 20
                    color={appTheme.COLORS.color545454}
                  />
                </Pressable>
              </View>
            </View>
            {uploadSummary?.failed ? <View style={{ flexDirection: "row", alignItems: "center", alignSelf: 'flex-end', marginEnd: 58, gap: 3 }}> {/* Scaled from 80, 4 */}
              <View style={{ backgroundColor: appTheme.COLORS.colorF03726, width: 10, height: 10, borderRadius: 5, justifyContent: "center", alignItems: "center" }}> {/* Scaled from 14, 14, 9 */}
                <Text style={{ fontSize: 7, color: 'white' }}>i</Text> {/* Scaled from 9 */}
              </View>

              <Text style={{ color: appTheme.COLORS.colorF03726, fontSize: appTheme.FONT_SIZES.paragraph5 }}>Upload Error</Text> {/* 👉 Mapped 12px to 8px */}
            </View>
              :
              <></>}
          </View>
        )}
      </View>

      {/* REVIEW MODAL (UNCHANGED) */}
      <Modal visible={showReviewModal} transparent animationType="fade">
        <View style={[styles.modalOverlay, { flexDirection: 'row', alignItems: 'flex-start' }]}>
          <View style={[styles.tableModal, { alignSelf: 'center' }]}>

            {uploadSummary && uploadSummary.failed > 0 && (
              <View style={styles.summaryHeader}>
                <Text style={styles.summaryTitle}>
                  Validation Failed • {uploadSummary.failed} of{" "}
                  {uploadSummary.processed} rows have issues
                </Text>
                <Text style={styles.summarySubtitle}>
                  Please fix the highlighted rows and upload again.
                </Text>
              </View>
            )}

            {/* TABLE HEADER */}
            <View style={styles.previewTableHeader}>
              <Text style={[styles.th, { flex: 1 }]}>
                user_br_id{" "}
                {showValidationIcons &&
                  (uploadErrors.some((e: UploadError) => e.columnNumber === 1) ? (
                    <XCircleIcon size={10} color={appTheme.COLORS.colorAC2929} /> // Scaled from 14
                  ) : (
                    <CheckIcon size={10} color={appTheme.COLORS.color09AE35} /> // Scaled from 14
                  ))}
              </Text>

              <Text style={[styles.th, { flex: 1.3 }]}>
                plan_start_date{" "}
                {showValidationIcons &&
                  (uploadErrors.some((e: UploadError) => e.columnNumber === 2) ? (
                    <XCircleIcon size={10} color={appTheme.COLORS.colorAC2929} /> // Scaled from 14
                  ) : (
                    <CheckIcon size={10} color={appTheme.COLORS.color09AE35} /> // Scaled from 14
                  ))}
              </Text>

              <Text style={[styles.th, { flex: 1.3 }]}>
                plan_end_date{" "}
                {showValidationIcons &&
                  (uploadErrors.some((e: UploadError) => e.columnNumber === 3) ? (
                    <XCircleIcon size={10} color={appTheme.COLORS.colorAC2929} /> // Scaled from 14
                  ) : (
                    <CheckIcon size={10} color={appTheme.COLORS.color09AE35} /> // Scaled from 14
                  ))}
              </Text>

              <Text style={[styles.th, { flex: 1.5 }]}>
                customer_id{" "}
                {showValidationIcons &&
                  (uploadErrors.some((e: UploadError) => e.columnNumber === 4) ? (
                    <XCircleIcon size={10} color={appTheme.COLORS.colorAC2929} /> // Scaled from 14
                  ) : (
                    <CheckIcon size={10} color={appTheme.COLORS.color09AE35} /> // Scaled from 14
                  ))}
              </Text>

              <Text style={[styles.th, { flex: 1.2 }]}>
                plan_only_date{" "}
                {showValidationIcons &&
                  (uploadErrors.some((e: UploadError) => e.columnNumber === 5) ? (
                    <XCircleIcon size={10} color={appTheme.COLORS.colorAC2929} /> // Scaled from 14
                  ) : (
                    <CheckIcon size={10} color={appTheme.COLORS.color09AE35} /> // Scaled from 14
                  ))}
              </Text>

              <Text style={[styles.th, { flex: 0.6 }]}>
                days{" "}
                {showValidationIcons &&
                  (uploadErrors.some((e: UploadError) => e.columnNumber === 6) ? (
                    <XCircleIcon size={10} color={appTheme.COLORS.colorAC2929} /> // Scaled from 14
                  ) : (
                    <CheckIcon size={10} color={appTheme.COLORS.color09AE35} /> // Scaled from 14
                  ))}
              </Text>
            </View>

            <ScrollView style={{ flex: 1, paddingHorizontal: 12 }}> {/* Scaled from 16 */}
              {parsedData.map((row, idx) => (
                <View key={`${row.customer_external_id}-${idx}`} style={styles.previewTableRow}>
                  <Text style={[styles.td, { flex: 1 }, getCellError(idx, 1) && styles.errorCell,]}>
                    {row.user_br_id || "-"}
                  </Text>
                  <Text style={[styles.td, { flex: 1.5 }, getCellError(idx, 2) && styles.errorCell,]}>
                    {row.plan_start_date}
                  </Text>
                  <Text style={[styles.td, { flex: 1.5 }, getCellError(idx, 3) && styles.errorCell,]}>
                    {row.plan_end_date}
                  </Text>
                  <Text style={[styles.td, { flex: 1.5 }, getCellError(idx, 4) && styles.errorCell,]}>
                    {row.customer_external_id}
                  </Text>
                  <Text style={[styles.td, { flex: 1 }, getCellError(idx, 5) && styles.errorCell,]}>
                    {row.plan_onlyon_date}
                  </Text>
                  <Text style={[styles.td, { flex: 0.6 }, getCellError(idx, 6) && styles.errorCell,]}>
                    {row.days}
                  </Text>
                </View>
              ))}
            </ScrollView>
            <Pressable style={styles.closeBtn} onPress={closeReviewModal}>
              <Ionicons name="close" size={13} color={appTheme.COLORS.color1E1E1E} /> {/* Scaled from 18 */}
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  headerRow: {
    gap: 8,
    // marginBottom: 18 // Scaled from 24
  },
  pageTitle: {
    fontSize: appTheme.SIZES.fontSizeM, // 👉 Mapped 20px to 14px
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  pageSubtitle: {
    fontSize: appTheme.SIZES.fontSizeXM, // 👉 Mapped 14px to 10px
    color: appTheme.COLORS.color8C8C8C,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },

  uploadCard: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    gap: 12,
    borderRadius: 8,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 9,
    elevation: 3,
    flex: 1,
    overflow: 'scroll'
  },

  downloadZone: {
    maxWidth: 600,
    paddingVertical: 24,
    paddingHorizontal: 200,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    justifyContent: "center",
    alignItems: "center",
  },
  uploadZone: {
    maxWidth: 600,
    paddingVertical: 24,
    paddingHorizontal: 200,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    justifyContent: "center",
    alignItems: "center",
  },

  zoneContent: {
    alignItems: "center",
    gap: 12 // Scaled from 16
  },
  zoneTextGroup: {
    alignItems: "center",
  },
  zoneTitle: {
    fontSize: appTheme.SIZES.fontSizeXM, // 👉 Mapped 18px to 13px
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  zoneSubtitle: {
    fontSize: appTheme.SIZES.fontSizeXM, // 👉 Mapped 15px to 10px
    color: appTheme.COLORS.color545454,
    textAlign: "center",
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    marginTop: 3 // Scaled from 4
  },

  darkBtn: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    paddingHorizontal: 18, // Scaled from 24
    paddingVertical: 9, // Scaled from 12
    borderRadius: 6, // Scaled from 8
    marginTop: 6, // Scaled from 8
  },
  darkBtnText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: appTheme.SIZES.fontSizeXXS, // 👉 Mapped 14px to 10px
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },

  progressContainer: {
    maxWidth: 600,
    gap: 6, // Scaled from 8
    backgroundColor: appTheme.COLORS.colorF7F7F7,
    padding: 12,
    borderRadius: 8
  },
  progressTextRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
  fileName: {
    fontSize: appTheme.SIZES.fontSizeXM, // 👉 Mapped 16px to 12px
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    color: appTheme.COLORS.color1E1E1E
  },
  fileStats: {
    fontSize: appTheme.SIZES.fontSizeXM,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    color: appTheme.COLORS.color545454,
    marginTop: 1, // Scaled from 2
  },

  progressBarTrack: {
    height: 4, // Scaled from 6
    backgroundColor: "#EEE",
    borderRadius: 2, // Scaled from 3
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#09AE35",
    borderRadius: 2 // Scaled from 3
  },

  viewFileBtn: {
    borderWidth: 1,
    borderColor: "#DDD",
    paddingHorizontal: 10, // Scaled from 14
    paddingVertical: 6, // Scaled from 8
    borderRadius: 4, // Scaled from 6
  },
  viewFileBtnError: {
    borderColor: appTheme.COLORS.colorF03726,
    backgroundColor: "transparent",
  },
  viewFileText: {
    fontSize: appTheme.SIZES.fontSizeXXS, // 👉 Mapped 14px to 10px
    color: "#1E1E1E",
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },

  errorTextBelow: {
    color: appTheme.COLORS.colorF03726,
    fontSize: appTheme.SIZES.fontSizeXXS, // 👉 Mapped 13px to 10px
    textAlign: "right",
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  tableModal: {
    width: Platform.OS === "web" ? '70%' : "92%",
    height: Platform.OS === "web" ? 408 : "80%", // Scaled from 560
    backgroundColor: "#FFF",
    borderRadius: 15, // Scaled from 20
    overflow: "visible",
  },
  closeBtn: {
    position: "absolute",
    zIndex: 1000,
    right: -36, // Scaled from -50
    height: 23, // Scaled from 32
    width: 23, // Scaled from 32
    borderRadius: 12, // Scaled from 16
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  summaryHeader: {
    padding: 12, // Scaled from 16
    backgroundColor: "#FFF5F5",
    borderBottomWidth: 1,
    borderColor: "#EEE",
    borderTopLeftRadius: 15, // Scaled from 20
    borderTopRightRadius: 15 // Scaled from 20
  },
  summaryTitle: {
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, // Replaced fontWeight: 600
    color: "#AC2929"
  },
  summarySubtitle: {
    color: "#555",
    marginTop: 3 // Scaled from 4
  },
  previewTableHeader: {
    flexDirection: "row",
    paddingVertical: 10, // Scaled from 14
    paddingHorizontal: 15, // Scaled from 20
    backgroundColor: "#F9F9F9",
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
    borderTopLeftRadius: 15, // Scaled from 20
    borderTopRightRadius: 15, // Scaled from 20
  },
  th: {
    fontSize: appTheme.SIZES.fontSizeXS, // 👉 Mapped 16px to 12px
    color: appTheme.COLORS.color1E1E1E,
    textAlign: 'center',
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
    alignItems: 'center'
  },
  previewTableRow: {
    flexDirection: "row",
    paddingVertical: 10, // Scaled from 14
    paddingHorizontal: 15, // Scaled from 20
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  errorRow: {
    backgroundColor: "#FFF5F5"
  },
  td: {
    fontSize: appTheme.SIZES.fontSizeXS, // 👉 Mapped 16px to 12px
    color: appTheme.COLORS.color1E1E1E,
    textAlign: 'center',
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },
  noDataText: {
    textAlign: "center",
    marginTop: 29, // Scaled from 40
    color: "#999",
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },
  trashIconContainer: {
    borderWidth: 1,
    borderColor: appTheme.COLORS.color000000,
    padding: 4, // Scaled from 6
    borderRadius: 6 // Scaled from 8
  },
  errorCell: {
    color: appTheme.COLORS.colorAC2929,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  }
});