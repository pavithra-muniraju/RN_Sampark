
import { Strings } from "@/constants/Constant";
import { useAppSelector } from "@/hooks";
import { getPdseCodeSync } from "@/services/authStorage.native";
import { OnboardingBasicPayload, useSaveOnboardingDraftMutation } from "@/services/onboardingApi";
import { showError, showSuccess } from "@/utils/toast";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import appTheme from "../../constants/theme";
import StepBasicInfo, { StepBasicInfoRef } from "./StepBasicInfo";

type Step = 1 | 2 | 3;

type FormData = {
  // Step 1 - Basic Info
  basic: {
    customerCategory: string;
    subType: string;
    customerName: string;
    mobileNumber: string;
    email: string;
    gstNumber: string;
    hgpdPdCode: string | null;
    gstCategory: string;
    customerPhotoUri: string | null;
    customerPhotoUrl: string;
    address: {
      building: string;
      locality: string;
      taluka: string;
      city: string;
      district: string;
      distance: string;
      state: string;
      pincode: string;
      latitude: number | null;
      longitude: number | null;
    };
    assignment: {
      routeCode: string;
      pdseCode: string | null;
      pdsmCode: number;
      pdseName: string;
    };
    primaryContact: {
      associateCustomers: string;
      primaryContactPerson: string;
      primaryContactPhotoUri: string | null;
    };
    invoiceType: string;
  },
  customerImage?:{
    uri: string;
    name: string;
    type: string;
  } | null;
  contactImage?:{
    uri: string;
    name: string;
    type: string;
  } | null;


  // Step 2 - Target (add fields later)
  target: {
    // e.g. visitFrequency: string;
    // targetAmount: number;
    // etc.
  };

  // Step 3 - Basket (add fields later)
  basket: {
    // e.g. products: string[];
    // orderValue: number;
  };
};

const CustomerOnboardingFormScreen = () => {
  const [saveDraft, { isLoading: isSaving }] = useSaveOnboardingDraftMutation();
  const [step, setStep] = useState<Step>(1);
  const [customerImage, setCustomerImage] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  
  const [contactImage, setContactImage] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const user = useAppSelector((state) => state.auth.user);
  const insets = useSafeAreaInsets();
  const initialFormData: FormData = {
    basic: {
      customerCategory: "",
      subType: "",
      customerName: "",
      mobileNumber: "",
      email: "",
      gstNumber: "",
      hgpdPdCode: null,
      gstCategory: "",
      customerPhotoUri: null,
      customerPhotoUrl: "",

      address: {
        building: "",
        locality: "",
        taluka: "",
        city: "",
        district: "",
        distance: "",
        state: "",
        pincode: "",
        latitude: null,
        longitude: null,
      },

      assignment: {
        routeCode: "RT-101",
        pdseCode: null,
        pdsmCode: 9003,
        pdseName: "",
      },

      primaryContact: {
        associateCustomers: "",
        primaryContactPerson: "",
        primaryContactPhotoUri: null,
      },
      invoiceType: "",
    },

    target: {},
    basket: {},
  };
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const basicInfoRef = useRef<StepBasicInfoRef>(null);

  const handleSuccessResponse = () => {
    showSuccess({
      title: "Saved",
      message: "Basic information saved successfully",
    });
    const role = user?.role == 'PDSE' ? 'pdse' : 'pdsm';
    router.replace(`/${role.toLowerCase()}/(tabs)`);
  }


  const next = async () => {
    if (step === 1) {
      const validation = basicInfoRef.current?.validate?.();
      if (!validation?.isValid) {
        showError({
          title: "Missing Information",
          message: validation?.errors.join("\n") || "Please fill all required fields",
        });
        return;
      }

      try {
        const payload: OnboardingBasicPayload = {
          customerId: null,
          step: "BASIC_INFO",
          pdseCode: getPdseCodeSync(),      // ← from dropdown or hardcoded fallback
          basicInfo: {
            // Hardcoded or derived from form
            subType: formData.basic.customerCategory || "Retailer",           // ← from dropdown or hardcoded fallback
            customerName: formData.basic.customerName.trim(),
            mobileNumber: formData.basic.mobileNumber.trim(),
            email: formData.basic.email.trim() || "",                         // mandatory, but allow empty if not filled

            // Mandatory fields from UI
            hgpgPdCode: formData.basic.hgpdPdCode?.trim() || "",              // from "HGPD/PD code" field
            gstNumber: formData.basic.gstNumber.trim() || "",
            gstCategory: formData.basic.gstCategory || "Registered",          // ← from dropdown or hardcoded fallback

            // Hardcoded values (not in UI or forced)
            customerPhotoUrl: "https://example.com/photo.jpg",

            address: {
              building: formData.basic.address.building.trim() || "",
              locality: formData.basic.address.locality.trim() || "",
              taluka: formData.basic.address.taluka.trim() || "",
              city: formData.basic.address.city.trim() || "",
              district: formData.basic.address.district.trim() || "",
              state: formData.basic.address.state.trim() || "",
              pincode: formData.basic.address.pincode.trim() || "",
              latitude: formData.basic.address.latitude ?? 0,                   // fallback to 0 if null
              longitude: formData.basic.address.longitude ?? 0,                 // fallback to 0 if null
              distance: formData.basic.address.distance.trim() || "0",
            },

            assignment: {
              pdseName: formData.basic.assignment.pdseName?.trim() || "",  // from UI or fallback
              routeCode: "",                                                       // forced empty
              pdseCode: "",                                                        // forced empty (you said '' not null)
              pdsmCode: ""                                                         // forced empty
            },

            primaryContact: {
              name: formData.basic.primaryContact.primaryContactPerson?.trim() || "",  // from UI or fallback
              mobileNumber: "",                                                    // forced empty
              email: "",                                                           // forced empty
              photoUrl: ""                                                         // forced empty
            },
            // invoiceType: formData.basic.invoiceType,
          }
        } as any;


        const response = await saveDraft({
          payload,
          customerImage: customerImage ?? undefined,
          contactImage: contactImage ?? undefined
        }).unwrap();
        if (response.success && response.customerId) {
          handleSuccessResponse();
        } else {
          showError({
            title: "Save Failed",
            message: response.message || "Could not save basic information",
          });
        }
      } catch (err: any) {
        showError({
          title: "Error",
          message: err?.data?.status ?? "Error in customer onboarding process. Please try again.",
        });
        console.error("Save draft error:", err);
      }

      return;
    }

    if (step === 2) {
      setStep(3);
      return;
    }
    if (step === 3) {
      showSuccess({ message: "Onboarding completed successfully!" });
      const role: string = user?.role == 'PDSE' ? 'pdse' : 'pdsm';
      setTimeout(() => {
        router.replace(`${role.toLowerCase()}/(tabs)`);
      }, 1000)
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" translucent />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          {/* <Image
            source={require("../../assets/images/back-arrow.png")}
            style={styles.back}
          /> */}
          <Ionicons name="arrow-back" size={20} color={appTheme.COLORS.color1E1E1E} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{Strings.ADD_CUSTOMER}</Text>
      </View>

      {/* STEPPER */}
      {/* <View style={styles.stepper}>
        <CustomerStepper step={step} />
      </View> */}

      {/* CONTENT */}
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {step === 1 && (
          <StepBasicInfo
            ref={basicInfoRef}   // ← Add this line!
            formData={formData.basic}
            setFormData={(newBasic) => setFormData((prev) => ({ ...prev, basic: { ...prev.basic, ...newBasic } } as any))}
            customerImage={customerImage}
            setCustomerImage={setCustomerImage}
            contactImage={contactImage}
            setContactImage={setContactImage}
          />
        )}
      </ScrollView>

      {/* FOOTER */}
      <View style={[styles.footer, { bottom: Platform.OS == 'android' ? insets.bottom : 0 }]}>
        <TouchableOpacity
          style={[styles.primaryBtn, isSaving && styles.disabledButton]}
          onPress={next}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color={appTheme.COLORS.colorFFFFFF} size="small" />
          ) : (
            <Text style={styles.primaryText}>{Strings.SUBMIT}</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CustomerOnboardingFormScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: appTheme.COLORS.colorF4F8FC },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 48,
    paddingHorizontal: 20,
  },
  back: { height: 24, width: 24 },
  headerTitle: {
    fontSize: 20,
    fontWeight: "500",
    marginLeft: 30,
    color: appTheme.COLORS.color1E1E1E,
  },
  stepper: { marginTop: 20 },
  content: { padding: 20, paddingBottom: 140, marginTop: 20, },
  arrow: { height: 16, width: 16 },
  uploadBox: {
    backgroundColor: appTheme.COLORS.colorF7F7F7,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 12,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    gap: 12,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: appTheme.COLORS.color000000,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryText: { color: appTheme.COLORS.colorFFFFFF, fontWeight: "600" },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: appTheme.COLORS.color000000,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  secondaryText: { fontWeight: "600" },
  disabledButton: { opacity: 0.7 },
});

