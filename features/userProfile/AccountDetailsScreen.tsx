import CustomerIdIcon from "@/assets/images/svg/CustomerIdIcon.svg";
import ForgetPasswordBottomSheet from "@/components/mobile/BottomSheetComponent/ForgetPasswordBottomSheet";
import appTheme from "@/constants/theme";
import { useAppSelector } from "@/hooks";
import { HierarchyNode } from "@/redux/slices/authSlice";
import { useGetHierarchyMutation } from "@/services/auth.api";
import { showError, showSuccess, showWarning } from "@/utils/toast";
import { Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { formatName } from "../schedule/ScheduledVisitsScreen";
import { HeirarchyBottomSheet } from "./components/HeirarchyBottomSheet";

const { COLORS, FONTS, FONT_FAMILY } = appTheme;

const AccountDetailsScreen = () => {
  const user = useAppSelector((state) => state.auth.user);

  const [bottomSheetVisible, setBottomSheetVisible] = React.useState(false);
  const [showForgetPass, setShowForgetPass] = React.useState(false);

  /* ---------------- API ---------------- */
  const [getHierarchy, { data: hierarchyData, isLoading }] =
    useGetHierarchyMutation();

  useEffect(() => {
    if (user?.user_code) {
      getHierarchy({ userCode: user.user_code });
    }
  }, [user?.user_code]);
  console.log("Hierarchy Data:", JSON.stringify(hierarchyData));

  const hierarchy = hierarchyData ?? user?.hierarchy;

  /* ---------------- EMAIL ---------------- */
  const openEmail = async () => {
    const to = "parts.l1@heromotocorp.com";
    const subject = "Password Reset Request";
    const body = `Hi Team,

I would like to request a password reset.

User ID: ${user?.user_code || ""}
Name: ${user?.name || ""}

Thanks`;

    const url = `mailto:${to}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      showError({
        title: "No Email App Found",
        message: "Please install or configure a mail app to continue.",
      });
    }

    setShowForgetPass(false);
  };

  /* ---------------- HIERARCHY LOGIC ---------------- */
  const getHierarchyPath = (
    node: HierarchyNode | undefined,
    userCode?: string
  ): HierarchyNode[] => {
    if (!node) return [];

    if (node.userCode === userCode) return [node];

    for (const child of node.children ?? []) {
      const path = getHierarchyPath(child, userCode);
      if (path.length) {
        return [node, ...path];
      }
    }

    return [];
  };

  const hierarchyPath = getHierarchyPath(hierarchy, user?.user_code);

  const reportingTo = hierarchyPath.at(-2) ?? null;

  /* ---------------- UI ---------------- */

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.color1E1E1E} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile */}
        <View style={styles.profileSection}>
          <Text style={styles.name}>{formatName(user?.name)}</Text>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>{user?.role}</Text>
          </View>

          <TouchableOpacity
            style={styles.passwordBtn}
            onPress={() => setShowForgetPass(true)}
          >
            <Text style={styles.passwordText}>Change Password</Text>
          </TouchableOpacity>
        </View>

        {/* Personal Info */}
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <View style={styles.card}>
          <InfoRow
            icon={<Feather name="user" size={20} />}
            label="Name"
            value={formatName(user?.name)}
          />

          <InfoRow
            icon={<Feather name="phone" size={20} />}
            label="Contact no."
            value={user?.mobile_number ?? "-"}
            verified
            copy
          />

          <InfoRow
            icon={<Feather name="mail" size={20} />}
            label="Email ID"
            value={user?.email ?? "-"}
            copy
          />
        </View>

        {/* Work Info */}
        <Text style={styles.sectionTitle}>Work Information</Text>

        <View style={styles.card}>
          <InfoRow
            icon={<MaterialIcons name="business" size={20} />}
            label="Company"
            value={user?.company}
          />

          <InfoRow
            icon={<CustomerIdIcon height={20} width={20} />}
            label="Employee ID"
            value={user?.user_code}
            copy
          />

          {/* Reports To */}
          <TouchableOpacity
            style={styles.reportRow}
            onPress={() => setBottomSheetVisible(true)}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconBox}>
                <Feather name="user" size={20} />
              </View>

              <View>
                <Text style={styles.label}>Reports To</Text>

                {isLoading ? (
                  <ActivityIndicator size="small" />
                ) : (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.value}>
                      {reportingTo?.name ?? "-"}
                    </Text>
                    <View style={styles.pdsmBadge}>
                      <Text style={styles.pdsmText}>
                        {reportingTo?.role ?? "-"}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            </View>

            <Ionicons name="chevron-forward" size={20} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Sheet with API data */}
      <HeirarchyBottomSheet
        bottomSheetVisible={bottomSheetVisible}
        setBottomSheetVisible={setBottomSheetVisible}
        hierarchy={hierarchy}
        userCode={user?.user_code}
      />

      <ForgetPasswordBottomSheet
        visible={showForgetPass}
        onCancel={() => setShowForgetPass(false)}
        onDone={openEmail}
      />
    </SafeAreaView>
  );
};

const handleCopy = (key: string, value: string) => {
  if (!value.length || value == '-') {
    showWarning({
      message: `No ${key} available to copy`
    })
    return;
  };
  Clipboard.setStringAsync(value);
  showSuccess({
    message: `${key} copied to clipboard`,
  })
}

/* ---------- Reusable Row ---------- */
const InfoRow = ({ icon, label, value, verified, copy }: any) => {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <View style={styles.iconBox}>{icon}</View>

        <View>
          <Text style={styles.label}>{label}</Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={styles.value}>{value}</Text>

            {verified && (
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={COLORS.color34C759}
                style={{ marginLeft: 6 }}
              />
            )}
          </View>
        </View>
      </View>

      {copy &&
        <TouchableOpacity onPress={() => handleCopy(label, value)}>
          <Feather name="copy" size={18} color={COLORS.color6B7075} />
        </TouchableOpacity>
      }
    </View>
  );
};

export default AccountDetailsScreen;

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.colorEBF1F6,
    paddingHorizontal: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  headerTitle: {
    ...FONTS.headingH2Bold as any,
    marginLeft: 12,
    color: COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.ArchivoBold
  },

  profileSection: {
    alignItems: "center",
    marginVertical: 20,
  },

  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    borderTopColor: COLORS.colorFFEDAE,
    borderBottomColor: COLORS.color9D7B00,
    borderLeftColor: COLORS.color9D7B00,
    borderRightColor: COLORS.colorFFEDAE,
  },

  name: {
    ...FONTS.headingH2Bold as any,
    marginTop: 10,
  },

  badge: {
    backgroundColor: COLORS.colorFFEFE0,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 6,
  },

  badgeText: {
    ...FONTS.textParagraph14M as any,
  },

  passwordBtn: {
    backgroundColor: COLORS.color1C1C1E,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 12,
  },

  passwordText: {
    ...FONTS.textParagraph14B as any,
    color: COLORS.colorFFFFFF,
  },

  sectionTitle: {
    ...FONTS.subHeadingTitle1Bold as any,
    marginVertical: 10,
  },

  card: {
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 10,
  },

  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.colorF4F4F4,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  label: {
    ...FONTS.textParagraph12MDisable as any,
  },

  value: {
    ...FONTS.textParagraph14B as any,
  },

  reportRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.colorF4F8FC,
    padding: 10,
    borderRadius: 12,
    marginTop: 10,
  },

  pdsmBadge: {
    backgroundColor: COLORS.colorF5E0FF,
    marginLeft: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
  },

  pdsmText: {
    ...FONTS.textParagraph12M as any,
  },
});