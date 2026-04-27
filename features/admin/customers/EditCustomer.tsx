import { showError } from "@/utils/toast";
import { forwardRef, useEffect, useMemo, useState } from "react";

import appTheme from "@/constants/theme";
import { useFetchPdsmTeamMutation } from "@/services/fetchPdsmTeam";
import { useGetLocationDataMutation } from "@/services/getLocationMasterDataApi";
import { LayoutAnimation, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import useCustomerSectionValidator from "./components/hooks/useCustomerSectionValidator";
import AddressSection from "./components/Section/AddressSection";
import AssignmentSection from "./components/Section/AssignmentSection";
import ContactSection from "./components/Section/ContactSection";
import CustomerDetailsSection from "./components/Section/CustomerDetailsSection";
import { sampleCustomers } from "./mockData";
import { FormData, TeamMember } from "./types";
interface EditCustomerScreenProps {
    customerId: string;
}
export interface StepBasicInfoRef {
    validate: () => { isValid: boolean; errors: string[] };
}
const REGEX_ALPHABETS_ONLY = /^[a-zA-Z\s]*$/;


const EditCustomer = forwardRef<StepBasicInfoRef, EditCustomerScreenProps>(
    ({ customerId }, ref) => {
        console.log(customerId)
        const isEditMode = !!customerId;

        const getInitialFormData = (): FormData => ({
            customerDetails: {
                id: "",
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
                fosterRetailer: "",
            },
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
        });
        const [isOpen, setIsOpen] = useState({
            customer: true,
            address: false,
            assignment: false,
            contact: false,
        });

        type SectionKey = "customer" | "address" | "assignment" | "contact";
        const [activeSection, setActiveSection] = useState<SectionKey>("customer");
        const setSection = (section: SectionKey) => {
            setIsOpen({
                customer: section === "customer",
                address: section === "address",
                assignment: section === "assignment",
                contact: section === "contact",
            });
            setActiveSection(section);
        };

        const [formData, setFormData] = useState<FormData>(getInitialFormData());
        const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
        const { validateSection } = useCustomerSectionValidator({
            formData,
            setFieldErrors,
        });

        const [stateLov, setStateLov] = useState<any[]>([]);
        const [districtOptions, setDistrictOptions] = useState<any[]>([]);
        const [cityOptions, setCityOptions] = useState<any[]>([]);
        const [talukaOptions, setTalukaOptions] = useState<any[]>([]);
        const [getLocationData] = useGetLocationDataMutation();
        const [contactImage, setContactImage] = useState<string | null>(null);

        const [userRole, setUserRole] = useState<string | null>("");
        const [fetchPdsmTeam, { isLoading }] = useFetchPdsmTeamMutation();
        const [team, setTeam] = useState<TeamMember[]>([]);
        function toggle(key: keyof typeof isOpen) {
            LayoutAnimation.easeInEaseOut();
            setIsOpen((p) => ({ ...p, [key]: !p[key] }));
        }
        const loadCustomer = (customerId: any) => {
            const selectedCustomer = sampleCustomers.find((customer) => customer.customerDetails.id === customerId);
            console.log(selectedCustomer);
            if (selectedCustomer) {
                setFormData(selectedCustomer);
            }
        }
        const [customerImage, setCustomerImage] = useState<string | null>(null);
        const handleCustomerPhoto = async (file: { uri: string; name: string; type: string }): Promise<void> => {
            setFormData({ ...formData, customerDetails: { ...formData.customerDetails, customerPhotoUri: file.uri } });
            setCustomerImage(file.uri);
        };

        const handleSubmit = () => {

        }
        const handleNext = () => {
            const sections = ["customer", "address", "assignment", "contact"] as const;
            const currentIndex = sections.findIndex((s) => s === activeSection);

            const currentSection = sections[currentIndex];

            const isValid = validateSection(currentSection);

            if (!isValid) {
                showError({
                    title: "Validation Error",
                    message: "Please fix the errors before continuing.",
                });
                return;
            }

            if (currentIndex < sections.length - 1) {
                setSection(sections[currentIndex + 1]);
            } else {
                handleSubmit(); // 👈 FINAL SUBMIT ONLY HERE
            }
        };
        const handlePrev = () => {
            const sections = ['customer', 'address', 'assignment', 'contact'] as const;
            const currentIndex = sections.findIndex(section => activeSection === section);

            console.log("Current Index:", currentIndex);
            if (currentIndex > 0) {
                const currentSection = sections[currentIndex];
                const prevSection = sections[currentIndex - 1];
                setSection(prevSection);
            }
        };
        useEffect(() => {
            if (isEditMode) {
                loadCustomer(customerId!);
            }
        }, [customerId]);

        const loadStates = async () => {
            try {
                const res = await getLocationData({ state: "", district: "", city: "" }).unwrap();

                if (res?.type === "STATE") {
                    const options = (res.options || []).map((s: string) => ({ label: s, value: s }));
                    setStateLov(options);
                }
            } catch (err) {
                console.log("State LOV error", err);
            }
        };

        const loadDistricts = async (state: string, gpsDistrict?: string, gpsCity?: string, gpsTaluka?: string) => {
            try {
                const res = await getLocationData({ state, district: "", city: "" }).unwrap();
                const districts = res?.options || [];
                const options = districts.map((d: string) => ({ label: d, value: d }));
                setDistrictOptions(options);

                if (gpsDistrict && districts.includes(gpsDistrict)) {
                    setFormData({
                        ...formData,
                        address: {
                            ...formData.address,
                            state,
                            district: gpsDistrict,
                        },
                    });

                    loadCities(state, gpsDistrict, gpsCity, gpsTaluka);
                }
            } catch (err) {
                console.log("District LOV error", err);
            }
        };

        const loadCities = async (state: string, district: string, gpsCity?: string, gpsTaluka?: string) => {
            try {
                const res = await getLocationData({ state, district, city: "" }).unwrap();
                const cities = res?.options || [];
                const options = cities.map((c: string) => ({ label: c, value: c }));
                setCityOptions(options);

                if (gpsCity && cities.includes(gpsCity)) {
                    setFormData({
                        ...formData,
                        address: {
                            ...formData.address,
                            state,
                            district,
                            city: gpsCity,
                        },
                    });

                    loadTaluka(state, district, gpsCity, gpsTaluka);
                }
            } catch (err) {
                console.log("City LOV error", err);
            }
        };

        const loadTaluka = async (state: string, district: string, city: string, gpsTaluka?: string) => {
            try {
                const res = await getLocationData({ state, district, city }).unwrap();
                const talukas = res?.options || [];
                const options = talukas.map((t: string) => ({ label: t, value: t }));
                setTalukaOptions(options);

                if (gpsTaluka && talukas.includes(gpsTaluka)) {
                    setFormData({
                        ...formData,
                        address: {
                            ...formData.address,
                            state,
                            district,
                            city,
                            taluka: gpsTaluka,
                        },
                    });
                }
            } catch (err) {
                console.log("Taluka LOV error", err);
            }
        };

        const handleContactPhoto = async (file: { uri: string; name: string; type: string }): Promise<void> => {
            setFormData({
                ...formData,
                primaryContact: {
                    ...formData.primaryContact,
                    primaryContactPhotoUri: file.uri,
                },
            });
            setContactImage(file.uri);
        };

        const teamOptions = useMemo(
            () =>
                team
                    ?.filter((m) => m.teamName)
                    ?.map((m) => ({ label: m.teamName as string, value: m.teamCode as string })),
            [team]
        );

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
        return (
            <View style={styles.container}>
                <ScrollView style={styles.mainCard}>
                    <View style={styles.headerRow}>
                        <Text style={styles.pageTitle}>Edit Customer</Text>
                    </View>

                    <CustomerDetailsSection
                        isOpen={isOpen.customer}
                        onToggle={() => toggle("customer")}
                        formData={formData}
                        fieldErrors={fieldErrors}
                        setFormData={setFormData}
                        setFieldErrors={setFieldErrors}
                        customerImage={customerImage}
                        handleCustomerPhoto={handleCustomerPhoto}
                    />

                    <AddressSection
                        isOpen={isOpen.address}
                        onToggle={() => toggle("address")}
                        formData={formData}
                        fieldErrors={fieldErrors}
                        setFormData={setFormData}
                        setFieldErrors={setFieldErrors}
                        stateLov={stateLov}
                        districtOptions={districtOptions}
                        cityOptions={cityOptions}
                        talukaOptions={talukaOptions}
                        loadDistricts={loadDistricts}
                        loadCities={loadCities}
                        loadTaluka={loadTaluka}
                    />

                    <AssignmentSection
                        isOpen={isOpen.assignment}
                        onToggle={() => toggle("assignment")}
                        formData={formData}
                        fieldErrors={fieldErrors}
                        setFormData={setFormData}
                        setFieldErrors={setFieldErrors}
                        userRole={userRole}
                        isLoading={isLoading}
                        teamOptions={teamOptions}
                    />

                    <ContactSection
                        isOpen={isOpen.contact}
                        onToggle={() => toggle("contact")}
                        formData={formData}
                        fieldErrors={fieldErrors}
                        setFieldErrors={setFieldErrors}
                        setFormData={setFormData}
                        contactImage={contactImage}
                        handleContactPhoto={handleContactPhoto}
                        handleAlphabetInput={handleAlphabetInput}
                    />
                </ScrollView>

                <View style={styles.footer}>
                    <TouchableOpacity style={styles.prevBtn} onPress={handlePrev}>
                        <Text style={styles.prevBtnText}>Previous</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.nextBtn]} onPress={handleNext}>
                        <Text style={styles.nextBtnText}>{!isOpen.contact ? 'Next' : (
                            !!Object.keys(fieldErrors).length ? 'Fix Errors' : 'Submit'
                        )}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        )
    })

export default EditCustomer;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 14,
        backgroundColor: appTheme.COLORS.colorF4F8FC,
    },
    mainCard: {
        flex: 1,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 10,
        paddingVertical: 0,
        paddingHorizontal: 20,
        shadowColor: appTheme.COLORS.color000000,
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    headerRow: {
        flexDirection: "row",
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 10,
        paddingTop: 18,
        paddingLeft: 12,
        paddingRight: 12,
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
        gap: 100,
    },
    pageTitle: {
        fontSize: appTheme.SIZES.fontSizeM,
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: appTheme.COLORS.colorEEEEEE,
        flex: 1
    },
    footer: {
        flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, padding: 16, backgroundColor: appTheme.COLORS.colorF4F8FC, borderTopWidth: 1, borderTopColor: appTheme.COLORS.colorEEEEEE,
        boxShadow: '0px 2px 24px 0px rgba(153, 172, 193, 0.62)'
    },
    //  {
    //     flexDirection: "row",
    //     justifyContent: "flex-end",
    //     padding: 16,
    //     backgroundColor: appTheme.COLORS.colorF4F8FC,
    // },
    prevBtn: {
        padding: 12,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderColor: appTheme.COLORS.color000000,
        borderWidth: 1,
        borderRadius: 8,
        width: 100,
        alignItems: "center",
        // marginHorizontal: 10,
    },
    prevBtnText: {
        fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
        fontSize: appTheme.SIZES.fontSizeXXS,
    },
    nextBtn: {
        padding: 12,
        // marginHorizontal: 10,
        backgroundColor: "#111",
        borderRadius: 8,
        width: 100,
        alignItems: "center",
    },
    nextBtnText: {
        fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
        color: appTheme.COLORS.colorFFFFFF,
        fontSize: appTheme.SIZES.fontSizeXXS,
    },
    uploadBoxTitle: {
        fontSize: appTheme.SIZES.fontSizeM,
        color: appTheme.COLORS.color1E1E1E,
        marginBottom: 8,
        marginLeft: 8,
    },
    sectionRow: {
        flexDirection: "row",
        gap: 20,
        marginBottom: 12,
        marginRight: 20,
    },
    primaryContactPhotoHeading: {
        fontSize: 14,
        fontWeight: "500",
        color: appTheme.COLORS.color1E1E1E,
        marginTop: 16,
        marginBottom: 8,
    },
});