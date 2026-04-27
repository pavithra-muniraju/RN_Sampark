
import appTheme from "@/constants/theme";
import Section from "@/features/admin/customers/components/UI/Accordian";
import { FormData } from "@/features/admin/customers/types";
import PhotoUpload from "@/features/customers/components/CustomerPhotoUpload";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import FloatingLabelInput from "../UI/FloatingInput";
type Props = {
  isOpen: boolean;
  onToggle: () => void;
  formData: FormData;
  fieldErrors: Record<string, string>;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  setFieldErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  contactImage: string | null;
  handleContactPhoto: (file: { uri: string; name: string; type: string }) => Promise<void>;
  handleAlphabetInput: (text: string, callback: (val: string) => void) => void;
};

export default function ContactSection({
  isOpen,
  onToggle,
  formData,
  fieldErrors,
  setFormData,
  contactImage,
  handleContactPhoto,
  setFieldErrors,
  handleAlphabetInput,
}: Props) {
  return (
    <Section title="Primary Contact Person Information" isOpen={isOpen} onToggle={onToggle}>
      <View style={styles.sectionRow}>
        <View style={styles.halfWidth}>
          <FloatingLabelInput
            label="Associate Customers"
            value={formData.primaryContact.associateCustomers}
            required
            customStyles={styles.input}
            onChangeText={(text) =>
            {
              handleAlphabetInput(text, (val) =>
                setFormData({
                  ...formData,
                  primaryContact: { ...formData.primaryContact, associateCustomers: val },
                })
              )
              setFieldErrors(prev => ({ ...prev, associateCustomers: "" }));
            }
            }
            error={!!fieldErrors.associateCustomers}
            errorMessage={fieldErrors.associateCustomers}
          />
        </View>
        <View style={styles.halfWidth}>
          <FloatingLabelInput
            label="Primary Contact Person"
            value={formData.primaryContact.primaryContactPerson}
            required
            customStyles={styles.input}
            onChangeText={(text) =>
            {
              handleAlphabetInput(text, (val) =>
                setFormData({
                  ...formData,
                  primaryContact: { ...formData.primaryContact, primaryContactPerson: val },
                })
              )
              setFieldErrors(prev => ({ ...prev, primaryContactPerson: "" }));
            }
            }
            error={!!fieldErrors.primaryContactPerson}
            errorMessage={fieldErrors.primaryContactPerson}
          />
        </View>
      </View>
      <View style={[styles.halfWidth, {paddingRight: 10}]}>
        <Text style={styles.primaryContactPhotoHeading}>
          Primary Contact Person Photo
        </Text>
        <PhotoUpload mode="camera" onUpload={handleContactPhoto} selectedImage={contactImage} />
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
  primaryContactPhotoHeading: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1E1E1E",
    marginTop: 16,
    marginBottom: 8,
  },
  
  input: {
    fontSize: appTheme.SIZES.fontSizeS,
    height: 40
  }
});
