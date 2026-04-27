/**
 * ViewSubmissionFormScreen
 * Displays a pre-filled BTL activity form in read-only mode.
 * An "Edit" button at the bottom enables editing.
 */

import FloatingDropdown from "@/components/mobile/FloatingDropdown";
import appTheme from "@/constants/theme";
import { useAppSelector } from "@/hooks";
import {
  useFetchSubmittedDetailMutation,
  useSaveOrUpdateSubmissionMutation,
} from "@/services/campaigns.api";
import { showError, showSuccess } from "@/utils/toast";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/* ─────────────────────────────── TYPES ─────────────────────────────── */

type Option = { optionId: string | number; optionName: string };
type FormField = {
  FieldId: number | string;
  fieldName: string;
  fieldInputType: string;
  fieldHeaderValue?: string;
  isMandatory?: boolean;
  options?: Option[];
  answeredOptions?: Option[];
  answeredResponseText?: string;
};
type Section = { SectionId: number | string; sectionName: string; field: FormField[] };
type FormData = { workflowId: number | string; workflowName: string; workflowStartDate: string; workflowEndDate: string; section: Section[] };

/* ─────────────────────────────── MOCK DATA ─────────────────────────────── */

const MOCK_FORM_DATA: FormData = {
  workflowId: 1,
  workflowName: "BTL Activity",
  workflowStartDate: "2026-03-20",
  workflowEndDate: "2026-03-30",
  section: [
    {
      SectionId: 1, sectionName: "Asli Hero Meet",
      field: [
        { FieldId: 1, fieldName: "Location of the meet", fieldInputType: "DROPDOWN", fieldHeaderValue: "Select", isMandatory: true, options: [{ optionId: 1, optionName: "At Retailer shop" }, { optionId: 2, optionName: "At warehouse" }, { optionId: 3, optionName: "At hotel" }], answeredOptions: [{ optionId: 3, optionName: "At hotel" }] },
        { FieldId: 2, fieldName: "How many no. of technicians attended the meet?", fieldInputType: "NUMERIC", fieldHeaderValue: "Insert Value", isMandatory: true, answeredResponseText: "25" },
        { FieldId: 3, fieldName: "Activities performed", fieldInputType: "CHECK_BOX", isMandatory: true, options: [{ optionId: 4, optionName: "Training" }, { optionId: 5, optionName: "Freebees Distribution" }, { optionId: 6, optionName: "Birthday Celebration" }, { optionId: 7, optionName: "Others" }], answeredOptions: [{ optionId: 4, optionName: "Training" }] },
        { FieldId: 4, fieldName: "If Others, Enter Activity Name", fieldInputType: "TEXT", fieldHeaderValue: "Type here" },
        { FieldId: 5, fieldName: "Upload Picture 1", fieldInputType: "IMAGE", isMandatory: true },
      ],
    },
    {
      SectionId: 2, sectionName: "Freebees distribution",
      field: [
        { FieldId: 6, fieldName: "Type of article distributed", fieldInputType: "CHECK_BOX", isMandatory: true, options: [{ optionId: 8, optionName: "T-shirt" }, { optionId: 9, optionName: "Cap" }, { optionId: 10, optionName: "Key Chain" }, { optionId: 11, optionName: "Others" }], answeredOptions: [{ optionId: 9, optionName: "Cap" }] },
        { FieldId: 7, fieldName: "No. of articles distributed", fieldInputType: "NUMERIC", fieldHeaderValue: "Insert Value", isMandatory: true },
        { FieldId: 8, fieldName: "Upload Picture 1", fieldInputType: "IMAGE", isMandatory: true },
      ],
    },
    {
      SectionId: 3, sectionName: "Wall painting",
      field: [
        { FieldId: 9, fieldName: "Asli hero registered mobile number", fieldInputType: "NUMERIC", fieldHeaderValue: "Insert Value", isMandatory: true, answeredResponseText: "2345654321" },
        { FieldId: 10, fieldName: "Upload Picture 1", fieldInputType: "IMAGE", isMandatory: true },
      ],
    },
  ],
};

/* ─────────────────────────────── HELPERS ─────────────────────────────── */

const normalizeType = (type: string): string => {
  const t = (type || "TEXT").toUpperCase();
  if (t === "DROPDOWN") return "DROP_DOWN";
  if (t === "CHECKBOX") return "CHECK_BOX";
  return t;
};

const buildInitialAnswers = (sections: Section[]): Record<string, any> => {
  const answers: Record<string, any> = {};
  sections.forEach(sec =>
    sec.field.forEach(f => {
      const id = String(f.FieldId);
      const type = normalizeType(f.fieldInputType);
      if (type === "CHECK_BOX" || type === "RADIO_BUTTON") {
        answers[id] = (f.answeredOptions || []).map(o => o.optionName);
      } else if (type === "DROP_DOWN") {
        answers[id] = f.answeredOptions?.[0]?.optionName ?? "";
      } else {
        answers[id] = f.answeredResponseText ?? "";
      }
    })
  );
  return answers;
};

/**
 * Builds the saveOrUpdateSubmission payload from current answers.
 * For option-based fields: resolves optionNames → optionIds via the field definition.
 * For text/numeric/image fields: uses responseText.
 */
const buildSavePayload = (
  sections: Section[],
  answers: Record<string, any>,
  userCode: string,
  customerCode: string,
  workflowId: number,
) => ({
  workflowId,
  userCode,
  customerCode,
  latitude: 0,
  longitude: 0,
  sections: sections.map(sec => ({
    sectionId: Number(sec.SectionId),
    fields: sec.field.map(f => {
      const fieldId = Number(f.FieldId);
      const type = normalizeType(f.fieldInputType);
      const answered = answers[String(f.FieldId)];

      if (type === "CHECK_BOX" || type === "RADIO_BUTTON") {
        // Map selected option names back to their IDs
        let selectedNames: string[];
        if (Array.isArray(answered)) {
          selectedNames = answered;
        } else {
          selectedNames = answered ? [answered] : [];
        }
        const selectedOptionIds = (f.options || [])
          .filter(o => selectedNames.includes(o.optionName))
          .map(o => Number(o.optionId));
        return { fieldId, selectedOptionIds };
      }

      if (type === "DROP_DOWN") {
        const selectedOption = (f.options || []).find(o => o.optionName === answered);
        return { fieldId, selectedOptionIds: selectedOption ? [Number(selectedOption.optionId)] : [] };
      }

      // TEXT, NUMERIC, IMAGE → responseText
      return { fieldId, responseText: answered ? String(answered) : "" };
    }),
  })),
});

/* ═══════════════════════════════════════════════════════════════════════════ */
/*                          SUB-COMPONENTS                                    */
/* ═══════════════════════════════════════════════════════════════════════════ */

/* ─── Customer Header Card ─── */
const CustomerHeaderCard = ({
  name, role, address, reportedOn, workerName, campaign,
}: {
  name: string; role: string; address: string;
  reportedOn: string; workerName: string; campaign: string;
}) => (
  <View style={styles.topSection}>
    <View style={styles.headerRow}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={24} color={appTheme.COLORS.color1E1E1E} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>View Submissions</Text>
    </View>

    {/* Name + Role */}
    <View style={styles.nameRoleRow}>
      <Text style={styles.customerName}>{name}</Text>
      <View style={styles.dividerLine} />
      <Text style={styles.roleText}>{role}</Text>
    </View>

    {/* Info Box */}
    <View style={styles.infoBox}>
      <InfoRow label="Address" value={address} />
      <View style={styles.infoSeparator} />
      <View style={styles.infoRowInline}>
        <Text style={styles.infoLabel}>Reported On: </Text>
        <Text style={styles.infoValue}>{reportedOn}</Text>
        <Text style={styles.infoSpacer}> | </Text>
        <Text style={styles.workerText}>{workerName}</Text>
      </View>
      <View style={styles.infoSeparator} />
      <InfoRow label="Campaign" value={campaign} />
    </View>
  </View>
);

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRowInline}>
    <Text style={styles.infoLabel}>{label}: </Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

/* ─── Section Dot Indicator ─── */
const SectionDots = ({ total, current }: { total: number; current: number }) => (
  <View style={styles.dotRow}>
    {Array.from({ length: total }).map((_, i) => (
      <View key={`dot-${i}`} style={[styles.dot, i === current && styles.dotActive]} />
    ))}
  </View>
);

/* ─── Section Nav Row ─── */
const SectionNav = ({
  index, total, onPrev, onNext,
}: {
  index: number; total: number; onPrev: () => void; onNext: () => void;
}) => (
  <View style={styles.sectionNavRow}>
    {index > 0 && (
      <TouchableOpacity style={styles.navBtn} onPress={onPrev}>
        <Ionicons name="chevron-back" size={18} color={appTheme.COLORS.color1E1E1E} />
        <Text style={styles.navBtnText}>Previous</Text>
      </TouchableOpacity>
    )}
    {index < total - 1 && (
      <TouchableOpacity style={[styles.navBtn, styles.navBtnRight]} onPress={onNext}>
        <Text style={styles.navBtnText}>Next</Text>
        <Ionicons name="chevron-forward" size={18} color={appTheme.COLORS.color1E1E1E} />
      </TouchableOpacity>
    )}
  </View>
);

/* ─── Image Picker Modal ─── */
const ImagePickModal = ({
  visible, onClose, onPick,
}: {
  visible: boolean; onClose: () => void; onPick: (useCamera: boolean) => void;
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <TouchableWithoutFeedback onPress={onClose}>
      <View style={styles.modalOverlay} />
    </TouchableWithoutFeedback>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Choose an option</Text>
      <View style={styles.choiceRow}>
        {[
          { label: "Camera", bg: "#EAF1FB", icon: "camera-outline" as const, color: "#007BFF", useCamera: true },
          { label: "Gallery", bg: "#F9EAFB", icon: "images-outline" as const, color: "#A020F0", useCamera: false },
        ].map(({ label, bg, icon, color, useCamera }) => (
          <TouchableOpacity key={label} style={styles.choiceItem} onPress={() => onPick(useCamera)}>
            <View style={[styles.choiceIconBox, { backgroundColor: bg }]}>
              <Ionicons name={icon} size={28} color={color} />
            </View>
            <Text style={styles.choiceLabel}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.modalCancelBtn} onPress={onClose}>
        <Text style={styles.modalCancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  </Modal>
);

const FormFooter = ({
  isEditMode,
  isSaving,
  onEdit,
  onCancel,
  onSave,
  isReadOnly,
}: {
  isEditMode: boolean;
  isSaving: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  isReadOnly?: boolean;
}) => (
  <View style={styles.footer}>
    {isEditMode ? (
      <View style={styles.footerRow}>
        <TouchableOpacity style={styles.outlineBtn} onPress={onCancel} disabled={isSaving}>
          <Text style={styles.outlineBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.primaryBtn, { flex: 2, opacity: isSaving ? 0.7 : 1 }]}
          onPress={onSave}
          disabled={isSaving}
          activeOpacity={0.85}
        >
          {isSaving
            ? <ActivityIndicator size="small" color="#FFF" />
            : <Text style={styles.primaryBtnText}>Save Changes</Text>
          }
        </TouchableOpacity>
      </View>
    ) : (
      !isReadOnly && (
        <TouchableOpacity style={styles.primaryBtn} onPress={onEdit} activeOpacity={0.85}>
          <Text style={styles.primaryBtnText}>Edit</Text>
        </TouchableOpacity>
      )
    )}
  </View>
);

/* ═══════════════════════════════════════════════════════════════════════════ */
/*                          FORM FIELD RENDERERS                              */
/* ═══════════════════════════════════════════════════════════════════════════ */

/* ─── Floating Text / Numeric ─── */
const FieldTextInput = ({
  fieldId, placeholder, type, value, editable, onChange,
}: {
  fieldId: string; placeholder: string; type: string;
  value: string; editable: boolean; onChange: (v: string) => void;
}) => (
  <View style={styles.floatingBox}>
    {!!placeholder && (
      <View style={styles.floatingLabelWrap}>
        <Text style={styles.floatingLabel}>{placeholder}</Text>
      </View>
    )}
    <TextInput
      style={[styles.textInput, !editable && styles.textInputReadOnly]}
      value={value}
      onChangeText={onChange}
      keyboardType={type === "NUMERIC" ? "numeric" : "default"}
      editable={editable}
    />
  </View>
);

/* ─── Dropdown ─── */
const FieldDropdown = ({
  field, value, editable, onSelect,
}: {
  field: FormField; value: string; editable: boolean; onSelect: (v: string) => void;
}) => {
  if (!editable) {
    return (
      <View style={styles.floatingBox}>
        {!!field.fieldHeaderValue && (
          <View style={styles.floatingLabelWrap}>
            <Text style={styles.floatingLabel}>{field.fieldHeaderValue}</Text>
          </View>
        )}
        <View style={[styles.dropdownBox, styles.rowBetween]}>
          <Text style={styles.readonlyText}>{value || "—"}</Text>
          <Feather name="chevron-down" size={18} color={appTheme.COLORS.colorA9B1BB} />
        </View>
      </View>
    );
  }
  return (
    <View style={{ marginTop: 10 }}>
      <FloatingDropdown
        label={field.fieldHeaderValue || field.fieldName}
        options={(field.options || []).map(o => ({ label: o.optionName, value: o.optionName }))}
        value={value}
        onSelect={onSelect}
        required={field.isMandatory}
      />
    </View>
  );
};

/* ─── Checkbox / Radio ─── */
const FieldOptions = ({
  field, answers, editable, onToggle, onRadio,
}: {
  field: FormField; answers: Record<string, any>;
  editable: boolean; onToggle: (id: string, name: string) => void; onRadio: (id: string, name: string) => void;
}) => {
  const fieldId = String(field.FieldId);
  const isRadio = normalizeType(field.fieldInputType) === "RADIO_BUTTON";
  const checkedList = answers[fieldId] || [];

  return (
    <View style={{ marginTop: 4 }}>
      {(field.options || []).map(opt => {
        const isChecked = Array.isArray(checkedList)
          ? checkedList.includes(opt.optionName)
          : checkedList === opt.optionName;

        return (
          <TouchableOpacity
            key={String(opt.optionId)}
            style={styles.optionRow}
            activeOpacity={editable ? 0.7 : 1}
            onPress={() => {
              if (!editable) return;
              isRadio ? onRadio(fieldId, opt.optionName) : onToggle(fieldId, opt.optionName);
            }}
          >
            <View style={[
              styles.checkNode,
              isRadio && styles.radioNode,
              isChecked && (editable ? styles.checkNodeActive : styles.checkNodeReadOnly),
            ]}>
              {isChecked && !isRadio && <Feather name="check" size={13} color="#FFF" />}
              {isChecked && isRadio && <View style={styles.radioDot} />}
            </View>
            <Text style={[styles.optionText, !editable && isChecked && styles.optionCheckedReadOnly]}>
              {opt.optionName}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

/* ─── Image ─── */
const FieldImage = ({
  fieldId, value, editable, onPickPress, onRemove,
}: {
  fieldId: string; value: string; editable: boolean;
  onPickPress: () => void; onRemove: () => void;
}) => {
  const hasImage = !!value;
  return (
    <TouchableOpacity
      style={[styles.imageBox, hasImage && styles.imageBoxFilled]}
      activeOpacity={editable ? 0.7 : 1}
      onPress={() => { if (editable && !hasImage) onPickPress(); }}
    >
      {hasImage ? (
        <View style={styles.rowCenter}>
          <View style={styles.imgThumb}>
            {value.startsWith("http") || value.startsWith("file")
              ? <Image source={{ uri: value }} style={styles.imgPreview} resizeMode="cover" />
              : <Feather name="image" size={24} color="#888" />
            }
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.imgName}>Image 03.JPG</Text>
            <Text style={styles.imgSize}>84 KB</Text>
          </View>
          {editable && (
            <TouchableOpacity onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Feather name="trash-2" size={20} color="#E23636" />
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.rowCenter}>
          <View style={[styles.imgThumb, !editable && styles.imgThumbDisabled]}>
            <Feather name={editable ? "plus" : "image"} size={18}
              color={editable ? appTheme.COLORS.color1E1E1E : appTheme.COLORS.colorA9B1BB} />
          </View>
          <Text style={[styles.uploadText, !editable && styles.uploadTextDisabled]}>
            {editable ? "Upload Picture" : "No image uploaded"}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════ */
/*                             MAIN SCREEN                                    */
/* ═══════════════════════════════════════════════════════════════════════════ */

const ViewSubmissionFormScreen = () => {
  const params = useLocalSearchParams();
  const user = useAppSelector((state: any) => state.auth.user);

  const meta = {
    name: (params.customerName as string) || "",
    role: (params.role as string) || "Mechanic",
    address: (params.customerAddress as string) || "",
    reported: (params.reportedOn as string) || "",
    worker: (params.workerName as string) || "",
    customerCode: (params.customerCode as string) || "",
    workflowId: Number(params.workflowId),
    isReadOnly: params.isReadOnly === "true",
  };

  /* ── API ── */
  const [fetchDetail, { isLoading, isError }] = useFetchSubmittedDetailMutation();
  const [saveSubmission, { isLoading: isSaving }] = useSaveOrUpdateSubmissionMutation();
  const [formData, setFormData] = useState<FormData | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchDetail({
          userCode: user?.user_code || "",
          customerCode: meta.customerCode,
          workflowId: meta.workflowId,
        }).unwrap();
        // API response shape mirrors FormData — normalize if needed
        if (res) setFormData(res);
      } catch (e) {
        console.error("fetchSubmittedDetail error:", e);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* resolved form — fall back to MOCK while loading / on error */
  const resolved: FormData = formData ?? MOCK_FORM_DATA;

  const totalSections = resolved.section.length;
  const [sectionIdx, setSectionIdx] = useState(0);
  const [isEditMode, setIsEditMode] = useState(false);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [imgModal, setImgModal] = useState(false);
  const [activeImgId, setActiveImgId] = useState<string | null>(null);

  /* Re-seed answers whenever formData resolves */
  useEffect(() => {
    setAnswers(buildInitialAnswers(resolved.section));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData]);

  const currentSection = resolved.section[sectionIdx];

  /* ── answer helpers ── */
  const updateAnswer = (id: string, val: any) =>
    setAnswers(prev => ({ ...prev, [id]: val }));

  const toggleCheckbox = (id: string, name: string) =>
    setAnswers(prev => {
      const list: string[] = Array.isArray(prev[id]) ? prev[id] : [];
      return { ...prev, [id]: list.includes(name) ? list.filter(x => x !== name) : [...list, name] };
    });

  const resetAnswers = () => setAnswers(buildInitialAnswers(resolved.section));

  /* ── image pick ── */
  const pickImage = async (useCamera: boolean) => {
    setImgModal(false);
    if (!activeImgId) return;
    const permission = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showError({ title: "Permission", message: "Permission is required to access media." });
      return;
    }
    const result = useCamera
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled) updateAnswer(activeImgId, result.assets[0].uri);
  };

  /* ── render a single field ── */
  const renderField = (field: FormField, idx: number) => {
    const fieldId = String(field.FieldId);
    const type = normalizeType(field.fieldInputType);

    const content = (() => {
      if (type === "TEXT" || type === "NUMERIC")
        return <FieldTextInput fieldId={fieldId} placeholder={field.fieldHeaderValue || ""} type={type} value={answers[fieldId] || ""} editable={isEditMode} onChange={v => updateAnswer(fieldId, v)} />;
      if (type === "DROP_DOWN")
        return <FieldDropdown field={field} value={answers[fieldId] || ""} editable={isEditMode} onSelect={v => updateAnswer(fieldId, v)} />;
      if (type === "CHECK_BOX" || type === "RADIO_BUTTON")
        return <FieldOptions field={field} answers={answers} editable={isEditMode} onToggle={toggleCheckbox} onRadio={updateAnswer} />;
      if (type === "IMAGE")
        return <FieldImage fieldId={fieldId} value={answers[fieldId] || ""} editable={isEditMode} onPickPress={() => { setActiveImgId(fieldId); setImgModal(true); }} onRemove={() => updateAnswer(fieldId, "")} />;
      return null;
    })();

    return (
      <View key={fieldId} style={styles.fieldWrapper}>
        <Text style={styles.fieldLabel}>
          Q{idx + 1}: {field.fieldName}
          {field.isMandatory && <Text style={styles.mandatory}> *</Text>}
        </Text>
        {content}
      </View>
    );
  };

  /* ── Loading state ── */
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#EAF2FA" />
        <CustomerHeaderCard name={meta.name} role={meta.role} address={meta.address} reportedOn={meta.reported} workerName={meta.worker} campaign="" />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E} />
          <Text style={styles.loadingText}>Loading submission...</Text>
        </View>
      </SafeAreaView>
    );
  }

  /* ── Error state ── */
  if (isError && !formData) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#EAF2FA" />
        <CustomerHeaderCard name={meta.name} role={meta.role} address={meta.address} reportedOn={meta.reported} workerName={meta.worker} campaign="" />
        <View style={styles.centered}>
          <Text style={styles.errorText}>Failed to load form. Please go back and try again.</Text>
        </View>
      </SafeAreaView>
    );
  }

  /* ── main render ── */
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#EAF2FA" />

      <CustomerHeaderCard
        name={meta.name} role={meta.role} address={meta.address}
        reportedOn={meta.reported} workerName={meta.worker}
        campaign={resolved.workflowName}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

        <View style={styles.sectionInfoRow}>
          <Text style={styles.sectionCountText}>
            Section <Text style={styles.red}>{sectionIdx + 1}</Text> of <Text style={styles.red}>{totalSections}</Text>
          </Text>
          {isEditMode && (
            <TouchableOpacity onPress={resetAnswers}>
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.sectionTitle}>{currentSection?.sectionName}</Text>

        <View style={styles.formCard}>
          {currentSection?.field?.map((f, i) => renderField(f, i))}
        </View>

        <SectionNav
          index={sectionIdx} total={totalSections}
          onPrev={() => setSectionIdx(i => i - 1)}
          onNext={() => setSectionIdx(i => i + 1)}
        />
        <SectionDots total={totalSections} current={sectionIdx} />
      </ScrollView>

      <FormFooter
        isEditMode={isEditMode}
        isSaving={isSaving}
        isReadOnly={meta.isReadOnly}
        onEdit={() => setIsEditMode(true)}
        onCancel={() => { resetAnswers(); setIsEditMode(false); }}
        onSave={async () => {
          // --- FORM VALIDATION ---
          for (const sec of resolved.section) {
            for (const f of sec.field) {
              const fieldId = String(f.FieldId);
              const answer = answers[fieldId];
              const fieldName = f.fieldName || "Field";

              // Mandatory check
              if (f.isMandatory) {
                const isEmpty =
                  !answer ||
                  (Array.isArray(answer) && answer.length === 0) ||
                  (typeof answer === "string" && answer.trim() === "");

                if (isEmpty) {
                  showError({ title: "Required", message: `${fieldName} is mandatory.` });
                  return;
                }
              }

              // Mobile number validation (if field name contains mobile/phone/contact)
              const nameLower = fieldName.toLowerCase();
              if (
                nameLower.includes("mobile") ||
                nameLower.includes("phone") ||
                nameLower.includes("contact")
              ) {
                const mobileStr = String(answer || "").trim();
                if (mobileStr !== "" && !/^\d{10}$/.test(mobileStr)) {
                  showError({
                    title: "Invalid Input",
                    message: `${fieldName} must be a 10-digit number.`,
                  });
                  return;
                }
              }
            }
          }

          const payload = buildSavePayload(
            resolved.section,
            answers,
            user?.user_code || "",
            meta.customerCode,
            meta.workflowId,
          );
          try {
            const res = await saveSubmission(payload).unwrap();
            const msg = res?.message || "Changes saved successfully!";
            showSuccess({ title: "Success", message: msg });
            router.back();
          } catch (err: any) {
            showError({
              title: "Error",
              message: err?.data?.message || "Failed to save. Please try again.",
            });
          }
        }}
      />

      <ImagePickModal visible={imgModal} onClose={() => setImgModal(false)} onPick={pickImage} />
    </SafeAreaView>
  );
};

export default ViewSubmissionFormScreen;

/* ═══════════════════════════════════════════════════════════════════════════ */
/*                                STYLES                                      */
/* ═══════════════════════════════════════════════════════════════════════════ */

const C = {
  bg: "#F4F8FC",
  headerBg: "#EAF2FA",
  white: "#FFFFFF",
  border: "#D0DCE8",
  red: "#E23636",
  dark: appTheme.COLORS.color1E1E1E,
  mid: appTheme.COLORS.color545454,
  muted: appTheme.COLORS.colorA9B1BB,
};

const FF = appTheme.FONT_FAMILY;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  /* ── Header ── */
  topSection: {
    backgroundColor: C.headerBg,
    paddingBottom: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 },
  backBtn: { padding: 4, marginRight: 10 },
  headerTitle: { fontSize: 20, fontWeight: "700", color: C.dark, fontFamily: FF.ArchivoBold },

  /* ── Name + Role ── */
  nameRoleRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, marginBottom: 10 },
  customerName: { fontSize: 22, fontWeight: "700", color: C.dark, fontFamily: FF.ArchivoBold },
  dividerLine: { width: 1.5, height: 22, backgroundColor: C.mid, marginHorizontal: 10 },
  roleText: { fontSize: 16, color: C.mid, fontFamily: FF.ArchivoMedium },

  /* ── Info Box ── */
  infoBox: {
    marginHorizontal: 16,
    borderWidth: 1.5,
    borderColor: "#81B4E8",
    borderRadius: 10,
    padding: 12,
    backgroundColor: C.white,
  },
  infoRowInline: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", paddingVertical: 4 },
  infoSeparator: { height: 1, backgroundColor: "#D8E8F6", marginVertical: 2 },
  infoLabel: { fontSize: 13, color: C.dark, fontFamily: FF.ArchivoSemiBold },
  infoValue: { fontSize: 13, color: C.mid, fontFamily: FF.archivoFont, flex: 1, flexWrap: "wrap" },
  workerText: { fontSize: 13, color: C.mid, fontFamily: FF.archivoFont },
  infoSpacer: { fontSize: 13, color: C.muted },

  /* ── Scroll ── */
  scrollContent: { padding: 16, paddingBottom: 110 },

  /* ── Section ── */
  sectionInfoRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6, marginTop: 4 },
  sectionCountText: { fontSize: 13, color: C.mid, fontFamily: FF.ArchivoMedium },
  red: { color: C.red, fontWeight: "700", fontFamily: FF.ArchivoBold },
  resetText: { fontSize: 13, color: C.red, fontFamily: FF.ArchivoMedium, textDecorationLine: "underline" },
  sectionTitle: { fontSize: 22, fontWeight: "700", color: C.dark, fontFamily: FF.ArchivoBold, marginBottom: 12 },

  /* ── Form Card ── */
  formCard: {
    backgroundColor: C.white, borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: "#E4EBF3",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    marginBottom: 14,
  },
  fieldWrapper: { marginBottom: 18 },
  fieldLabel: { fontSize: 14, fontWeight: "600", color: C.dark, fontFamily: FF.ArchivoSemiBold, marginBottom: 8 },
  mandatory: { color: C.red },

  /* ── Text Input ── */
  floatingBox: { borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 4, backgroundColor: "#FAFCFF" },
  floatingLabelWrap: { position: "absolute", top: -10, left: 10, backgroundColor: "#FAFCFF", paddingHorizontal: 4, zIndex: 1 },
  floatingLabel: { fontSize: 11, color: C.muted, fontFamily: FF.archivoFont },
  textInput: { fontSize: 15, color: C.dark, fontFamily: FF.archivoFont, paddingVertical: 8, marginTop: 4, minHeight: 38 },
  textInputReadOnly: { color: C.mid },
  readonlyText: { fontSize: 15, color: C.dark, fontFamily: FF.archivoFont, flex: 1 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },

  /* ── Checkbox / Radio ── */
  optionRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  checkNode: { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: "#CBD5E1", alignItems: "center", justifyContent: "center", marginRight: 10, backgroundColor: C.white },
  radioNode: { borderRadius: 11 },
  checkNodeActive: { borderColor: C.dark, backgroundColor: C.dark },
  checkNodeReadOnly: { borderColor: "#555", backgroundColor: "#555" },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.white },
  optionText: { fontSize: 14, color: C.dark, fontFamily: FF.archivoFont, flex: 1 },
  optionCheckedReadOnly: { color: C.mid },

  /* ── Image ── */
  imageBox: { borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 12, backgroundColor: "#FAFCFF" },
  imageBoxFilled: { borderColor: "#B0C8E8", backgroundColor: "#F0F7FF" },
  rowCenter: { flexDirection: "row", alignItems: "center" },
  imgThumb: { width: 44, height: 44, borderRadius: 8, backgroundColor: "#E8EEF4", alignItems: "center", justifyContent: "center", marginRight: 12 },
  imgThumbDisabled: { backgroundColor: "#F0F4F8" },
  imgPreview: { width: 40, height: 40, borderRadius: 6 },
  imgName: { fontSize: 14, fontWeight: "600", color: C.dark, fontFamily: FF.ArchivoSemiBold },
  imgSize: { fontSize: 12, color: C.muted, fontFamily: FF.archivoFont, marginTop: 2 },
  uploadText: { fontSize: 14, color: C.dark, fontFamily: FF.archivoFont },
  uploadTextDisabled: { color: C.muted, fontStyle: "italic" },

  /* ── Section Nav ── */
  sectionNavRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  navBtn: { flexDirection: "row", alignItems: "center", paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  navBtnRight: { marginLeft: "auto" },
  navBtnText: { fontSize: 14, color: C.dark, fontFamily: FF.ArchivoMedium, marginHorizontal: 4 },

  /* ── Dots ── */
  dotRow: { flexDirection: "row", justifyContent: "center", marginBottom: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#CBD5E1", marginHorizontal: 4 },
  dotActive: { width: 20, borderRadius: 4, backgroundColor: C.dark },

  /* ── Footer ── */
  footer: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: C.white, paddingHorizontal: 16, paddingVertical: 14, paddingBottom: 28,
    borderTopWidth: 1, borderTopColor: "#E4EBF3",
    shadowColor: "#000", shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 8,
  },
  footerRow: { flexDirection: "row", gap: 12 },
  primaryBtn: { flex: 1, backgroundColor: C.dark, borderRadius: 12, paddingVertical: 15, alignItems: "center", justifyContent: "center" },
  primaryBtnText: { color: C.white, fontSize: 16, fontWeight: "700", fontFamily: FF.ArchivoBold },
  outlineBtn: { flex: 1, borderWidth: 1.5, borderColor: C.dark, borderRadius: 12, paddingVertical: 15, alignItems: "center", justifyContent: "center" },
  outlineBtnText: { color: C.dark, fontSize: 15, fontWeight: "600", fontFamily: FF.ArchivoSemiBold },

  /* ── Image Modal ── */
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)" },
  modalContent: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: C.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 36 },
  modalTitle: { fontSize: 18, fontWeight: "700", color: C.dark, fontFamily: FF.ArchivoBold, textAlign: "center", marginBottom: 20 },
  choiceRow: { flexDirection: "row", justifyContent: "space-around", marginBottom: 24 },
  choiceItem: { alignItems: "center" },
  choiceIconBox: { width: 64, height: 64, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  choiceLabel: { fontSize: 14, color: C.dark, fontFamily: FF.ArchivoMedium },
  modalCancelBtn: { borderWidth: 1, borderColor: "#E0E0E0", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  modalCancelText: { fontSize: 15, color: C.mid, fontFamily: FF.ArchivoMedium },

  /* ── Loading / Error ── */
  centered: { flex: 1, alignItems: "center" as const, justifyContent: "center" as const, padding: 32 },
  loadingText: { marginTop: 14, fontSize: 15, color: C.mid, fontFamily: FF.ArchivoMedium },
  errorText: { fontSize: 15, color: C.red, fontFamily: FF.ArchivoMedium, textAlign: "center" as const },

  /* ── Dropdown readonly box (View-safe — no color prop) ── */
  dropdownBox: { paddingVertical: 10, marginTop: 4, minHeight: 38 },
});
