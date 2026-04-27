import appTheme from '@/constants/theme';
import { HeirarchyBottomSheet } from '@/features/userProfile/components/HeirarchyBottomSheet';
import { HierarchyNode } from '@/redux/slices/authSlice';
import { useGetHierarchyMutation } from '@/services/auth.api';
import { showSuccess, showWarning } from '@/utils/toast';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { COLORS, FONTS, FONT_FAMILY } = appTheme;

/* ─── Props ─── */
interface MemberProfileTabProps {
  /** The selected team member's user code */
  targetUserCode: string;
  /** Display name of the team member */
  teamName?: string;
  /** Role badge (e.g. PDSE) */
  teamRole?: string;
  /** Mobile number */
  mobileNumber?: string;
}

/* ─── Clipboard helper ─── */
const handleCopy = (label: string, value: string) => {
  if (!value || value === '-') {
    showWarning({ message: `No ${label} available to copy` });
    return;
  }
  Clipboard.setStringAsync(value);
  showSuccess({ message: `${label} copied to clipboard` });
};

/* ─── Reusable info row (mirrors AccountDetailsScreen's InfoRow) ─── */
const InfoRow = ({
  icon,
  label,
  value,
  copy,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  copy?: boolean;
}) => (
  <View style={styles.row}>
    <View style={styles.rowLeft}>
      <View style={styles.iconBox}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value ?? '-'}</Text>
      </View>
    </View>
    {copy && (
      <TouchableOpacity onPress={() => handleCopy(label, value ?? '')}>
        <Feather name="copy" size={18} color={COLORS.color6B7075} />
      </TouchableOpacity>
    )}
  </View>
);

/* ─── Hierarchy helpers (identical to AccountDetailsScreen) ─── */
const getHierarchyPath = (
  node: HierarchyNode | undefined,
  userCode?: string,
): HierarchyNode[] => {
  if (!node) return [];
  if (node.userCode === userCode) return [node];
  for (const child of node.children ?? []) {
    const path = getHierarchyPath(child, userCode);
    if (path.length) return [node, ...path];
  }
  return [];
};

/* ─── Component ─── */
export default function MemberProfileTab({
  targetUserCode,
  teamName,
  teamRole,
  mobileNumber,
}: Readonly<MemberProfileTabProps>) {
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false);
  const [getHierarchy, { data: hierarchyData, isLoading }] = useGetHierarchyMutation();

  useEffect(() => {
    if (targetUserCode) {
      getHierarchy({ userCode: targetUserCode });
    }
  }, [targetUserCode]);

  const hierarchy = hierarchyData;

  /* Find who the member reports to: second-to-last node on their path */
  const hierarchyPath = getHierarchyPath(hierarchy, targetUserCode);
  const reportingTo = hierarchyPath.at(-2) ?? null;

  /* Extract member-specific fields from the hierarchy node (API may return enriched data) */
  const memberNode = hierarchyPath.at(-1);

  /* Prefer hierarchy node fields, fallback to props */
  const displayRole = memberNode?.role ?? teamRole ?? '-';
  const employeeId = memberNode?.userCode ?? targetUserCode ?? '-';
  const email = (memberNode as any)?.email ?? '-';
  const address = (memberNode as any)?.address ?? '-';
  const dateOfJoining = (memberNode as any)?.dateOfJoining ?? '-';
  const contactNo = (memberNode as any)?.mobileNumber ?? mobileNumber ?? '-';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ─── Section title ─── */}
      <Text style={styles.sectionTitle}>User Information</Text>

      {/* ─── Info card ─── */}
      <View style={styles.card}>

        {/* Employee ID */}
        <InfoRow
          icon={<MaterialCommunityIcons name="card-account-details-outline" size={20} />}
          label="Employee ID"
          value={employeeId}
          copy
        />

        <View style={styles.divider} />

        {/* Role */}
        <InfoRow
          icon={<Feather name="user" size={20} />}
          label="Role"
          value={displayRole}
        />

        <View style={styles.divider} />

        {/* Contact */}
        <InfoRow
          icon={<Feather name="phone" size={20} />}
          label="Contact No."
          value={contactNo === '-' ? '-' : `+91 ${contactNo}`}
        />

        <View style={styles.divider} />

        {/* Email */}
        <InfoRow
          icon={<Feather name="mail" size={20} />}
          label="Email ID"
          value={email}
          copy
        />

        <View style={styles.divider} />

        {/* Address */}
        <InfoRow
          icon={<Feather name="map-pin" size={20} />}
          label="Address"
          value={address}
        />

        <View style={styles.divider} />

        {/* Date of Joining */}
        <InfoRow
          icon={<Feather name="calendar" size={20} />}
          label="Date of Joining"
          value={dateOfJoining}
        />
      </View>

      {/* ─── Reports To row (opens hierarchy modal) ─── */}
      <TouchableOpacity
        style={styles.reportsToRow}
        onPress={() => setBottomSheetVisible(true)}
        activeOpacity={0.7}
      >
        <View style={styles.rowLeft}>
          <View style={styles.iconBox}>
            <Feather name="user" size={20} />
          </View>
          <View>
            <Text style={styles.reportsToText}>
              Reports To{' '}
              {isLoading ? (
                <ActivityIndicator size="small" />
              ) : (
                <Text style={styles.reportsToName}>
                  {reportingTo?.name ?? '-'}
                  {reportingTo ? ' (Me)' : ''}
                </Text>
              )}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.color1E1E1E} />
      </TouchableOpacity>

      {/* ─── Hierarchy Bottom Sheet ─── */}
      <HeirarchyBottomSheet
        bottomSheetVisible={bottomSheetVisible}
        setBottomSheetVisible={setBottomSheetVisible}
        hierarchy={hierarchy}
        userCode={targetUserCode}
      />
    </ScrollView>
  );
}

/* ─── Styles ─── */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.colorEBF1F6 ?? '#EBF1F6',
    paddingHorizontal: 16,
  },

  sectionTitle: {
    ...(FONTS.subHeadingTitle1Bold as any),
    marginTop: 16,
    marginBottom: 12,
    color: COLORS.color1E1E1E,
  },

  card: {
    backgroundColor: COLORS.colorFFFFFF,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },

  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.colorF4F4F4 ?? '#F4F4F4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  label: {
    ...(FONTS.textParagraph12MDisable as any),
    color: COLORS.color545454,
  },

  value: {
    ...(FONTS.textParagraph14B as any),
    color: COLORS.color1E1E1E,
    marginTop: 2,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.colorEEEEEE ?? '#EEEEEE',
  },

  /* Reports To row */
  reportsToRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.colorF4F8FC ?? '#F4F8FC',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 16,
  },

  reportsToText: {
    ...(FONTS.textParagraph14M as any),
    color: COLORS.color1E1E1E,
  },

  reportsToName: {
    ...(FONTS.textParagraph14B as any),
    color: COLORS.color1E1E1E,
  },
});
