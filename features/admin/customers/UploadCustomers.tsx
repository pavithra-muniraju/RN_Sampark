import appTheme from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import DownloadIcon from "@images/svg/DownloadIcon.svg";
import FileUploadIcon from "@images/svg/FileUploadIcon.svg";
import { CheckCircle2, Trash2, XCircle } from "lucide-react-native";
import React from "react";
import {
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";
import { UploadError, useBeatPlanUpload } from "../workzones/hooks/useBeatPlanUpload";

const TrashIcon = Trash2 as any;
const XCircleIcon = XCircle as any;
const CheckIcon = CheckCircle2 as any;

export default function UploadCustomers() {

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
    return (
        <ScrollView style={styles.container} contentContainerStyle={{ flex: 1 }}>
            <View style={styles.headerRow}></View>

            <View style={styles.uploadCard}>
                <View style={{ marginBottom: 32 }}>
                    <Text style={styles.pageTitle}>Upload Customers</Text>
                    <Text style={styles.pageSubtitle}>
                        Upload multiple customers using template
                    </Text>
                </View>

                {/* DOWNLOAD TEMPLATE */}
                <View style={styles.downloadZone}>
                    <View style={styles.zoneContent}>
                        <DownloadIcon
                            width={32}
                            height={32}
                            color={appTheme.COLORS.color1E1E1E}
                        />
                        <View style={styles.zoneTextGroup}>
                            <Text style={styles.zoneTitle}>Click Here</Text>
                            <Text style={styles.zoneSubtitle}>
                                To download customer template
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
                        <FileUploadIcon width={32} height={32} color="#1E1E1E" />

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

                                <Text
                                    style={[
                                        styles.fileStats,
                                        uploadSummary?.failed
                                            ? { color: appTheme.COLORS.colorAC2929 }
                                            : null,
                                    ]}
                                >
                                    {uploadSummary ? uploadSummary.failed > 0 ? "" : "Upload successful" : uploadState === "ready" ? "File ready" : ""}
                                </Text>
                            </View>


                            <View style={{ flexDirection: "row", gap: 12 }}>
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
                                        size={20}
                                        color={appTheme.COLORS.color545454}
                                    />
                                </Pressable>
                            </View>
                        </View>
                        {uploadSummary?.failed ? <View style={{ flexDirection: "row", alignItems: "center", alignSelf: 'flex-end', marginEnd: 80, gap: 4 }}>
                            <View style={{ backgroundColor: appTheme.COLORS.colorF03726, width: 14, height: 14, borderRadius: 9, justifyContent: "center", alignItems: "center" }}>
                                <Text style={{ fontSize: 9, color: 'white' }}>i</Text>
                            </View>

                            {/* <Ionicons name="warning" size={14} color={appTheme.COLORS.colorF03726} style={{ marginLeft: 6 }} /> */}
                            <Text style={{ color: appTheme.COLORS.colorF03726, fontSize: 12 }}>Upload Error</Text>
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
                                        <XCircleIcon size={14} color={appTheme.COLORS.colorAC2929} />
                                    ) : (
                                        <CheckIcon size={14} color={appTheme.COLORS.color09AE35} />
                                    ))}
                            </Text>

                            <Text style={[styles.th, { flex: 1.3 }]}>
                                plan_start_date{" "}
                                {showValidationIcons &&
                                    (uploadErrors.some((e: UploadError) => e.columnNumber === 2) ? (
                                        <XCircleIcon size={14} color={appTheme.COLORS.colorAC2929} />
                                    ) : (
                                        <CheckIcon size={14} color={appTheme.COLORS.color09AE35} />
                                    ))}
                            </Text>

                            <Text style={[styles.th, { flex: 1.3 }]}>
                                plan_end_date{" "}
                                {showValidationIcons &&
                                    (uploadErrors.some((e: UploadError) => e.columnNumber === 3) ? (
                                        <XCircleIcon size={14} color={appTheme.COLORS.colorAC2929} />
                                    ) : (
                                        <CheckIcon size={14} color={appTheme.COLORS.color09AE35} />
                                    ))}
                            </Text>

                            <Text style={[styles.th, { flex: 1.5 }]}>
                                customer_id{" "}
                                {showValidationIcons &&
                                    (uploadErrors.some((e: UploadError) => e.columnNumber === 4) ? (
                                        <XCircleIcon size={14} color={appTheme.COLORS.colorAC2929} />
                                    ) : (
                                        <CheckIcon size={14} color={appTheme.COLORS.color09AE35} />
                                    ))}
                            </Text>

                            <Text style={[styles.th, { flex: 1.2 }]}>
                                plan_only_date{" "}
                                {showValidationIcons &&
                                    (uploadErrors.some((e: UploadError) => e.columnNumber === 5) ? (
                                        <XCircleIcon size={14} color={appTheme.COLORS.colorAC2929} />
                                    ) : (
                                        <CheckIcon size={14} color={appTheme.COLORS.color09AE35} />
                                    ))}
                            </Text>

                            <Text style={[styles.th, { flex: 0.6 }]}>
                                days{" "}
                                {showValidationIcons &&
                                    (uploadErrors.some((e: UploadError) => e.columnNumber === 6) ? (
                                        <XCircleIcon size={14} color={appTheme.COLORS.colorAC2929} />
                                    ) : (
                                        <CheckIcon size={14} color={appTheme.COLORS.color09AE35} />
                                    ))}
                            </Text>
                        </View>

                        <ScrollView style={{ flex: 1, paddingHorizontal: 16 }}>
                            {parsedData.map((row, idx) => (
                                <View key={idx} style={styles.previewTableRow}>
                                    {/* 
                  <View
                    style={[
                      styles.cell,
                      getCellError(idx, 2) && styles.errorCell,
                      { flex: 1.5 },
                    ]}
                  >
                    <Text style={styles.td}>{row.plan_start_date}</Text>
                  </View> */}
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
                            <Ionicons name="close" size={18} color={appTheme.COLORS.color1E1E1E} />
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </ScrollView>)
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 12,
        backgroundColor: appTheme.COLORS.colorF4F8FC,
    },
    headerRow: {
        // marginBottom: 24
    },
    pageTitle: {
        fontSize: 20,
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
    },
    pageSubtitle: {
        fontSize: 14,
        color: appTheme.COLORS.color8C8C8C,
        marginTop: 4,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    },

    uploadCard: {
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 12,
        paddingVertical: 32,
        paddingHorizontal: 52,
        // alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
        flex: 1,
        overflow: 'scroll'
    },

    downloadZone: {
        width: "75%",
        height: 200,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
    },
    uploadZone: {
        width: "75%",
        height: 200,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        justifyContent: "center",
        alignItems: "center",
    },

    zoneContent: {
        alignItems: "center",
        gap: 16
    },
    zoneTextGroup: {
        alignItems: "center",
        // gap: 6
    },
    zoneTitle: {
        fontSize: 18,
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    },
    zoneSubtitle: {
        fontSize: 15,
        color: appTheme.COLORS.color545454,
        textAlign: "center",
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
        marginTop: 4
    },

    darkBtn: {
        backgroundColor: appTheme.COLORS.color1E1E1E,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        marginTop: 8,
    },
    darkBtnText: {
        color: appTheme.COLORS.colorFFFFFF,
        fontSize: 14,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    },

    progressContainer: {
        width: "75%",
        marginTop: 20,
        gap: 8,
        backgroundColor: appTheme.COLORS.colorF7F7F7,
        padding: 20,
        borderRadius: 16
    },
    progressTextRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
    },
    fileName: {
        fontSize: 16,
        fontWeight: "700",
        color: appTheme.COLORS.color1E1E1E
    },
    fileStats: {
        fontSize: 14,
        color: '"#777"',
        marginTop: 2,
    },

    progressBarTrack: {
        height: 6,
        backgroundColor: "#EEE",
        borderRadius: 3,
        overflow: "hidden",
    },
    progressBarFill: {
        height: "100%",
        backgroundColor: "#09AE35",
        borderRadius: 3
    },

    viewFileBtn: {
        borderWidth: 1,
        borderColor: "#DDD",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 6,
    },
    viewFileBtnError: {
        borderColor: appTheme.COLORS.colorF03726,
        backgroundColor: "transparent",
    },
    viewFileText: {
        fontSize: 14,
        color: "#1E1E1E",
        fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
    },

    errorTextBelow: {
        color: appTheme.COLORS.colorF03726,
        fontSize: 13,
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
        height: Platform.OS === "web" ? 560 : "80%",
        backgroundColor: "#FFF",
        borderRadius: 20,
        overflow: "visible",
    },
    closeBtn: {
        position: "absolute",
        zIndex: 1000,
        right: -50,
        height: 32,
        width: 32,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: appTheme.COLORS.colorFFFFFF,
    },
    summaryHeader: {
        padding: 16,
        backgroundColor: "#FFF5F5",
        borderBottomWidth: 1,
        borderColor: "#EEE",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },
    summaryTitle: {
        fontWeight: "600",
        color: "#AC2929"
    },
    summarySubtitle: {
        color: "#555",
        marginTop: 4
    },
    previewTableHeader: {
        flexDirection: "row",
        paddingVertical: 14,
        paddingHorizontal: 20,
        backgroundColor: "#F9F9F9",
        borderBottomWidth: 1,
        borderBottomColor: "#EEE",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    th: {
        fontSize: 16,
        color: appTheme.COLORS.color1E1E1E,
        textAlign: 'center',
        fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
        alignItems: 'center'
    },
    previewTableRow: {
        flexDirection: "row",
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F0",
    },
    errorRow: {
        backgroundColor: "#FFF5F5"
    },
    // errorCell: {
    //   flex: 1,
    //   flexDirection: "row",
    //   alignItems: "center"
    // },
    td: {
        fontSize: 16,
        color: appTheme.COLORS.color1E1E1E,
        textAlign: 'center',
        fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
    },
    noDataText: {
        textAlign: "center",
        marginTop: 40,
        color: "#999",
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    },
    trashIconContainer: {
        borderWidth: 1,
        borderColor: appTheme.COLORS.color000000,
        padding: 6,
        borderRadius: 8
    },
    errorCell: {
        color: appTheme.COLORS.colorAC2929,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    }
});