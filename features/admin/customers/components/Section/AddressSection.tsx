
import appTheme from "@/constants/theme";
import Section from "@/features/admin/customers/components/UI/Accordian";
import FloatingDropdownWeb from "@/features/admin/customers/components/UI/FloatingDropdownWeb";
import { FormData } from "@/features/admin/customers/types";
import React from "react";
import { StyleSheet, View } from "react-native";
import FloatingLabelInput from "../UI/FloatingInput";

type Props = {
  isOpen: boolean;
  onToggle: () => void;
  formData: FormData;
  fieldErrors: Record<string, string>;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  setFieldErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  districtOptions: { label: string; value: string }[];
  cityOptions: { label: string; value: string }[];
  talukaOptions: { label: string; value: string }[];
  stateLov: { label: string; value: string }[];
  loadDistricts: (state: string, gpsDistrict?: string, gpsCity?: string, gpsTaluka?: string) => Promise<void>;
  loadCities: (state: string, district: string, gpsCity?: string, gpsTaluka?: string) => Promise<void>;
  loadTaluka: (state: string, district: string, city: string, gpsTaluka?: string) => Promise<void>;
};

export default function AddressSection({
  isOpen,
  onToggle,
  formData,
  fieldErrors,
  setFormData,
  setFieldErrors,
  districtOptions,
  cityOptions,
  talukaOptions,
  stateLov,
  loadDistricts,
  loadCities,
  loadTaluka,
}: Props) {
  return (
    <Section title="Address Details" isOpen={isOpen} onToggle={onToggle}>
      
      <View style={styles.sectionRow}>
        <View style={styles.halfWidth}>
          <FloatingLabelInput
            label="Pincode"
            required
            customStyles={styles.input}
            value={formData.address.pincode}
            onChangeText={(v) =>
              { setFormData({ ...formData, address: { ...formData.address, pincode: v } })
            setFieldErrors(prev => ({ ...prev, pincode: "" }));
            }}
            error={!!fieldErrors.pincode}
            errorMessage={fieldErrors.pincode}
          />
        </View>
        <View style={styles.halfWidth}>
          <FloatingLabelInput
            label="Distance (KMs)"
            required
            keyboardType="number-pad"
            value={formData.address.distance}
            customStyles={styles.input}
            onChangeText={(v) => {
              if (!/^\d*$/.test(v)) {
                return;
              }
              setFormData({ ...formData, address: { ...formData.address, distance: v } });
              setFieldErrors(prev => ({ ...prev, distance: "" }));
            }}
            error={!!fieldErrors.distance}
            errorMessage={fieldErrors.distance}
          />
        </View>
      </View>

      <View style={styles.sectionRow}>
        <View style={styles.halfWidth}>
          <FloatingLabelInput
            label="Shop No./Building Name / Floor / Street"
            required
            customStyles={styles.input}
            value={formData.address.building}
            onChangeText={(v) => {setFormData({ ...formData, address: { ...formData.address, building: v } })
          setFieldErrors(prev => ({ ...prev, building: "" }));
          }}
          error={!!fieldErrors.building}
            errorMessage={fieldErrors.building}
          />
        </View>
        <View style={styles.halfWidth}>
          <FloatingLabelInput
            label="Locality"
            customStyles={styles.input}
            value={formData.address.locality}
            onChangeText={(v) => setFormData({ ...formData, address: { ...formData.address, locality: v } })}
          />
        </View>
      </View>

      <View style={styles.sectionRow}>
        <View style={styles.halfWidth}>
          <FloatingDropdownWeb
            label="State"
            highlightOnValue={true}
            required
            options={stateLov}
            value={formData.address.state}
            usedForWeb={true}
            customStyles={styles.input}
            onSelect={(val) => {
              const state = val.toUpperCase();
              setFormData({
                ...formData,
                address: {
                  ...formData.address,
                  state,
                  district: "",
                  city: "",
                  taluka: "",
                },
              });
              loadDistricts(state);
              setFieldErrors(prev => ({ ...prev, state: "" }));
            }}
            error={!!fieldErrors.state}
            errorText={fieldErrors.state}
          />
        </View>
        <View style={styles.halfWidth}>
          <FloatingDropdownWeb
            label="District"
            highlightOnValue={true}
            required
            options={districtOptions}
            customStyles={styles.input}
            value={formData.address.district}
            disabled={districtOptions.length === 0}
            usedForWeb={true}
            onSelect={(val) => {
              setFormData({
                ...formData,
                address: { ...formData.address, district: val, city: "", taluka: "" },
              });
              loadCities(formData.address.state, val);
              setFieldErrors(prev => ({ ...prev, district: "" }));
              }}
            error={!!fieldErrors.district}
            errorText={fieldErrors.district}
          />
        </View>
      </View>

      <View style={styles.sectionRow}>
        <View style={styles.halfWidth}>
          <FloatingDropdownWeb
            label="City"
            highlightOnValue={true}
            required
            options={cityOptions}
            customStyles={styles.input}
            value={formData.address.city}
            disabled={cityOptions.length === 0}
            usedForWeb={true}
            onSelect={(val) => {
              setFormData({
                ...formData,
                address: { ...formData.address, city: val, taluka: "" },
              });
              loadTaluka(formData.address.state, formData.address.district, val);
              setFieldErrors(prev => ({ ...prev, city: "" }));
            }}
            error={!!fieldErrors.city}
            errorText={fieldErrors.city}
          />
        </View>
        <View style={styles.halfWidth}>
          <FloatingDropdownWeb
            label="Taluka"
            highlightOnValue={true}
            options={talukaOptions}
            value={formData.address.taluka}
            customStyles={styles.input}
            disabled={talukaOptions.length === 0}
            usedForWeb={true}
            onSelect={(val) =>
              setFormData({ ...formData, address: { ...formData.address, taluka: val } })
            }
          />
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  sectionRow: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 10,
    marginRight: 20,
  },
  halfWidth: {
    width: "50%",
  },

  input: {
    fontSize: appTheme.SIZES.fontSizeS,
    height: 40
  }
});
