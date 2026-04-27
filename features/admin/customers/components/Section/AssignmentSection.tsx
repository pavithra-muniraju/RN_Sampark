
import appTheme from "@/constants/theme";
import Section from "@/features/admin/customers/components/UI/Accordian";
import FloatingDropdownWeb from "@/features/admin/customers/components/UI/FloatingDropdownWeb";
import { FormData } from "@/features/admin/customers/types";
import React from "react";
import { StyleSheet, View } from "react-native";
import FloatingLabelInput from "../UI/FloatingInput";

type TeamOption = { label: string; value: string };

type Props = {
  isOpen: boolean;
  onToggle: () => void;
  formData: FormData;
  fieldErrors: Record<string, string>;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  setFieldErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  userRole: string | null;
  isLoading: boolean;
  teamOptions: TeamOption[];
};

export default function AssignmentSection({
  isOpen,
  onToggle,
  formData,
  fieldErrors,
  setFormData,
  setFieldErrors,
  userRole,
  isLoading,
  teamOptions,
}: Props) {
  return (
    <Section title="Assignment Information" isOpen={isOpen} onToggle={onToggle}>
      <View style={styles.sectionRow}>
        <View style={styles.halfWidth}>
          {userRole !== "PDSE" ? (
            <View style={styles.marginTop}>
              <FloatingDropdownWeb
                label="PDSE Name"
                options={teamOptions}
                value={formData.assignment.pdseCode || ""}
                required
                customStyles={styles.input}
                usedForWeb={true}
                loading={isLoading}
                onSelect={(val) => {
                  const selected = teamOptions.find((t) => t.value === val);
                  setFormData({
                    ...formData,
                    assignment: {
                      ...formData.assignment,
                      pdseCode: val,
                      pdseName: selected?.label || "",
                    },
                  });
                  setFieldErrors((prev) => ({ ...prev, pdseName: "" }));
                }}

                error={!!fieldErrors.pdseName}
                errorText={fieldErrors.pdseName}
              />
            </View>
          ) : (
            <FloatingLabelInput
              label="PDSE Name"
              required
              customStyles={styles.input}
              value={formData.assignment.pdseName || ""}
              editable={false}
              error={!!fieldErrors.pdseName}
            />
          )}
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  sectionRow: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 12,
    marginRight: 20,
  },
  halfWidth: {
    width: "50%",
  },
  marginTop: {
    marginTop: 10,
  },
  
  input: {
    fontSize: appTheme.SIZES.fontSizeS,
    height: 40
  }
});
