import appTheme from "@/constants/theme";
import { CalendarTick, SearchIcon } from '@assets/images/svg';
import { Bell, ChevronRight, LogOut } from 'lucide-react-native';
import React, { useState } from 'react';
// IMPORTED Pressable, REMOVED TouchableOpacity
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MENU_ITEMS } from './menuConfig';

import { formatName } from "@/features/schedule/ScheduledVisitsScreen";
import { useAppSelector } from "@/hooks";
import { setAuth } from "@/redux/slices/authSlice";
import { useLogoutMutation } from "@/services/auth.api";
import { getMobileNumber, removeToken } from "@/services/authStorage";
import { showError } from "@/utils/toast";
import { router, useGlobalSearchParams, usePathname } from "expo-router";
import { useDispatch } from "react-redux";

const LogOutIcon = LogOut as any;
const ChevronRightIcon = ChevronRight as any;

type Breadcrumb = {
  label: string;
  route?: string;
  active?: boolean;
};

export default function TopBar() {

  const dispatch = useDispatch();
  const [showDropdown, setShowDropdown] = useState(false);
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const user = useAppSelector((state) => state.auth.user);
  const [logout, { isLoading }] = useLogoutMutation();


  const getTeamsUserBreadcrumbs = (route: string, tabName: string) => {
    if (!route.includes("/teams/user")) return null;

    const baseCrumb = [
      { label: "Teams" },
      { label: "Users", route: "/Teams/User" }
    ];

    if (route.includes("create-single")) {
      return [...baseCrumb, { label: "Create New Single User", active: true }];
    }

    if (route.includes("create-multiple")) {
      return [...baseCrumb, { label: "Create New Multiple Users", active: true }];
    }

    if (route.includes("edit-") || route.includes("/edit/")) {
      return [...baseCrumb, { label: "Edit Profile", active: true }];
    }

    if (
      route.includes("profile/") ||
      route.includes("user/") ||
      (route.includes("teams") && /\/user\/[^/]+$/.test(route))) {
      return [
        ...baseCrumb,
        { label: tabName ?? "Profile", active: true }
      ];
    }

    return baseCrumb;
  };

  const getAttendanceBreadcrumbs = (route: string, tabName: string) => {
    if (!route.includes("/teams/attendance")) return null;

    if (tabName === "Leave Information") {
      return [
        { label: "Teams" },
        { label: "Attendance", route: "/Teams/Attendance" },
        { label: "Leave Information", active: true }
      ];
    }

    return [
      { label: "Teams" },
      { label: "Attendance", active: true }
    ];
  };

  const getMenuBreadcrumbs = (route: string) => {
    for (const item of MENU_ITEMS) {
      if (route === item.route?.toLowerCase()) {
        return [{ label: item.label, active: true }];
      }

      const child = item.children?.find(
        (c) => route === c.route?.toLowerCase()
      );

      if (child) {
        return [
          { label: item.label, route: item.route },
          { label: child.label, active: true }
        ];
      }
    }

    return null;
  };

  const getBreadcrumbs = (): Breadcrumb[] => {
    const route = (pathname || "").toLowerCase();
    const tabName = params.tab as string;

    if (route.includes("coming-soon")) {
      return [{ label: "Coming Soon", active: true }];
    }

    if (route.includes("upload-plan")) {
      return [
        { label: "Workzones" },
        { label: "Beat Plan", route: "/workzones/beat-plan" },
        { label: "Upload Plan", active: true }
      ];
    }

    if (route.includes("/customers/all-customers")) {
      const baseCrumb = [{ label: "Customers" }, { label: "All Customers", route: "/customers/all-customers" }];

      // ✅ when parent page itself is loaded
      if (route === "/customers/all-customers") {
        return [
          { label: "Customers" },
          { label: "All Customers", route: "/customers/all-customers", active: true }
        ];
      }
      if (route.includes("create-new-customer")) {
        return [...baseCrumb, { label: "Create Single Customer", active: true }];
      }
      if (route.includes("upload-customers")) {
        return [...baseCrumb, { label: "Create Multiple Customers", active: true }];
      }

      if (route.includes("edit-") || route.includes("/edit/")) {
        return [...baseCrumb, { label: "Edit Profile", active: true }];
      }

      if (route.includes("profile/") || route.includes("/profile/") || (route.includes("customers") && route.match(/\/profile\/[^\/]+$/))) {
        const currentTabLabel = tabName ? tabName : "Profile";
        return [...baseCrumb, { label: currentTabLabel, active: true }];
      }
      return baseCrumb;
    }

    if (route.includes("customers/customer-attributes")) {
      const baseCrumb = [{ label: "Customers" }, { label: "Customer Attributes", route: "/customers/customer-attributes" }];

      
      if (route === "/customers/customer-attributes") {
        return [
          { label: "Customers" },
          { label: "Customer Attributes", route: "/customers/customer-attributes", active: true }
        ];
      }
      if (route.includes("edit-") || route.includes("/edit/")) {
        return [...baseCrumb, { label: "Edit Attributes", active: true }];
      }
      return baseCrumb;
    }
    const teamsUser = getTeamsUserBreadcrumbs(route, tabName);
    if (teamsUser) return teamsUser;

    const attendance = getAttendanceBreadcrumbs(route, tabName);
    if (attendance) return attendance;

    const menu = getMenuBreadcrumbs(route);
    if (menu) return menu;

    return [{ label: "Dashboard", active: true }];
  };

  const handleLogout = async () => {
    let mobile = await getMobileNumber();
    mobile=JSON.parse(mobile ?? "null");
    setShowDropdown(false);
    try {
      const res = await logout({
        mobileNumber: mobile ?? "",
      }).unwrap();
      if (res?.success) {
        dispatch(
          setAuth({
            token: null,
            role: null,
            pdseCode: null,
            pdsmCode: null,
            hgpdCode: null,
          })
        );
        await removeToken()
        router.replace("/login");
      }
    } catch (error: any) {
      showError({
        title: "Logout Failed",
        message: error?.data?.message || "Something went wrong",
      });
    }

  };

  const breadcrumbs = getBreadcrumbs();
  const pageTitle = breadcrumbs[0].label;

  return (
    <View style={styles.topbarContainer}>


      {/* LEFT SIDE: Title & Breadcrumbs */}
      <View style={styles.leftSection}>
        <Text style={styles.pageTitle}>{pageTitle}</Text>


        <View style={styles.breadcrumbRow}>
          <Pressable
            onPress={() => router.push('/')}
            style={({ pressed }) => [pressed && { opacity: 0.6 }]}
          >
            <Text style={[styles.breadcrumbInactive, { cursor: 'pointer' } as any]}>Home</Text>
          </Pressable>

          <ChevronRightIcon size={10} color="#545454" />

          {breadcrumbs.map((crumb) => (
            <React.Fragment key={`${crumb.label}-${'route' in crumb ? crumb.route : 'no-route'}`}>

              {"route" in crumb && crumb.route && !crumb.active ? (
                <Pressable
                  onPress={() => router.push(crumb.route as any)}
                  style={({ pressed }) => [pressed && { opacity: 0.6 }]}
                >
                  <Text style={[styles.breadcrumbInactive, { cursor: 'pointer' } as any]}>
                    {crumb.label}
                  </Text>
                </Pressable>
              ) : (
                <Text
                  style={
                    "active" in crumb && crumb.active
                      ? styles.breadcrumbActive
                      : styles.breadcrumbInactive
                  }
                >
                  {crumb.label}
                </Text>
              )}


              {breadcrumbs.length > 1 && crumb !== breadcrumbs.at(-1) && (
                <ChevronRightIcon size={10} color="#545454" />
              )}

            </React.Fragment>
          ))}
        </View>
      </View>

      {/* RIGHT SIDE: Search, Icons, Profile */}
      <View style={styles.rightSection}>

        <View style={styles.nonProfile}>

          {/* Search Bar */}
          <View style={styles.searchBox}>
            <SearchIcon width={16} height={16} stroke="#8C8C8C" />
            <TextInput
              placeholder="Search for something.."
              placeholderTextColor="#8C8C8C"
              style={styles.searchInput}
            />
          </View>

          {/* Calendar Icon */}
          <Pressable style={({ pressed }) => [pressed && { opacity: 0.6 }]}>
            <CalendarTick width={24} height={24} stroke={appTheme.COLORS.color1E1E1E} strokeWidth={1.5} />
          </Pressable>

          {/* Bell with Badge */}
          <Pressable style={({ pressed }) => [styles.bellContainer, pressed && { opacity: 0.6 }]}>
            <Bell width={19} height={22} stroke={appTheme.COLORS.color1E1E1E} strokeWidth={1.5} />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>3</Text>
            </View>
          </Pressable>
        </View>

        {/* Profile with Dropdown */}
        <View style={styles.profileContainer}>
          <Pressable
            style={({ pressed }) => [styles.profileBox, pressed && { opacity: 0.6 }]}
            onPress={() => setShowDropdown(!showDropdown)}
          >
            <Image
              source={{ uri: 'https://i.pravatar.cc/150?img=11' }}
              style={styles.avatar}
            />
            <Text style={styles.profileText}>Hi {user?.name ? formatName(user.name) : user?.name}!</Text>
          </Pressable>

          {/* Dropdown Menu */}
          {showDropdown && (
            <View style={styles.dropdownMenu}>
              <Pressable
                style={({ pressed }) => [styles.dropdownItem, pressed && { opacity: 0.6 }]}
                onPress={handleLogout}
                disabled={isLoading}
              >
                <LogOutIcon size={13} color={appTheme.COLORS.colorAC2929} />
                <Text style={styles.dropdownItemText}>Logout</Text>
              </Pressable>
            </View>
          )}
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topbarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingVertical: 8,
    paddingHorizontal: 24,
    zIndex: 50,
  },
  leftSection: { gap: 12, flexDirection: 'column', },

  pageTitle: {
    fontSize: appTheme.SIZES.fontSizeXL,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold
  },

  breadcrumbRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  breadcrumbInactive: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular
  },

  breadcrumbActive: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.colorAC2929,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular
  },

  rightSection: { flexDirection: 'row', alignItems: 'center', gap: 16, },
  nonProfile: { flexDirection: 'row', alignItems: 'center', gap: 8, },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', width: 221, borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE, borderRadius: 8, padding: 8, gap: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color1E1E1E,
    outlineStyle: 'none',
    fontFamily: appTheme.FONT_FAMILY.archivoRegular
  } as any,

  bellContainer: { position: 'relative' },
  badge: {
    position: 'absolute', top: -6, right: -6, width: 16, height: 16, borderRadius: 8,
    backgroundColor: appTheme.COLORS.colorAC2929, justifyContent: 'center', alignItems: 'center',
  },

  badgeText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: appTheme.FONT_SIZES.paragraph5,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold
  },

  profileBox: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, cursor: 'pointer' as any },
  avatar: { width: 24, height: 24, borderRadius: 12 },

  profileText: {
    fontSize: appTheme.SIZES.fontSizeXM,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold
  },

  profileContainer: { position: 'relative' },
  dropdownMenu: {
    position: 'absolute',
    top: 33,
    right: 18,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 6,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 9,
    elevation: 5,
    minWidth: 102,
    zIndex: 1000,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 9,
    gap: 7,
    cursor: 'pointer' as any,
  },

  dropdownItemText: {
    fontSize: appTheme.SIZES.fontSizeXXS,
    color: appTheme.COLORS.colorAC2929,
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },

});