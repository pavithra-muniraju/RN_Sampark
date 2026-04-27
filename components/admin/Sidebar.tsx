import appTheme from "@/constants/theme";
import { router, usePathname } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MENU_ITEMS } from "./menuConfig";

interface SidebarProps {
  activeRoute?: string; 
}

export default function Sidebar({ activeRoute }: Readonly<SidebarProps>) {
  const pathname = usePathname();

  const isChildActive = (childRoute: string) => {
    const route = (pathname || "").toLowerCase();
    const child = (childRoute || "").toLowerCase();

    if (child.includes('coming-soon')) return false; 
    
    // --- BULLETPROOF FIX FOR TEAMS/USER ---
    if (child.includes('teams/user') && route.includes('teams/user')) {
      return true;
    }

    // NEW: BULLETPROOF FIX FOR TEAMS/ATTENDANCE
    if (child.includes('teams/attendance') && route.includes('teams/attendance')) {
      return true;
    }
    if (child.includes('teams/teamActivity') && route.includes('teams/teamActivity')) {
          return true;
    }
    if (activeRoute === childRoute ||
      (childRoute === '/customers/all-customers' && activeRoute === '/customers/all-customers/create-new-customer')) {
      return true;
    }

    if (activeRoute === childRoute ||
      (childRoute === '/customers/all-customers' && activeRoute === '/customers/all-customers/upload-customers')) {
      return true;
    }
    if (activeRoute === childRoute ||
      (childRoute === '/customers/all-customers' && activeRoute?.includes('/customers/all-customers/profile/'))) {
      return true;
    }

    if (activeRoute === childRoute ||
      (childRoute === '/customers/all-customers' && activeRoute?.includes('/customers/all-customers/edit/'))) {
      return true;
    }
    
    if(child.includes('customers/profile') && route.includes('customers/profile')) {
      return true;
    }
    // Specific exception for workzones
    if (child.includes('workzones/beat-plan') && route.includes('upload-plan')) {
      return true;
    }

    // General matching
    const cleanRoute = route.replaceAll(/\/\(.*?\)/g, '');
    const cleanChild = child.replaceAll(/\/\(.*?\)/g, '');

    return cleanRoute === cleanChild || cleanRoute.startsWith(cleanChild + '/');
  };

  const isParentActive = (item: any) => {
    const route = (pathname || "").toLowerCase();

    if (item?.route?.toLowerCase()?.includes('coming-soon')) return false; 
    
    if (item.route) {
      const parent = item.route.toLowerCase();
      const cleanRoute = route.replaceAll(/\/\(.*?\)/g, '');
      const cleanParent = parent.replaceAll(/\/\(.*?\)/g, '');
      
      if (cleanRoute === cleanParent || cleanRoute.startsWith(cleanParent + '/')) {
        return true;
      }
    }
    
    if (item.children) {
      return item.children.some((child: any) => isChildActive(child.route));
    }
    
    return false;
  };

  const getInitialExpanded = () => {
    const parent = MENU_ITEMS.find((item) => isParentActive(item));
    return parent ? parent.id : null;
  };

  const [expandedMenu, setExpandedMenu] = useState<string | null>(getInitialExpanded());

  useEffect(() => {
    const parent = MENU_ITEMS.find((item) => isParentActive(item));
    if (parent?.children) setExpandedMenu(parent.id);
  }, [pathname]);

  const handlePress = (item: any) => {
    if (item.children && item.children.length > 0) {
      setExpandedMenu((prev) => (prev === item.id ? null : item.id));

      const alreadyActive = isParentActive(item);
      if (!alreadyActive && item.children[0].route) {
        router.push(item.children[0].route);
      }
    } else if (item.route) {
      router.push(item.route);
    }
  };

  return (
    <View style={styles.sidebarContainer}>
      <View style={styles.logoContainer}>
        <Image
          source={require("../../assets/images/Logo2.png")}
          style={styles.logoImage}
          resizeMode="contain"
        />
      </View>

      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        <View style={styles.menuList}>
          {MENU_ITEMS.map((item) => {
            const isActiveParent = isParentActive(item);
            const isExpanded = expandedMenu === item.id;
            const ParentIcon = item.icon as any;

            return (
              <View key={item.id}>
                <Pressable
                  onPress={() => handlePress(item)}
                  style={({ pressed }) => [
                    styles.navItem,
                    pressed && { backgroundColor: "#F9FAFB" },
                  ]}
                >
                  <View style={styles.iconBox}>
                    <ParentIcon
                      size={12} 
                      color={isActiveParent ? "#1E1E1E" : "#545454"}
                    />
                  </View>
                  <Text
                    style={[
                      styles.navText,
                      isActiveParent && styles.navTextActiveParent,
                    ]}
                  >
                    {item.label}
                  </Text>

                  {isActiveParent && <View style={styles.activePill} />}
                </Pressable>

                {item.children && isExpanded && (
                  <View style={styles.subMenuContainer}>
                    {item.children.map((child) => {
                      const isActiveChild = isChildActive(child.route);
                      return (
                        <Pressable
                          key={child.id}
                          onPress={() => router.push(child.route)}
                          style={({ pressed }) => [
                            styles.subNavItem,
                            pressed && { backgroundColor: "#F9FAFB" },
                          ]}
                        >
                          <Text
                            style={[
                              styles.subNavText,
                              isActiveChild && styles.subNavTextActive,
                            ]}
                          >
                            {child.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebarContainer: {
    flex:1,
    maxWidth: 200, 
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRightWidth: 1,
    borderRightColor: appTheme.COLORS.colorEEEEEE,
    height: "100%",
  },
  logoContainer: { paddingTop: 23, paddingBottom: 18, paddingHorizontal: 36 }, 
  logoImage: { width: 99, height: 32 }, 
  scrollArea: { flex: 1 },
  menuList: { paddingBottom: 29 }, 
  navItem: {
    flexDirection: "row", alignItems: "center", height: 35, 
    paddingLeft: 20, paddingRight: 18, position: "relative", 
  },
  iconBox: { width: 16, height: 16, justifyContent: "center", alignItems: "center", marginRight: 11 }, 
  
  navText: {
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color545454, 
    flex: 1, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular 
  },
  navTextActiveParent: { 
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, 
    color: appTheme.COLORS.color1E1E1E 
  },

  chevronBox: { marginLeft: "auto" },
  activePill: {
    position: "absolute", right: 0, width: 4, height: 23, 
    backgroundColor: appTheme.COLORS.colorAC2929, borderTopLeftRadius: 7, borderBottomLeftRadius: 7, 
  },
  subMenuContainer: { paddingVertical: 6 }, 
  subNavItem: { height: 29, justifyContent: "center", paddingLeft: 42, paddingRight: 18 }, 
  
  subNavText: { 
    fontSize: appTheme.SIZES.fontSizeXM, 
    color: appTheme.COLORS.color545454, 
    fontFamily: appTheme.FONT_FAMILY.archivoRegular 
  },
  subNavTextActive: { 
    color: appTheme.COLORS.colorAC2929, 
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium 
  },
});