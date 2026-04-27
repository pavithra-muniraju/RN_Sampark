import FloatingDropdown from "@/components/mobile/FloatingDropdown";
import appTheme from "@/constants/theme";
import { formatName } from "@/features/schedule/ScheduledVisitsScreen";
import { useAppSelector } from "@/hooks";
import { useSubmitActivityMutation } from "@/services/listAllActivity.api";
import { showError } from "@/utils/toast";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type InsiderField = {
  FieldId: string;
  fieldName: string;
  fieldInputType: string;
  fieldHeaderValue: string;
  dependsOnOptionId?: string;
  isMandatory?: boolean;
  options?: Option[]; // Added recursive options support
  insiderField?: InsiderField[]; // Added recursive insider field support
};

type Option = {
  optionId: string;
  optionName: string;
  insiderField?: InsiderField[];
};

type FormField = {
  FieldId: string;
  fieldName: string;
  fieldInputType: string;
  fieldHeaderValue: string;
  options?: Option[];
  insiderField?: InsiderField[];
  isMandatory?: boolean;
};

type Section = {
  SectionId: string;
  sectionName: string;
  field: FormField[];
};

type FormResponse = {
  workflowId: string;
  workflowName: string;
  workflowStartDate: string;
  workflowEndDate: string;
  section: Section[];
};

/* -------------------------------------------------------------------------- */
/*                            NORMALIZE HELPER                                */
/* -------------------------------------------------------------------------- */

/**
 * Maps API field input types to the internal types used by the form renderer.
 * e.g. the API returns "DROPDOWN" but the renderer expects "DROP_DOWN".
 */
const normalizeFieldType = (type: string): string => {
  if (type?.toUpperCase() === "DROPDOWN") {
    return "DROP_DOWN";
  }
  return type;
};

/**
 * Recursive helper to normalize a single field (or insider field).
 */
const normalizeField = (f: any): any => {
  return {
    FieldId: String(f.FieldId),
    fieldName: f.fieldName,
    fieldInputType: normalizeFieldType(f.fieldInputType),
    fieldHeaderValue: f.fieldHeaderValue || "",
    isMandatory: f.isMandatory || false,
    dependsOnOptionId: f.dependsOnOptionId ? String(f.dependsOnOptionId) : undefined,
    options: (f.options || []).map((o: any) => ({
      optionId: String(o.optionId),
      optionName: o.optionName,
      insiderField: (o.insiderField || []).map((ins: any) => normalizeField(ins)),
    })),
    insiderField: (f.insiderField || []).map((ins: any) => normalizeField(ins)),
  };
};

/**
 * Normalises an activity object from the API.
 */
const normalizeActivityData = (raw: any): FormResponse => {
  return {
    workflowId: String(raw.workflowId),
    workflowName: raw.workflowName,
    workflowStartDate: raw.workflowStartDate,
    workflowEndDate: raw.workflowEndDate,
    section: (raw.section || []).map((sec: any) => ({
      SectionId: String(sec.SectionId),
      sectionName: sec.sectionName,
      field: (sec.field || []).map((f: any) => normalizeField(f)),
    })),
  };
};

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const AddActivityScreen = () => {
  const user = useAppSelector((state) => state?.auth?.user);
  const params = useLocalSearchParams();
  const [submitActivity, { isLoading: isSubmitting }] = useSubmitActivityMutation();
  const customerName = formatName((params.customerName as string) || "Customer Name");
  const customerCode = (params.customerCode as string) || "";

  // Parse the activity object passed from MoreActivitiesScreen
  const activityData: FormResponse | null = (() => {
    try {
      const raw = params.activityData ? JSON.parse(params.activityData as string) : null;
      return raw ? normalizeActivityData(raw) : null;
    } catch {
      return null;
    }
  })();

  const activityTitle = activityData?.workflowName ?? "Add Activity";

  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});

  // Image Choices Modal
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [activeImageFieldId, setActiveImageFieldId] = useState<string | null>(null);

  const totalSections = activityData?.section?.length ?? 0;
  const currentSection = activityData?.section?.[currentSectionIndex];

  const handleUpdateAnswer = (fieldId: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  const validateSection = (section: Section | undefined) => {
    if (!section) return true;

    let firstError: string | null = null;

    const findFirstError = (f: FormField | InsiderField) => {
      if (firstError) return;

      const value = answers[f.FieldId];
      if (f.isMandatory) {
        const isEmpty = !value || (Array.isArray(value) && value.length === 0);
        if (isEmpty) {
          firstError = f.fieldName;
          return;
        }
      }

      // 10-digit mobile number validation
      if (value && typeof value === 'string') {
        const lowerName = f.fieldName.toLowerCase();
        if (lowerName.includes("mobile") || lowerName.includes("phone") || lowerName.includes("contact number")) {
          const mobileRegex = /^\d{10}$/;
          if (!mobileRegex.test(value)) {
            firstError = `${f.fieldName} should be exactly 10 digits`;
            return;
          }
        }
      }

      // Check insider fields at field level
      const parentValue = answers[f.FieldId]
      if ("insiderField" in f && f.insiderField && f.insiderField.length > 0) {
        for (const insider of f.insiderField) {
          if (firstError) break;

          const options = "options" in f ? (f as FormField).options || [] : [];
          const matchedOption = options.find(o => o.optionId === insider.dependsOnOptionId);

          let isVisible = false;
          if (matchedOption) {
            if (Array.isArray(parentValue)) {
              isVisible = parentValue.includes(matchedOption.optionName);
            } else {
              isVisible = parentValue === matchedOption.optionName;
            }
          } else if (!insider.dependsOnOptionId &&
            (Array.isArray(parentValue) ? parentValue.includes("Others") : parentValue === "Others")) {
            isVisible = true;
          }

          if (isVisible) {
            findFirstError(insider);
          }
        }
      }

      // Check insider fields at option level
      if ("options" in f && f.options) {
        for (const opt of f.options) {
          if (firstError) break;
          const isChecked = Array.isArray(parentValue) ? parentValue.includes(opt.optionName) : parentValue === opt.optionName;
          if (isChecked && opt.insiderField) {
            for (const insider of opt.insiderField) {
              findFirstError(insider);
            }
          }
        }
      }
    };

    for (const f of section.field) {
      if (firstError) break;
      findFirstError(f);
    }

    if (firstError) {
      showError({ title: "Required Field", message: `${firstError} is mandatory. Please fill it.` });
      return false;
    }

    return true;
  };

  // Safety check for empty data
  if (!currentSection) {
    return null;
  }
  const handleCheckboxToggle = (fieldId: string, optionName: string) => {
    setAnswers((prev) => {
      const currentList = Array.isArray(prev[fieldId]) ? prev[fieldId] : [];
      if (currentList.includes(optionName)) {
        return { ...prev, [fieldId]: currentList.filter((f) => f !== optionName) };
      } else {
        return { ...prev, [fieldId]: [...currentList, optionName] };
      }
    });
  };

  const pickImage = async (useCamera: boolean) => {
    setImageModalVisible(false);
    if (!activeImageFieldId) return;

    const permission = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      showError({ title: "Permission", message: "Permission is required to access photos/camera." });
      return;
    }

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      })
      : await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });

    if (!result.canceled) {
      handleUpdateAnswer(activeImageFieldId, result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!activityData) return;

    // Validate all sections before submission
    for (let i = 0; i < activityData.section.length; i++) {
      if (!validateSection(activityData.section[i])) {
        setCurrentSectionIndex(i);
        return;
      }
    }
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    const payload: any = {
      workflowId: Number(activityData.workflowId),
      userCode: user?.user_code ?? "",
      customerCode: customerCode,
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      sections: [] as any[],
    };

    (activityData.section || []).forEach((sec) => {
      const fields: any[] = [];

      const processField = (f: FormField | InsiderField) => {
        const answer = answers[f.FieldId];
        const isMultipleChoice = ["DROP_DOWN", "CHECK_BOX", "RADIO_BUTTON"].includes(f.fieldInputType);

        if (isMultipleChoice) {
          // Build selectedOptionIds as plain number array
          const optionsArray = "options" in f ? f.options || [] : [];
          const selectedOptionIds: number[] = [];

          if (Array.isArray(answer)) {
            answer.forEach((ansText) => {
              const matched = optionsArray.find((o) => o.optionName === ansText);
              if (matched) selectedOptionIds.push(Number(matched.optionId));
            });
          } else if (answer) {
            const matched = optionsArray.find((o) => o.optionName === answer);
            if (matched) selectedOptionIds.push(Number(matched.optionId));
          }

          fields.push({
            fieldId: Number(f.FieldId),
            selectedOptionIds,
          });
        } else {
          // TEXT, NUMERIC, IMAGE → responseText only
          fields.push({
            fieldId: Number(f.FieldId),
            responseText: answer ? String(answer) : "",
          });
        }

        // Handle insider fields at field level
        if ("insiderField" in f && f.insiderField && f.insiderField.length > 0) {
          f.insiderField.forEach((insider) => {
            const dependentOption = f.options?.find((o) => o.optionId === insider.dependsOnOptionId);
            let shouldInclude = false;
            if (dependentOption) {
              if (Array.isArray(answer)) {
                shouldInclude = answer.includes(dependentOption.optionName);
              } else {
                shouldInclude = answer === dependentOption.optionName;
              }
            } else if (
              !insider.dependsOnOptionId &&
              (Array.isArray(answer) ? answer.includes("Others") : answer === "Others")
            ) {
              shouldInclude = true;
            }
            if (shouldInclude) {
              processField(insider);
            }
          });
        }

        // Handle insider fields at option level
        if ("options" in f && f.options) {
          f.options.forEach((opt) => {
            const isChecked = Array.isArray(answer) ? answer.includes(opt.optionName) : answer === opt.optionName;
            if (isChecked && opt.insiderField) {
              opt.insiderField.forEach((insider) => processField(insider));
            }
          });
        }
      };

      sec.field.forEach((f) => processField(f));

      payload.sections.push({
        sectionId: Number(sec.SectionId),
        fields,
      });
    });

    try {
      const response: any = await submitActivity(payload).unwrap();

      if (response?.success) {
        Alert.alert("Success", response?.message || "Activity submitted successfully!", [
          { text: "OK", onPress: () => router.back() },
        ]);
      } else {
        showError({ title: "Error", message: response?.message || "Something went wrong. Please try again." });
      }
    } catch (error: any) {
      console.error("SUBMIT ERROR:", error);
      showError({ title: "Error", message: error?.data?.message || error?.message || "Failed to submit activity. Please check your connection." });
    }
  };

  // ------------------------- RENDER FIELDS ------------------------- //

  const renderTopFloatingInput = (fieldId: string, label: string, type: "TEXT" | "NUMERIC", placeholder: string, maxLength?: number) => {
    return (
      <View style={styles.floatingInputContainer}>
        {label ? (
          <View style={styles.floatingLabelBox}>
            <Text style={styles.floatingLabel}>{label}</Text>
          </View>
        ) : null}
        <TextInput
          style={styles.textInput}
          value={answers[fieldId] || ""}
          onChangeText={(val) => handleUpdateAnswer(fieldId, val)}
          keyboardType={type === "NUMERIC" ? "numeric" : "default"}
          maxLength={maxLength}
        />
      </View>
    );
  };

  const renderDropdown = (field: FormField, isInsider = false) => {
    const selectedVal = answers[field.FieldId] || "";
    const options = (field.options || []).map(opt => ({
      label: opt.optionName,
      value: opt.optionName
    }));

    const label = isInsider ? field.fieldName : (field.fieldHeaderValue || field.fieldName);

    return (
      <View style={{ marginTop: 10 }}>
        <FloatingDropdown
          label={label}
          options={options}
          value={selectedVal}
          onSelect={(val) => handleUpdateAnswer(field.FieldId, val)}
          required={field.isMandatory}
        />
        {/* Render insider fields for the selected option in the dropdown */}
        {(() => {
          const selectedOpt = field.options?.find(o => o.optionName === selectedVal);
          return (
            <View>
              {selectedOpt?.insiderField?.map((inner) => renderField(inner, 0, true))}
            </View>
          );
        })()}
      </View>
    );
  };

  const renderImage = (field: FormField) => {
    const isUploaded = !!answers[field.FieldId];

    return (
      <TouchableOpacity
        style={[styles.imageContainer, isUploaded && styles.imageContainerUploaded]}
        onPress={() => {
          if (!isUploaded) {
            setActiveImageFieldId(field.FieldId);
            setImageModalVisible(true);
          }
        }}
      >
        {isUploaded ? (
          <View style={styles.imageUploadedRow}>
            <View style={styles.imageThumbnail}>
              <Feather name="image" size={24} color={appTheme.COLORS.color888888} />
            </View>
            <View style={styles.imageInfoContainer}>
              <Text style={styles.imageFileName}>Image 03.JPG</Text>
              <Text style={styles.imageFileSize}>84 KB</Text>
            </View>
            <TouchableOpacity onPress={() => handleUpdateAnswer(field.FieldId, null)}>
              <Feather name="trash-2" size={20} color={appTheme.COLORS.colorE23636} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.imagePlaceholderRow}>
            <View style={styles.addIconCircle}>
              <Feather name="plus" size={16} color={appTheme.COLORS.color1E1E1E} />
            </View>
            <View style={styles.imageInfoContainer}>
              <Text style={styles.uploadPlaceholderText}>Upload Picture</Text>
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderField = (field: FormField | InsiderField, index: number, isInsider = false) => {
    const titlePrefix = isInsider ? "" : `Q${index + 1}: `;
    const { fieldInputType } = field;

    let content = null;

    if (fieldInputType === "TEXT" || fieldInputType === "NUMERIC") {
      const lowerName = field.fieldName.toLowerCase();
      const isMobile = lowerName.includes("mobile") || lowerName.includes("phone") || lowerName.includes("contact number");
      const label = isInsider ? field.fieldName : (field.fieldHeaderValue || field.fieldName);
      content = renderTopFloatingInput(field.FieldId, label, fieldInputType as any, field.fieldHeaderValue, isMobile ? 10 : undefined);
    } else if (fieldInputType === "DROP_DOWN") {
      content = renderDropdown(field as FormField, isInsider);
    } else if (fieldInputType === "CHECK_BOX" || fieldInputType === "RADIO_BUTTON") {
      const isRadio = fieldInputType === "RADIO_BUTTON";
      const options = "options" in field ? field.options : [];

      content = (
        <View style={styles.optionsContainer}>
          {options?.map((opt) => {
            const checkedList = answers[field.FieldId] || [];
            const isChecked = Array.isArray(checkedList) ? checkedList.includes(opt.optionName) : checkedList === opt.optionName;

            return (
              <View key={opt.optionId}>
                <TouchableOpacity
                  style={styles.optionRow}
                  onPress={() => {
                    if (isRadio) {
                      handleUpdateAnswer(field.FieldId, opt.optionName);
                    } else {
                      handleCheckboxToggle(field.FieldId, opt.optionName);
                    }
                  }}
                >
                  <View style={[styles.checkNode, isRadio && styles.radioNode, isChecked && styles.checkNodeActive]}>
                    {isChecked && !isRadio && <Feather name="check" size={14} color="#FFF" />}
                    {isChecked && isRadio && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.optionText}>{opt.optionName}</Text>
                </TouchableOpacity>

                {/* Render insider fields (Field Level) */}
                {isChecked && "insiderField" in field && field.insiderField?.map((inner) => {
                  if (inner.dependsOnOptionId === opt.optionId || (opt.optionName === "Others" && !inner.dependsOnOptionId)) {
                    return renderField(inner, 0, true);
                  }
                  return null;
                })}

                {/* Render insider fields (Option Level) */}
                {isChecked && opt.insiderField?.map((inner) => {
                  return renderField(inner, 0, true);
                })}
              </View>
            );
          })}
        </View>
      );
    } else if (fieldInputType === "IMAGE") {
      content = renderImage(field as FormField);
    }

    return (
      <View key={field.FieldId} style={[styles.fieldWrapper, isInsider && { marginTop: 10, marginBottom: 5, paddingLeft: 32 }]}>
        {!isInsider && (
          <Text style={styles.fieldTitle}>
            {titlePrefix}{field.fieldName}{field.isMandatory ? ' *' : ''}
          </Text>
        )}
        {content}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Feather name="arrow-left" size={24} color={appTheme.COLORS.color000000} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{activityTitle}</Text>
        </View>

        <View style={styles.activityForContainer}>
          <Text style={styles.activityForLabel}>Activity For: </Text>
          <Text style={styles.activityForName}>{customerName}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>

        {/* SECTION INFO */}
        <View style={styles.sectionInfoRow}>
          <Text style={styles.sectionCountText}>
            Section <Text style={styles.redHighlight}>{currentSectionIndex + 1}</Text> of <Text style={styles.redHighlight}>{totalSections}</Text>
          </Text>
          <TouchableOpacity onPress={() => setAnswers({})}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>{currentSection?.sectionName}</Text>

        {/* FORM FIELDS CONTAINER */}
        <View style={styles.formCard}>
          {currentSection?.field?.map((field, idx) => renderField(field, idx, false))}
        </View>

      </ScrollView>

      {/* FOOTER */}
      <View style={styles.footer}>
        {currentSectionIndex > 0 && (
          <TouchableOpacity
            style={styles.previousBtn}
            onPress={() => setCurrentSectionIndex(currentSectionIndex - 1)}
          >
            <Text style={styles.previousText}>Previous</Text>
          </TouchableOpacity>
        )}

        {currentSectionIndex < totalSections - 1 ? (
          <TouchableOpacity
            style={styles.nextBtn}
            onPress={() => {
              if (validateSection(currentSection)) {
                setCurrentSectionIndex(currentSectionIndex + 1);
              }
            }}
          >
            <Text style={styles.nextText}>Next</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextBtn, isSubmitting && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.nextText}>Submit</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* IMAGE CHOICE MODAL */}
      <Modal visible={imageModalVisible} transparent animationType="fade">
        <TouchableWithoutFeedback onPress={() => setImageModalVisible(false)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Choose an option</Text>
          <View style={styles.choiceRow}>
            <TouchableOpacity style={styles.choiceItem} onPress={() => pickImage(true)}>
              <View style={[styles.choiceIconBox, { backgroundColor: "#EAF1FB" }]}>
                <Ionicons name="camera-outline" size={28} color="#007BFF" />
              </View>
              <Text style={styles.choiceLabel}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.choiceItem} onPress={() => pickImage(false)}>
              <View style={[styles.choiceIconBox, { backgroundColor: "#F9EAFB" }]}>
                <Ionicons name="images-outline" size={28} color="#A020F0" />
              </View>
              <Text style={styles.choiceLabel}>Gallery</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setImageModalVisible(false)}>
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default AddActivityScreen;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },

  header: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  backButton: {
    marginRight: 10,
    marginTop: 2,
  },
  headerTitle: {
    fontSize: 20,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  activityForContainer: {
    flexDirection: "row",
    backgroundColor: appTheme.COLORS.colorF7F7F7,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
  },
  activityForLabel: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
  },
  activityForName: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "700",
  },

  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 150, // Space for footer
  },
  sectionInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionCountText: {
    fontSize: 13,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "600",
  },
  redHighlight: {
    color: appTheme.COLORS.colorE23636,
    fontWeight: "700",
  },
  clearAllText: {
    fontSize: 13,
    color: appTheme.COLORS.color545454,
    textDecorationLine: "underline",
  },
  sectionTitle: {
    fontSize: 18,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    marginBottom: 15,
  },

  formCard: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },

  fieldWrapper: {
    marginBottom: 20,
  },
  fieldTitle: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "600",
    marginBottom: 12,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },

  // Floating Input Styles
  floatingInputContainer: {
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorD9D9D9,
    borderRadius: 8,
    minHeight: 50,
    justifyContent: "center",
  },
  floatingLabelBox: {
    position: "absolute",
    top: -10,
    left: 10,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingHorizontal: 4,
    zIndex: 1,
  },
  floatingLabel: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
  },
  textInput: {
    fontSize: 15,
    color: appTheme.COLORS.color1E1E1E,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  // Checkbox / Radio
  optionsContainer: {
    marginTop: 5,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  checkNode: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderColor: appTheme.COLORS.color545454,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  checkNodeActive: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    borderColor: appTheme.COLORS.color1E1E1E,
  },
  radioNode: {
    borderRadius: 12,
  },
  radioInner: {
    width: 10,
    height: 10,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 5,
  },
  optionText: {
    fontSize: 15,
    color: appTheme.COLORS.color545454,
  },

  // Image Upload
  imageContainer: {
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorD9D9D9,
    borderRadius: 8,
    // borderStyle: "dashed",
    backgroundColor: appTheme.COLORS.colorFAFAFA,
    padding: 10,
    height: 60,
    justifyContent: "center",
  },
  imageContainerUploaded: {
    borderStyle: "solid",
  },
  imagePlaceholderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  addIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: appTheme.COLORS.colorE1EBF5,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  uploadPlaceholderText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "500",
  },
  imageUploadedRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  imageThumbnail: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  imageInfoContainer: {
    flex: 1,
  },
  imageFileName: {
    fontSize: 14,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },
  imageFileSize: {
    fontSize: 12,
    color: appTheme.COLORS.color8C8C8C,
    marginTop: 2,
  },

  // Footer
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 30, // For home indicator
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: appTheme.COLORS.colorEEEEEE,
    // Add shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 10,
  },
  previousBtn: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: appTheme.COLORS.color1E1E1E,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },
  previousText: {
    color: appTheme.COLORS.color1E1E1E,
    fontSize: 16,
    fontWeight: "600",
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  nextBtn: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    backgroundColor: appTheme.COLORS.color1E1E1E,
    alignItems: "center",
    justifyContent: "center",
  },
  nextText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: 16,
    fontWeight: "600",
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },

  // Modal Bottom Sheet Style
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 25,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    color: appTheme.COLORS.color1E1E1E,
    marginBottom: 20,
    textAlign: "center",
  },
  choiceRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
  },
  choiceItem: {
    alignItems: "center",
  },
  choiceIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  choiceLabel: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },
  modalCancelBtn: {
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 12,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelText: {
    fontSize: 16,
    color: appTheme.COLORS.color545454,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
});
