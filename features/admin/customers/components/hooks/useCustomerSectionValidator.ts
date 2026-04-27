import { FormData } from "@/features/admin/customers/types";
import { useCallback } from "react";

const REGEX_ALPHABETS_ONLY = /^[a-zA-Z\s]*$/;
const REGEX_GST_NUMBER =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

type SectionKey = "customer" | "address" | "assignment" | "contact";

interface Params {
  formData: FormData;
  setFieldErrors: (errors: Record<string, string>) => void;
}

const useCustomerSectionValidator = ({
  formData,
  setFieldErrors,
}: Params) => {
  const validateSection = useCallback(
    (section: SectionKey): boolean => {
      const errors: Record<string, string> = {};

      // ---------------- CUSTOMER ----------------
      if (section === "customer") {
        const c = formData.customerDetails;

        if (!c.customerName?.trim()) {
          errors.customerName = "Customer name is required";
        }

        if (!c.customerCategory) {
          errors.customerCategory = "Customer category is required";
        }

        if (!c.mobileNumber?.trim()) {
          errors.mobileNumber = "Mobile number is required";
        } else if (!/^\d{10}$/.test(c.mobileNumber)) {
          errors.mobileNumber = "Mobile Number must be exactly 10 digits";
        }

        if (!c.gstCategory) {
          errors.gstCategory = "GST Category is required";
        }

        if (c.gstCategory === "Registered") {
          if (!c.gstNumber?.trim()) {
            errors.gstNumber = "GST Number is required";
          } else if (
            !REGEX_GST_NUMBER.test(c.gstNumber.trim().toUpperCase())
          ) {
            errors.gstNumber =
              "GST Number format is invalid (e.g. 22AAAAA0000A1Z5)";
          }
        }
      }

      // ---------------- ADDRESS ----------------
      if (section === "address") {
        const a = formData.address;

        if (!a.building?.trim()) {
          errors.building = "Building is required";
        }

        if (!a.distance?.trim()) {
          errors.distance = "Distance is required";
        }

        if (!a.city) errors.city = "City is required";
        if (!a.district) errors.district = "District is required";
        if (!a.state) errors.state = "State is required";

        if (!a.pincode?.trim()) {
          errors.pincode = "Pincode is required";
        }
      }

      // ---------------- ASSIGNMENT ----------------
      if (section === "assignment") {
        if (!formData.assignment.pdseName) {
          errors.pdseName = "PDSE name is required";
        }
      }

      // ---------------- CONTACT ----------------
      if (section === "contact") {
        const c = formData.primaryContact;

        if (
          c.associateCustomers?.trim() &&
          !REGEX_ALPHABETS_ONLY.test(c.associateCustomers.trim())
        ) {
          errors.associateCustomers =
            "Associate Customers can only contain letters";
        }

        if (!c.primaryContactPerson?.trim()) {
          errors.primaryContactPerson =
            "Primary Contact Person is required";
        } else if (
          !REGEX_ALPHABETS_ONLY.test(c.primaryContactPerson.trim())
        ) {
          errors.primaryContactPerson =
            "Primary Contact Person can only contain letters";
        }
      }

      setFieldErrors(errors);

      return Object.keys(errors).length === 0;
    },
    [formData, setFieldErrors]
  );

  return { validateSection };
};

export default useCustomerSectionValidator;