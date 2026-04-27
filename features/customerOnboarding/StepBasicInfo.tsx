import FloatingLabelInput from "@/components/mobile/FloatiingLableInput";
import FloatingDropdown from "@/components/mobile/FloatingDropdown";
import appTheme from "@/constants/theme";
import { useAppSelector } from "@/hooks";
import { getHgpdCode, getName, getPdseCodeSync, getRole } from "@/services/authStorage";
import { useGetLocationDataMutation } from "@/services/getLocationMasterDataApi";
import { showError } from "@/utils/toast";
import * as Location from "expo-location";
import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { LayoutAnimation, StyleSheet, Text, View } from "react-native";

import PhotoUpload from "../customers/components/CustomerPhotoUpload";
import Expandable from "../customers/components/Expandable";
// Removed import of react-native-paper-dropdown Dropdown
// import { Dropdown } from "react-native-paper-dropdown";

// Validation regexes
const REGEX_ALPHABETS_ONLY = /^[a-zA-Z\s]*$/;
const REGEX_GST_NUMBER = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[\dA-Z]$/;
const REGEX_PERSON_NAME = /^[a-zA-Z.]+( [a-zA-Z.]+)*$/;
const REGEX_PINCODE = /^\d{6}$/;
const REGEX_EMAIL = /^[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,255}\.[A-Za-z]{2,}$/;

// ────────────────────────────────────────────────
// Updated interface with new dropdown fields
// ────────────────────────────────────────────────

interface TeamMember {
  teamCode: string | null;
  teamName: string | null;
  userName?: string;
  teamRole: string;
};

export interface BasicInfoData {
  // subType: string;
  customerName: string;
  mobileNumber: string;
  email: string;
  customerCategory: string;          // new - from dropdown
  gstCategory: string;               // new - from dropdown
  gstNumber: string;                 // new - text input
  customerPhotoUrl: string;
  customerPhotoUri: string | null;   // local preview
  hgpdPdCode: string | null;
  address: {
    building: string;
    locality: string;
    taluka: string;
    city: string;
    district: string;
    state: string;
    pincode: string;
    distance: string;
    latitude: number | null;
    longitude: number | null;
  };
  assignment: {
    routeCode: string;          // we'll send empty
    pdseCode: string | null;
    pdsmCode: number;
    pdseName: string;           // ← new field for "PDSE Name"
  };
  primaryContact: {
    associateCustomers: string;
    primaryContactPerson: string;
    primaryContactPhotoUri: string | null;
  };
  invoiceType: string;
}

export interface StepBasicInfoRef {
  validate: () => { isValid: boolean; errors: string[] };
}

interface StepBasicInfoProps {
  formData: BasicInfoData;
  setFormData: (updates: Partial<BasicInfoData>) => void;
  customerImage: {
    uri: string;
    name: string;
    type: string;
  } | null;
  setCustomerImage: (image: {
    uri: string;
    name: string;
    type: string;
  } | null) => void;
  contactImage: {
    uri: string;
    name: string;
    type: string;
  } | null;
  setContactImage: (image: {
    uri: string;
    name: string;
    type: string;
  } | null) => void;

}


const StepBasicInfo = forwardRef<StepBasicInfoRef, StepBasicInfoProps>(
  ({ formData, setFormData, customerImage, setCustomerImage, contactImage, setContactImage }, ref) => {
    const [open, setOpen] = useState({
      customer: true,
      address: false,
      assignment: false,
      contact: false,
    });

    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});


    const [getLocationData] = useGetLocationDataMutation();

    const [stateLov, setStateLov] = useState<any[]>([]);
    const [districtOptions, setDistrictOptions] = useState<any[]>([]);
    const [cityOptions, setCityOptions] = useState<any[]>([]);
    const [talukaOptions, setTalukaOptions] = useState<any[]>([]);

    const currentUser = useAppSelector((state) => state.auth.user);

    // Hardcoded options (replace with real data source later)
    const customerCategories = [
      { label: "Prospect", value: "Prospect" },
      { label: "Retailer", value: "Retailer" },
      // { label: "Mechanic", value: "Mechanic" },
      // { label: "Technician", value: "distributor" },
      // { label: "HGPD", value: "HGPD" },
    ];

    const gstCategories = [
      { label: "Registered", value: "Registered" },
      { label: "Un-Registered", value: "Un-Registered" },
    ];

    const invoiceTypes = [
      { label: "Cash", value: "Cash" },
      { label: "Credit", value: "Credit" },
      { label: "FOC", value: "FOC" },
    ];

    // Fetch PDSE code and location on mount
    useEffect(() => {
      loadStates();
      (async () => {
        const code = getPdseCodeSync();
        const role = await getRole();
        const name = await getName();

        if (role === 'PDSE') {
          setFormData({
            assignment: {
              ...formData.assignment,
              pdseCode: code,
              pdseName: name || ""
            },
          });
        } else if (code && formData.assignment.pdseCode !== code) {
          setFormData({
            assignment: { ...formData.assignment, pdseCode: code },
          });
        }
      })();
      fetchLocation();
      getHgpd();
      // getPdsmTeam(); // Removed API call
    }, []);

    const handleAlphabetInput = (text: string, callback: (val: string) => void) => {
      if (REGEX_ALPHABETS_ONLY.test(text)) {
        callback(text);
      } else {
        showError({
          title: "Invalid Input",
          message: "Only letters and spaces are allowed.",
        });
      }
    };

    const loadStates = async () => {
      try {
        const res = await getLocationData({
          state: '',
          district: '',
          city: '',
        }).unwrap();

        if (res?.type === "STATE") {
          const options = Object.entries(res.optionsWithValues || {}).map(
            ([key, value]) => ({
              label: value,   // e.g. "RAJASTHAN"
              value: key  // e.g. "Rajasthan"
            })
          );

          setStateLov(options);
        }

      } catch (err) {
        console.log("State LOV error", err);
      }
    };

    const loadDistricts = async (state: string, gpsDistrict?: string, gpsCity?: string, gpsTaluka?: string) => {
      try {
        console.log('STATE--', state);

        const res = await getLocationData({ state, district: '', city: '' }).unwrap();


        const districts = res?.options || [];

        const options = districts.map((d: string) => ({
          label: d,
          value: d
        }));

        setDistrictOptions(options);

        if (gpsDistrict && districts.includes(gpsDistrict)) {
          setFormData({
            address: {
              ...formData.address,
              state: state, // ensuring sync
              district: gpsDistrict
            }
          });

          loadCities(state, gpsDistrict, gpsCity, gpsTaluka);
        }

      } catch (err) {
        console.log("District LOV error", err);
      }
    };


    const loadCities = async (state: string, district: string, gpsCity?: string, gpsTaluka?: string) => {
      try {
        const res = await getLocationData({ state, district, city: '', }).unwrap();

        const cities = res?.options || [];

        const options = cities.map((c: string) => ({
          label: c,
          value: c
        }));

        setCityOptions(options);

        if (gpsCity && cities.includes(gpsCity)) {
          setFormData({
            address: {
              ...formData.address,
              state,
              district,
              city: gpsCity
            }
          });

          loadTaluka(state, district, gpsCity, gpsTaluka);
        }

      } catch (err) {
        console.log("City LOV error", err);
      }
    };


    const loadTaluka = async (state: string, district: string, city: string, gpsTaluka?: string) => {
      try {
        const res = await getLocationData({
          state,
          district,
          city
        }).unwrap();

        const talukas = res?.options || [];

        const options = talukas.map((t: string) => ({
          label: t,
          value: t
        }));

        setTalukaOptions(options);

        if (gpsTaluka && talukas.includes(gpsTaluka)) {
          setFormData({
            address: {
              ...formData.address,
              state,
              district,
              city,
              taluka: gpsTaluka
            }
          });
        }

      } catch (err) {
        console.log("Taluka LOV error", err);
      }
    };



    const getHgpd = async () => {
      const code = await getHgpdCode();

      if (code) {
        const cleanedCode = code.replace(/^"(.*)"$/, "$1"); // removes surrounding quotes

        if (formData.hgpdPdCode !== cleanedCode) {
          setFormData({
            hgpdPdCode: cleanedCode,
          });
        }
      }
    };


    const fetchLocation = async () => {

      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") return;

        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        const geo = await Location.reverseGeocodeAsync(loc.coords);
        const g = geo[0] || {};

        const gpsState = (g.region ?? "").toUpperCase();
        const gpsDistrict = (g.district ?? "").toUpperCase();
        const gpsCity = (g.city ?? "").toUpperCase();
        const gpsTaluka = (g.subregion ?? "").toUpperCase();

        setFormData({
          address: {
            ...formData.address,
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          },
        });

        // check if state exists in LOV
        const stateExists = stateLov.find(s => s.value === gpsState);
        if (stateExists) {
          setFormData({
            address: {
              ...formData.address,
              state: gpsState,
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            }
          });
          loadDistricts(gpsState, gpsDistrict, gpsCity, gpsTaluka);
        }

      } catch (err) {
        console.log("Location error", err);
      }
    };


    const handleCustomerPhoto = async (file: { uri: string; name: string; type: string }): Promise<void> => {
      setFormData({ customerPhotoUri: file.uri });
      setCustomerImage(file);
    };

    const handleContactPhoto = async (file: { uri: string; name: string; type: string }): Promise<void> => {
      setFormData({
        primaryContact: {
          ...formData.primaryContact,
          primaryContactPhotoUri: file.uri,
        },
      });
      setContactImage(file);
    };

    useImperativeHandle(ref, () => ({
      validate: () => {
        const errors: string[] = [];
        const newFieldErrors: Record<string, string> = {};

        // Customer Details
        // if (!formData.subType.trim()) {
        //   errors.push("Customer Sub-type is required");
        //   newFieldErrors.subType = "Required";
        // }
        if (!formData.customerName.trim()) {
          errors.push("Customer Name is required");
          newFieldErrors.customerName = "Required";
        }
        if (!formData.mobileNumber.trim()) {
          errors.push("Mobile Number is required");
          newFieldErrors.mobileNumber = "Required";
        } else if (formData.mobileNumber.length !== 10 || !/^\d{10}$/.test(formData.mobileNumber)) {
          errors.push("Mobile Number must be exactly 10 digits");
          newFieldErrors.mobileNumber = "Invalid";
        }
        if (!formData.customerCategory) {
          errors.push("Customer Category is required");
          newFieldErrors.customerCategory = "Required";
        }
        if (!formData.gstCategory) {
          errors.push("GST Category is required");
          newFieldErrors.gstCategory = "Required";
        }
        if (formData.gstCategory === "Registered" && !formData?.gstNumber?.trim()) {
          errors.push("GST Number is required");
          newFieldErrors.gstNumber = "Required";
        } else if (
          formData.gstCategory === "Registered" &&
          !REGEX_GST_NUMBER.test(formData.gstNumber.trim().toUpperCase())
        ) {
          errors.push("GST Number format is invalid (e.g. 22AAAAA0000A1Z5)");
          newFieldErrors.gstNumber = "Invalid format";
        }

        if (!formData.invoiceType) {
          errors.push("Invoice Type is required");
          newFieldErrors.invoiceType = "Required";
        }

        // Address Details
        if (!formData.address.pincode.trim()) {
          errors.push("Pincode is required");
          newFieldErrors.pincode = "Required";
        } else if (!REGEX_PINCODE.test(formData.address.pincode.trim())) {
          errors.push("Pincode must be exactly 6 digits");
          newFieldErrors.pincode = "Must be 6 digits";
        }
        if (!formData.address.city.trim()) {
          errors.push("City is required");
          newFieldErrors.city = "Required";
        }
        if (!formData.address.state.trim()) {
          errors.push("State is required");
          newFieldErrors.state = "Required";
        }

        if (!formData.address.distance.trim()) {
          errors.push("Distance is required");
          newFieldErrors.distance = "Required";
        }

        if (!formData.assignment.pdseName?.trim()) {
          errors.push("PDSE Name is required");
          newFieldErrors.pdseName = "Required";
        }
        // else if (!REGEX_PERSON_NAME.test(formData.assignment.pdseName.trim())) {
        //   errors.push("PDSE Name can only contain letters and dots");
        //   newFieldErrors.pdseName = "Invalid format";
        // }

        if (formData.email?.trim() && !REGEX_EMAIL.test(formData.email.trim())) {
          errors.push("Email format is invalid");
          newFieldErrors.email = "Invalid format";
        }

        if (formData.primaryContact.associateCustomers?.trim() && !REGEX_ALPHABETS_ONLY.test(formData.primaryContact.associateCustomers.trim())) {
          errors.push("Associate Customers can only contain letters");
          newFieldErrors.associateCustomers = "Invalid format";
        }

        if (!formData.primaryContact.primaryContactPerson.trim()) {
          errors.push("Primary Contact Person is required");
          newFieldErrors.primaryContactPerson = "Required";
        } else if (!REGEX_ALPHABETS_ONLY.test(formData.primaryContact.primaryContactPerson.trim())) {
          errors.push("Primary Contact Person can only contain letters");
          newFieldErrors.primaryContactPerson = "Invalid format";
        }

        setFieldErrors(newFieldErrors);

        return {
          isValid: errors.length === 0,
          errors,
        };
      },
    }));

    function toggle(key: keyof typeof open) {
      LayoutAnimation.easeInEaseOut();
      setOpen((p) => ({ ...p, [key]: !p[key] }));


    }


    // 🔥 Recursive extractor for PDSE from cached hierarchy
    const extractedTeam = React.useMemo(() => {
      console.log('currentUser :>> ', currentUser);
      if (!currentUser?.hierarchy) return [];

      const extractPDSE = (data: any): TeamMember[] => {
        let result: TeamMember[] = [];
        if (!data) return result;

        // Handle both single object and array of objects
        const nodes = Array.isArray(data) ? data : [data];

        for (const node of nodes) {
          if (node.role === "PDSE") {
            result.push({
              teamCode: node.userCode,
              teamName: node.name,
              userName: node.userName, // Using the 'userName' key as requested
              teamRole: node.role,
            });
          }

          if (node.children?.length) {
            result = result.concat(extractPDSE(node.children));
          }
        }

        return result;
      };

      return extractPDSE(currentUser.hierarchy);
    }, [currentUser]);

    const teamOptions = React.useMemo(() => {
      return extractedTeam
        ?.filter((m) => m.userName ?? m.teamName)
        ?.map((m) => ({
          label: (m.userName ?? m.teamName) as string, // Show userName in dropdown
          value: m.teamCode as string,
        }));
    }, [extractedTeam]);



    return (
      <>
        <Text style={styles.stepTitle}>Basic Information</Text>

        <Expandable title="Customer Details*" open={open.customer} onToggle={() => toggle("customer")}>
          <Text style={styles.uploadBoxTitle}>Customer Photo</Text>
          <PhotoUpload mode="camera" onUpload={handleCustomerPhoto} selectedImage={customerImage?.uri} clearImage={()=> setCustomerImage(null)}/>


          {/* <FloatingLabelInput
            label="Customer Sub-type"
            required
            value={formData.subType}
            onChangeText={(text) => setFormData({ subType: text })}
            error={!!fieldErrors.subType}
            errorText={fieldErrors.subType}
          /> */}

          <FloatingLabelInput
            label="Customer Name"
            required
            value={formData.customerName}
            onChangeText={(text) => {
              setFormData({ customerName: text });
              // } else {
              //   showError({
              //     title: "Invalid Input",
              //     message: "Only alphabets and dots allowed, single space between words.",
              //   });
              // }
            }}
            error={!!fieldErrors.customerName}
          />

          <FloatingLabelInput
            label="Mobile Number"
            required
            keyboardType="number-pad"
            maxLength={10}
            value={formData.mobileNumber}
            onChangeText={(text) => {
              if (/^\d*$/.test(text)) {
                setFormData({ mobileNumber: text });
              } else {
                showError({ title: "Invalid", message: "Only numbers allowed." });
              }
            }}
            error={!!fieldErrors.mobileNumber}
          />
          <View style={{ marginTop: 10 }}>
            <FloatingDropdown
              label="Customer Category"
              options={customerCategories}
              value={formData.customerCategory}
              onSelect={(val) => setFormData({ customerCategory: val })}
              required
            />
          </View>
          <View style={{ marginTop: 10 }}>
            <FloatingDropdown
              label="GST Category"
              options={gstCategories}
              value={formData.gstCategory}
              onSelect={(val) => {
                if (val === "Un-Registered") {
                  setFormData({ gstCategory: val, gstNumber: "" });
                } else {
                  setFormData({ gstCategory: val });
                }
              }}
              required
            />
          </View>
          <FloatingLabelInput
            key={formData.gstCategory}
            label="GST Number"
            required={formData.gstCategory === "Registered"}
            value={formData.gstNumber}
            editable={formData.gstCategory === "Registered"}
            maxLength={15}
            onChangeText={(text) => setFormData({ gstNumber: text.toUpperCase() })}
            error={!!fieldErrors.gstNumber}
          />

          <FloatingLabelInput
            label="HGPD/PD code"
            value={formData.hgpdPdCode ?? ""}
            onChangeText={(text) => setFormData({ hgpdPdCode: text })}
          />

          <View style={{ marginTop: 10 }}>
            <FloatingDropdown
              label="Invoice Type"
              options={invoiceTypes}
              value={formData.invoiceType}
              onSelect={(val) => setFormData({ invoiceType: val })}
              required
              error={!!fieldErrors.invoiceType}
              errorText={fieldErrors.invoiceType}
            />
          </View>

          <FloatingLabelInput
            label="Email (optional)"
            keyboardType="email-address"
            value={formData.email}
            onChangeText={(text) => setFormData({ email: text })}
            error={!!fieldErrors.email}
          />
        </Expandable>

        <Expandable title="Address Details" open={open.address} onToggle={() => toggle("address")}>


          <FloatingLabelInput
            label="Pincode"
            required
            keyboardType="number-pad"
            maxLength={6}
            value={formData.address.pincode}
            onChangeText={(v) => {
              if (/^\d*$/.test(v)) {
                setFormData({ address: { ...formData.address, pincode: v } });
              } else {
                showError({ title: "Invalid", message: "Only numbers allowed." });
              }
            }}
            error={!!fieldErrors.pincode}
            errorMessage={fieldErrors.pincode}
          />

          <FloatingLabelInput
            label="Distance (KMs)"
            required
            keyboardType="number-pad"
            value={formData.address.distance}
            // onChangeText={(v) => setFormData({ address: { ...formData.address, distance: v } })}
            onChangeText={(v) => {
              // Allow only numbers
              if (!/^\d*$/.test(v)) {
                showError({
                  title: "Invalid Input",
                  message: "Only numbers are allowed",
                });
                return;
              }
              setFormData({ address: { ...formData.address, distance: v } })
            }}
            error={!!fieldErrors.distance}
            errorMessage={fieldErrors.distance}
          />


          <FloatingLabelInput
            label="Shop No./Building Name / Floor / Street"
            required
            value={formData.address.building}
            onChangeText={(v) => setFormData({ address: { ...formData.address, building: v } })}
          />

          <FloatingLabelInput
            label="Locality"
            value={formData.address.locality}
            onChangeText={(v) => setFormData({ address: { ...formData.address, locality: v } })}
          />

          {/* <FloatingLabelInput
            label="Taluka"
            value={formData.address.taluka}
            onChangeText={(v) => setFormData({ address: { ...formData.address, taluka: v } })}
          />

          <FloatingLabelInput
            label="City"
            required
            value={formData.address.city}
            onChangeText={(v) => setFormData({ address: { ...formData.address, city: v } })}
            error={!!fieldErrors.city}
          />

          <FloatingLabelInput
            label="District"
            value={formData.address.district}
            onChangeText={(v) => setFormData({ address: { ...formData.address, district: v } })}
          />

          <FloatingLabelInput
            label="State"
            required
            value={formData.address.state}
            onChangeText={(v) => setFormData({ address: { ...formData.address, state: v } })}
            error={!!fieldErrors.state}
          /> */}

          <View style={{ marginTop: 10 }}>
            <FloatingDropdown
              label="State"
              required
              searchable
              options={stateLov}
              value={formData.address.state}
              onSelect={(val) => {
                const state = val.toUpperCase();
                // reset dependent fields
                setFormData({
                  address: {
                    ...formData.address,
                    state,
                    district: "",
                    city: "",
                    taluka: ""
                  }
                });

                // reset dropdown options
                setDistrictOptions([]);
                setCityOptions([]);
                setTalukaOptions([]);

                // load districts
                loadDistricts(state);
              }}
              error={!!fieldErrors.state}
              errorText={fieldErrors.state}
            />
          </View>

          <View style={{ marginTop: 10 }}>
            <FloatingDropdown
              label="District"
              searchable
              options={districtOptions}
              value={formData.address.district}
              disabled={districtOptions.length === 0}
              onSelect={(val) => {
                setFormData({
                  address: {
                    ...formData.address,
                    district: val,
                    city: "",
                    taluka: ""
                  }
                });

                setCityOptions([]);
                setTalukaOptions([]);

                loadCities(formData.address.state, val);
              }}
            />
          </View>

          <View style={{ marginTop: 10 }}>
            <FloatingDropdown
              label="City"
              searchable
              options={cityOptions}
              value={formData.address.city}
              disabled={cityOptions.length === 0}
              onSelect={(val) => {
                setFormData({
                  address: {
                    ...formData.address,
                    city: val,
                    taluka: ""
                  }
                });

                setTalukaOptions([]);

                loadTaluka(formData.address.state, formData.address.district, val);
              }}
            />
          </View>

          <View style={{ marginTop: 10 }}>
            <FloatingDropdown
              label="Taluka"
              searchable
              options={talukaOptions}
              value={formData.address.taluka}
              disabled={talukaOptions.length === 0}
              onSelect={(val) =>
                setFormData({
                  address: { ...formData.address, taluka: val }
                })
              }
            />
          </View>
        </Expandable>

        <Expandable title="Assignment Information*" open={open.assignment} onToggle={() => toggle("assignment")}>

          {currentUser?.role == 'PDSE' ?

            <FloatingLabelInput
              label="PDSE Name"
              required
              value={formData.assignment.pdseName || ""}
              editable={false}
              error={!!fieldErrors.pdseName}
            />
            :
            <View style={{ marginTop: 10 }}>
              <FloatingDropdown
                label="PDSE Name"
                options={teamOptions}
                value={formData.assignment.pdseCode ?? ""}
                required
                onSelect={(val) => {
                  const selected = extractedTeam.find((t) => t.teamCode === val);

                  setFormData({
                    assignment: {
                      ...formData.assignment,
                      pdseCode: val,
                      pdseName: selected?.userName ?? selected?.teamName ?? "",
                    },
                  });
                }}
              />
            </View>

          }
        </Expandable>

        <Expandable
          title="Primary Contact Person Information"
          open={open.contact}
          onToggle={() => toggle("contact")}
        >
          <FloatingLabelInput
            label="Associate Customers"
            value={formData.primaryContact.associateCustomers}
            onChangeText={(text) =>
              handleAlphabetInput(text, (val) =>
                setFormData({
                  primaryContact: { ...formData.primaryContact, associateCustomers: val },
                })
              )
            }
          />

          <FloatingLabelInput
            label="Primary Contact Person"
            value={formData.primaryContact.primaryContactPerson}
            required
            onChangeText={(text) =>
              handleAlphabetInput(text, (val) =>
                setFormData({
                  primaryContact: { ...formData.primaryContact, primaryContactPerson: val },
                })
              )
            }
            error={!!fieldErrors.primaryContactPerson}
          />

          <Text style={styles.primaryContactPhotoHeading}>Primary Contact Person Photo</Text>
          <PhotoUpload
            onUpload={handleContactPhoto}
            selectedImage={contactImage?.uri}
            clearImage={()=> setContactImage(null)}
          />
        </Expandable>
      </>
    );
  }
);

export default StepBasicInfo;

const styles = StyleSheet.create({
  stepTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E1E",
    marginBottom: 20,
  },
  uploadBoxTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#545454",
    marginBottom: 8,
  },
  currentLocation: {
    backgroundColor: appTheme.COLORS.colorF7F7F7,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  gpsIcon: {
    height: 24,
    width: 24,
  },
  currentLocationTxt: {
    marginLeft: 12,
  },
  currentLocationTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },
  currentLocationSubTitle: {
    fontSize: 12,
    color: "#757575",
    marginTop: 2,
  },
  primaryContactPhotoHeading: {
    fontSize: 14,
    fontWeight: "500",
    color: "#545454",
    marginTop: 16,
    marginBottom: 8,
  },
});
