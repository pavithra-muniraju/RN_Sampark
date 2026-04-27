
import appTheme from "@/constants/theme";
import Section from "@/features/admin/customers/components/UI/Accordian";
import FloatingDropdownWeb from "@/features/admin/customers/components/UI/FloatingDropdownWeb";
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
  customerImage: string | null;
  handleCustomerPhoto: (file: { uri: string; name: string; type: string }) => Promise<void>;
};

const customerCategories = [
  { label: "Prospect", value: "Prospect" },
  { label: "Retailer", value: "Retailer" },
  { label: "Mechanic", value: "Mechanic" },
  { label: "Technician", value: "distributor" },
  { label: "HGPD", value: "HGPD" },
];

const gstCategories = [
  { label: "Registered", value: "Registered" },
  { label: "Un-registered", value: "Un-registered" },
];

const gstNumbers = [
  { label: "29AAAAA0000A1Z5", value: "29AAAAA0000A1Z5" },
  { label: "bbbb", value: "AABB67898765" },
];

const fosterRetailerOptions = [
  { label: "yes", value: "Yes" },
  { label: "no", value: "No" },
];

export default function CustomerDetailsSection({
  isOpen,
  onToggle,
  formData,
  fieldErrors,
  setFormData,
  setFieldErrors,
  customerImage,
  handleCustomerPhoto,
}: Props) {
  return (
    <Section title="Customer Details" isOpen={isOpen} onToggle={onToggle}>
      <Text style={styles.uploadBoxTitle}>
        Customer Photo
      </Text>
      <View style={[styles.halfWidth, {paddingRight: 10}]}>
        <PhotoUpload mode="camera" onUpload={handleCustomerPhoto} selectedImage={customerImage} />
      </View>
      <View style={styles.sectionRow}>
        <View style={styles.halfWidth}>
          <FloatingLabelInput
            label="Customer Name"
            required
            customStyles={styles.input}
            value={formData.customerDetails.customerName}
            onChangeText={(text) => {
              setFormData({
                ...formData,
                customerDetails: { ...formData.customerDetails, customerName: text },
              });
              setFieldErrors(prev => ({ ...prev, customerName: "" }));
            }}
            error={!!fieldErrors.customerName}
            errorMessage={fieldErrors.customerName}
          />
        </View>
        <View style={styles.halfWidth}>
          <FloatingLabelInput
            label="Mobile Number"
            required
            keyboardType="number-pad"
            maxLength={10}
            customStyles={styles.input}
            value={formData.customerDetails.mobileNumber}
            onChangeText={(text) => {
              if (/^\d*$/.test(text)) {
                setFormData({
                  ...formData,
                  customerDetails: { ...formData.customerDetails, mobileNumber: text },
                });
                setFieldErrors(prev => ({ ...prev, mobileNumber: "" }));
              }
            }}
            error={!!fieldErrors.mobileNumber}
            errorMessage={fieldErrors.mobileNumber}
          />
        </View>
      </View>
      <View style={styles.sectionRow}>
        <View style={styles.halfWidth}>
          <FloatingDropdownWeb
            label="Customer Category"
            highlightOnValue={true}
            options={customerCategories}
            customStyles={styles.input}
            value={formData.customerDetails.customerCategory}
            onSelect={(val) => {
              setFormData({
                ...formData,
                customerDetails: { ...formData.customerDetails, customerCategory: val },
              });
              setFieldErrors(prev => ({ ...prev, customerCategory: "" }));
            }}
            required
            usedForWeb={true}
            error={!!fieldErrors.customerCategory}
            errorText={fieldErrors.customerCategory}
          />
        </View>
        <View style={styles.halfWidth}>
          <FloatingDropdownWeb
            label="GST Category"
            highlightOnValue={true}
            options={gstCategories}
            customStyles={styles.input}
            value={formData.customerDetails.gstCategory}
            onSelect={(val) => {
              if (val === "Un-registered") {
                setFormData({
                  ...formData,
                  customerDetails: {
                    ...formData.customerDetails,
                    gstCategory: val,
                    gstNumber: "",
                  },
                });
              } else {
                setFormData({
                  ...formData,
                  customerDetails: { ...formData.customerDetails, gstCategory: val },
                });
              }
              setFieldErrors(prev => ({ ...prev, gstCategory: "" }));
            }}
            required
            usedForWeb={true}
            error={!!fieldErrors.gstCategory}
            errorText={fieldErrors.gstCategory}
          />
        </View>
      </View>
      <View style={styles.sectionRow}>
        <View style={[styles.halfWidth, styles.marginTop]}>
          <FloatingDropdownWeb
            label="GST Number"
            highlightOnValue={true}
            options={gstNumbers}
            customStyles={styles.input}
            value={formData.customerDetails.gstNumber}
            onSelect={(val) => {
              setFormData({
                ...formData,
                customerDetails: { ...formData.customerDetails, gstNumber: val },
              });
              setFieldErrors(prev => ({ ...prev, gstNumber: "" }));
            }}
            required={formData.customerDetails.gstCategory === "Registered"}
            disabled={formData.customerDetails.gstCategory !== "Registered"}
            usedForWeb={true}
            error={!!formData.customerDetails.gstCategory && !!fieldErrors.gstNumber}
            errorText={fieldErrors.gstNumber}
          />
        </View>
        <View style={styles.halfWidth}>
          <FloatingLabelInput
            label="HGPD/PD code"
            customStyles={styles.input}
            value={formData.customerDetails.hgpdPdCode || ""}
            onChangeText={(text) =>
              setFormData({
                ...formData,
                customerDetails: { ...formData.customerDetails, hgpdPdCode: text },
              })
            }
          />
        </View>
      </View>
      <View style={styles.sectionRow}>
        <View style={[styles.halfWidth, styles.marginTop]}>
          <FloatingDropdownWeb
            label="Foster Retailer"
            highlightOnValue={true}
            customStyles={styles.input}
            options={fosterRetailerOptions}
            value={formData.customerDetails.fosterRetailer}
            onSelect={(val) =>
              setFormData({
                ...formData,
                customerDetails: { ...formData.customerDetails, fosterRetailer: val },
              })
            }
            usedForWeb={true}
          />
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  uploadBoxTitle: {
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    color: "#1E1E1E",
    marginBottom: 8,
    marginLeft: 8,
  },
  halfWidth: {
    width: "50%",
  },
  sectionRow: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 12,
    marginRight: 20,
  },
  marginTop: {
    marginTop: 10,
  },
  
  input: {
    fontSize: appTheme.SIZES.fontSizeS,
    height: 40
  }
});
