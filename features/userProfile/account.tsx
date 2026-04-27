import { useCallback, useEffect, useState } from "react";
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import { Strings } from "@/constants/Constant";
import { useAppDispatch, useAppSelector } from "@/hooks";
import { logout as appLogout } from "@/redux/slices/authSlice";
import { setUnreadCount } from "@/redux/slices/notificationSlice";
import { useLogoutMutation } from "@/services/auth.api";
import { getCurrentVersion, getLoginTime, getMobileNumber, getName, getRole, getUserAttendance, removeToken, saveLoginTime } from "@/services/authStorage";
import { useGetAttendanceQuery } from "@/services/fetchAttendance.api";
import { showError } from "@/utils/toast";
import { Feather, FontAwesome5, FontAwesome6, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import appTheme from "../../constants/theme";
import { moderateScale } from "../../utils/responsive";

type MenuItem = {
  title: string;
  icon: any;
  badge?: string;
  route?: string;
  onPress?: () => void;
};

const AccountScreen = () => {
  const [mobileNo, setMobileNo] = useState<string>("null");
  const [appVersion, setAppVersion] = useState<string | null>(null);
  const [name, setName] = useState<string | null>();
  const [initials, setInitials] = useState("");
  const [userRole, setUserRole] = useState<string | null>("");
  const [todaysAttendance, setTodaysAttendance] = useState<{ dutyIn: string, dutyOut: string }>({ dutyIn: "", dutyOut: "" });
  const user = useAppSelector((state) => state.auth.user);
  const [logout, { isLoading: isLogoutLoading }] = useLogoutMutation();
  const date = new Date();
  const dispatch = useAppDispatch();

  const payload = {
    userCode: user?.user_code ?? "",
    year: date.getFullYear(),
    month: date.getMonth() + 1,
  };

  const { data, isLoading } = useGetAttendanceQuery(payload, {
    refetchOnMountOrArgChange: true, // 🔥 prevents reload on navigation
    skip: !user?.user_code,
  });

  useEffect(() => {
    if (!data) return;

    const userAttendance = data?.data?.[user?.user_code ?? ""];
    const today = new Date().toISOString().split("T")[0];

    const todays = userAttendance?.presentDates?.find(
      (item: Record<string, any>) => item[today]
    )?.[today];

    setTodaysAttendance(todays);
  }, [data]);

  const getInitials = (fullName?: string | null) => {
    if (!fullName) return "";
    const nameParts = fullName.trim().split(" ").filter(Boolean);
    if (nameParts.length === 1) {
      return nameParts[0][0].toUpperCase();
    }
    const firstInitial = nameParts[0][0];
    const lastInitial = nameParts.at(-1)?.[0];
    return (firstInitial + lastInitial).toUpperCase();
  };

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [
          storedValue,
          role,
          userNameRaw,
          version,
          mobileRaw
        ] = await Promise.all([
          getUserAttendance(),
          getRole(),
          getName(),
          getCurrentVersion(),
          getMobileNumber()
        ]);

        // eslint-disable-next-line sonarjs/no-nested-functions
        const sleep = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));
        const waitForName = async (): Promise<string | undefined> => {
          let attempts = 0;
          let value = userNameRaw;

          while (!value && attempts < 5) {
            await sleep(150);
            value = await getName();
            attempts++;
          }

          return value;
        };
        const userName = await waitForName();

        const attendance = JSON.parse(storedValue ?? "false");

        setUserRole(role);
        setName(userName && userName !== "null" ? userName : "");
        setInitials(getInitials(userName));

        if (attendance) {

          const existingLoginTime = await getLoginTime();
          if (!existingLoginTime) {
            await saveLoginTime(Date.now());
          }
        }

        setAppVersion(version);

        const mobile = typeof mobileRaw === "string" && mobileRaw !== "null"
          ? mobileRaw.replaceAll(/\D/g, "")
          : "";

        setMobileNo(mobile);

      })();
    }, [])
  );
  
  const handleLogout = async () => {
    let mobile = await getMobileNumber();
    mobile = JSON.parse(mobile || "null");
    try {
      const res = await logout({
        mobileNumber: mobile || "",
      }).unwrap();
      if (res?.success) {
        dispatch(appLogout());
        dispatch(setUnreadCount(0));
        await removeToken();
        router.push('/login');
      }
    } catch (error: any) {
      showError({
        title: "Logout Failed",
        message: error?.data?.message || "Something went wrong",
      });
    }
  }

  const MENU_ITEMS: MenuItem[] = [
    {
      title: "E-Catalog",
      icon: (
        <MaterialCommunityIcons
          name="book-open-outline"
          size={16}
          color={appTheme.COLORS.color1E1E1E}
        />
      ),
      onPress: () => {
        Linking.openURL("https://ecatalogue.heromotocorp.biz:8080/Hero/index.html")
          .catch(err => console.error("Failed to open URL:", err));
      },
    },
    {
      title: userRole === "PDSE" ? "Learn & Demo" : "Approvals",
      badge: "1 New",
      route: userRole === "PDSE" ? "/pdse/(stack)/learnAndDemo/learn-demo-screen" : "/pdsm/(stack)/approve-schedule/approval-request-screen",
      icon: (
        <MaterialCommunityIcons
          name="note-text-outline"
          size={16}
          color={appTheme.COLORS.color1E1E1E}
        />
      ),
    },
    {
      title: "Other Activities/ Campaign",
      badge: "4 New",
      route: "/pdse/(stack)/user-profile/campaigns-screen",
      icon: (
        <FontAwesome6
          name="flag"
          size={16}
          color={appTheme.COLORS.color1E1E1E}
        />
      ),
    },
    // {
    //   title: "Reports",
    //   icon: (
    //     <Octicons
    //       name="report"
    //       size={16}
    //       color={appTheme.COLORS.color1E1E1E}
    //     />
    //   ),
    // },
    {
      title: "Tour Visit",
      icon: (
        <MaterialCommunityIcons
          name="message-reply-text-outline"
          size={16}
          color={appTheme.COLORS.color1E1E1E}
        />
      ),
    },
  ];

  const SETTINGS_MENU_ITEMS: MenuItem[] = [
    // {
    //   title: "Language Settings",
    //   icon: <Feather name="settings" size={16} color={appTheme.COLORS.color1E1E1E} />,
    // },
    // {
    //   title: "Account Settings",
    //   icon: <Feather name="settings" size={16} color={appTheme.COLORS.color1E1E1E} />,
    // },
    {
      title: "Help & Support",
      route: "/pdsm/(stack)/help-support/help-support-screen",
      icon: (
        <MaterialCommunityIcons
          name="help-box-multiple-outline"
          size={16}
          color={appTheme.COLORS.color1E1E1E}
        />
      ),
    },
  ];

  const QUICK_LINKS: MenuItem[] = [
    { title: "Leaderboard", icon: <FontAwesome5 name="award" size={24} color={appTheme.COLORS.color1E1E1E} /> },
    { title: "My Activity", icon: <MaterialCommunityIcons name="clock-outline" size={24} color={appTheme.COLORS.color1E1E1E} />, route: "/pdsm/(stack)/user-profile/my-activity-screen", },
    { title: "Attendance", icon: <Feather name="user-check" size={24} color={appTheme.COLORS.color1E1E1E} />, route: "/pdsm/(stack)/user-profile/my-attendance-screen", },
  ];

  const dutyDuration = useCallback(() => {
    if (!todaysAttendance?.dutyIn) return null;

    const now = new Date();

    // Helper to convert "HH:mm" → Date object (today)
    const parseTimeToDate = (time: string) => {
      const [hours, minutes] = time.split(":").map(Number);
      const date = new Date();
      date.setHours(hours, minutes, 0, 0);
      return date.getTime();
    };

    const dutyInTime = parseTimeToDate(todaysAttendance.dutyIn);

    const dutyOutTime = todaysAttendance?.dutyOut
      ? parseTimeToDate(todaysAttendance.dutyOut)
      : now.getTime(); // fallback to current time

    if (Number.isNaN(dutyInTime) || Number.isNaN(dutyOutTime)) return null;

    const durationMs = dutyOutTime - dutyInTime;

    if (durationMs < 0) return null;

    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours}h ${minutes}m`;
  }, [todaysAttendance]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={appTheme.COLORS.color1E1E1E} />
          </TouchableOpacity>

          <Image source={require("../../assets/images/Logo2.png")} style={styles.logo} />

          <TouchableOpacity>
            {/* <FontAwesome6 name={'question-circle'} size={24} color={appTheme.COLORS.color1E1E1E} /> */}
          </TouchableOpacity>
        </View>

        {/* PROFILE CARD */}
        <View style={styles.profileCard}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials ?? ''}</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{user?.name ?? ''}</Text>
              <Text style={styles.phone}>{user?.mobile_number ?? "-"}</Text>
            </View>

            <TouchableOpacity style={styles.rightArrow} onPress={() => router.push("/pdse/(stack)/user-profile/account-details-screen")}>
              <FontAwesome6 name={'angle-right'} size={16} color={appTheme.COLORS.color1E1E1E} />
            </TouchableOpacity>
          </View>

          <View style={[styles.sessionRow, !todaysAttendance?.dutyIn && { backgroundColor: appTheme.COLORS.colorEEEEEE }]}>
            {!isLoading && <View style={styles.sessionTime}>
              <View style={styles.sessionIcon}>
                {/* <Image source={require("../../assets/images/account-sun.png")} style={styles.sunIcon} /> */}
                <Ionicons name="time" size={20} color={todaysAttendance?.dutyIn ? appTheme.COLORS.color09AE35 : appTheme.COLORS.colorEEEEEE} />
              </View>
              {todaysAttendance?.dutyIn?.length > 0 && (
                <Text style={styles.sessionText}>
                  {dutyDuration()}{"\n"}
                  <Text style={styles.sessionSub}>
                    Attendance marked at {(() => {
                      const [h, m] = todaysAttendance.dutyIn.split(":");
                      const hr = +h % 12 || 12;
                      return `${hr}:${m} ${+h >= 12 ? "PM" : "AM"}`;
                    })()}
                  </Text>
                </Text>
              )}

              {!todaysAttendance?.dutyIn && <Text style={styles.sessionText}>
                No check-in today
              </Text>}

            </View>}
          </View>
        </View>

        {/* QUICK LINKS */}
        <View style={styles.quickRow}>
          {QUICK_LINKS.map((item) => (
            <TouchableOpacity key={item.title} style={styles.quickCard} onPress={() => item?.route ? router.push(item?.route) : null}>
              {item.icon}
              <Text style={styles.quickText}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* MENU */}
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.title}
              style={[styles.menuItem, { flex: 1 }]}
              onPress={() => {
                if (item.onPress) {
                  item.onPress();
                } else if (item.route) {
                  router.push(item.route);
                }
              }}
            >
              <View style={[styles.menuItemLeft, { flex: 1 }]}>
                <View style={styles.menuIconContainer}>
                  {item.icon}
                </View>

                <Text style={[styles.menuText, { flex: 1 }]} numberOfLines={1} ellipsizeMode="tail">{item.title}</Text>

                {item.badge && (
                  <View style={styles.badge}>
                    <Image
                      source={require("../../assets/images/account-badge-star.png")}
                      style={styles.badgeStar}
                    />
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                )}
              </View>

              <Image source={require("../../assets/images/arrow-right.png")} style={styles.arrow} />
            </TouchableOpacity>
          ))}
        </View>

        {/* SETTINGS */}
        <View style={styles.settingsMenuCard}>
          {SETTINGS_MENU_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.title}
              style={styles.menuItem}
              onPress={() => {
                if (item.onPress) {
                  item.onPress();
                } else if (item.route) {
                  router.push(item.route);
                }
              }}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconContainer}>
                  {item.icon}
                </View>
                <Text style={styles.menuText}>{item.title}</Text>
              </View>

              <Image source={require("../../assets/images/arrow-right.png")} style={styles.arrow} />
            </TouchableOpacity>
          ))}
        </View>

        {/* LOG OUT */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} disabled={isLogoutLoading}>
          <Text style={styles.logoutText}>{Strings.LOG_OUT}</Text>
        </TouchableOpacity>

        {/* FOOTER */}
        {appVersion && <Text style={styles.version}>app v {appVersion}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
};

export default AccountScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F8FC",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: moderateScale(16),
    // marginTop: moderateScale(20),
  },
  back: {
    width: 24,
    height: 24,
  },
  logo: {
    width: 74.4,
    height: 24,
  },
  help: {
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: "center",
    borderWidth: 1,
    borderColor: "#999",
  },

  profileCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 14,
    // padding: 14,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: moderateScale(14),
    paddingHorizontal: moderateScale(14),
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: { fontWeight: "600", color: appTheme.COLORS.color1E1E1E, fontFamily: "Archivo-VariableFont_wdth-wght", fontSize: 24 },
  name: { fontSize: 18, fontWeight: "300", color: appTheme.COLORS.color1E1E1E, fontFamily: "Archivo-VariableFont_wdth-wght" },
  phone: { fontSize: 14, color: appTheme.COLORS.color545454, marginTop: 4, fontFamily: "Archivo-VariableFont_wdth-wght", },
  rightArrow: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  arrow: { height: 16, width: 16, },

  sessionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: moderateScale(14),
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorE7FFEE,
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    margin: 2
  },
  sessionTime: { flexDirection: 'row', alignItems: 'center', },
  sessionIcon: { height: 32, width: 32, backgroundColor: appTheme.COLORS.colorFFFFFF, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  sunIcon: { height: 20, width: 20 },
  sessionText: { fontSize: 16, marginLeft: moderateScale(8), color: appTheme.COLORS.color1E1E1E, fontWeight: '600', fontFamily: "Archivo-VariableFont_wdth-wght", },
  sessionSub: { color: appTheme.COLORS.color545454, fontSize: 14, fontFamily: "Archivo-VariableFont_wdth-wght", fontWeight: '400', marginTop: moderateScale(10) },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoffText: { marginRight: 6 },

  quickRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    margin: 16,
  },

  /* --------------------------
    CUSTOM SWITCH
---------------------------*/
  switchContainer: {
    width: 86,
    height: 20,
    borderRadius: 30,
    backgroundColor: appTheme.COLORS.color1E1E1E,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    marginTop: moderateScale(15)
  },

  switchActive: {
    backgroundColor: appTheme.COLORS.color09AE35,
  },

  switchLabel: {
    fontSize: 12,
    color: appTheme.COLORS.colorFFFFFF,
    fontWeight: "400",
    fontFamily: "Archivo-VariableFont_wdth-wght",
    paddingLeft: moderateScale(12)
  },

  switchLabelActive: {
    color: appTheme.COLORS.colorFFFFFF,
    paddingLeft: moderateScale(0),
    paddingRight: moderateScale(10),
    fontWeight: "400",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  switchThumb: {
    width: 18,
    height: 18,
    borderRadius: 13,
    backgroundColor: "#fff",
    position: "absolute",
    top: 1,
  },

  thumbLeft: {
    left: 1,
  },

  thumbRight: {
    right: 1,
  },
  quickCard: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingVertical: moderateScale(16),
    marginHorizontal: 4,
    borderRadius: 12,
    alignItems: "center",
  },
  linkIcon: { height: 24, width: 24 },
  quickText: { fontWeight: "500", marginTop: moderateScale(7), fontSize: 14, color: appTheme.COLORS.color1E1E1E, fontFamily: "Archivo-VariableFont_wdth-wght", },

  menuCard: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    marginHorizontal: moderateScale(16),
    borderRadius: 14,
    // paddingVertical: moderateScale(8),
    // paddingHorizontal: 10,
  },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center' },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    // padding: moderateScale(14),
    alignItems: "center",
    // borderBottomWidth: 0.5,
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
    marginHorizontal: 15,
    marginTop: moderateScale(15),
    paddingBottom: moderateScale(10),
  },
  bottomLine: { margin: 15, backgroundColor: appTheme.COLORS.colorEEEEEE },
  menuIconContainer: { backgroundColor: appTheme.COLORS.colorF4F8FC, height: 32, width: 32, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  menuIcon: { height: 16, width: 16, },
  menuText: { fontSize: 16, marginLeft: moderateScale(10), color: appTheme.COLORS.color1E1E1E, fontWeight: "600", fontFamily: "Archivo-VariableFont_wdth-wght" },
  menuRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  badge: {
    backgroundColor: appTheme.COLORS.colorFFE9E9,
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(2),
    borderRadius: 10,
    marginRight: moderateScale(6),
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: moderateScale(10),
  },
  badgeStar: { height: 14, width: 14 },
  badgeText: { fontSize: 12, color: appTheme.COLORS.color1E1E1E, fontWeight: "100", fontFamily: "Archivo-VariableFont_wdth-wght" },

  settingsMenuCard: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    marginHorizontal: moderateScale(16),
    borderRadius: 14,
    paddingVertical: moderateScale(8),
    marginTop: moderateScale(20),
  },

  logoutBtn: {
    // margin: 16,
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(16),
  },
  logoutText: {
    color: appTheme.COLORS.color1E1E1E,
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Archivo-VariableFont_wdth-wght"
  },

  version: {
    // textAlign: "center",
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    marginBottom: moderateScale(20),
    marginHorizontal: moderateScale(16),
    marginTop: moderateScale(5),
    fontWeight: '400',
    fontFamily: "Archivo-VariableFont_wdth-wght"
  },
});