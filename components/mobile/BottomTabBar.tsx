import { Ionicons } from "@expo/vector-icons";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { router } from "expo-router";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import appTheme from "../../constants/theme";

type TabItem = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const TABS: TabItem[] = [
  { key: "schedule", label: "My Schedule", icon: "calendar-outline" },
  { key: "customers", label: "Customers", icon: "people-outline" },
  { key: "orders", label: "Orders", icon: "cube-outline" },
  { key: "dashboard", label: "Dashboard", icon: "stats-chart-outline" },
];

const ACTIVE_COLOR = "#FFFFFF";
const INACTIVE_COLOR = "rgba(255,255,255,0.55)";

type BottomTabBarPropsCustom = BottomTabBarProps & {
  tabs: TabItem[];
  basePath: string;
};


const BottomTabBar = ({ state, tabs, basePath }: BottomTabBarPropsCustom) => {
  const currentRoute = state.routes[state.index];
  return (
    <SafeAreaView edges={["bottom"]} style={styles.container}>
      {tabs.map(tab => {
        let routeName = currentRoute.name;
        if (routeName.endsWith("/index")) {
          routeName = routeName.replace(/\/index$/, "");
        }
        // If routeName contains a slash, take the last segment
        if (routeName.includes("/")) {
          routeName = routeName.split("/").pop() ?? routeName;
        }
        const isActive = routeName.toLowerCase() === tab.key.toLowerCase();
        return (
          <View key={tab.key} style={{ flex: 1}}>
          <TouchableOpacity
            style={styles.tabItem}
            disabled={isActive}
            // onPress={() => navigation.navigate(tab.key as never)}
            onPress={() => router.replace(`${basePath}/${tab.key}`)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={tab.icon}
              size={24}
              color={isActive ? ACTIVE_COLOR : INACTIVE_COLOR}
            />
            <Text
              style={[
                styles.label,
                isActive ? styles.labelActive : styles.labelInactive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
          </View>
        );
      })}

    </SafeAreaView>
  );
};

export default BottomTabBar;


const styles = StyleSheet.create({
  container: {
    position: "absolute", // 🔥 REQUIRED FOR EXPO
    bottom: 0,
    left: 0,
    right: 0,
    // height: 72,
    backgroundColor: appTheme.COLORS.color1E1E1E,

    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,

    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 12,
  },

  tabItem: {
    alignItems: "center",
    flex: 1,
  },

  icon: {
    width: 24,
    height: 24,
    marginBottom: 2,
  },

  label: {
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontSize: 12,
    marginTop: 2,
  },

  labelActive: {
    color: appTheme.COLORS.colorFFFFFF,
    fontWeight: "300",
  },

  labelInactive: {
    color: "#C4C4C4",
    fontWeight: "200",
  },

  redStrip: {
    height: 6,
    width: 30,
    backgroundColor: appTheme.COLORS.colorAC2929,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    marginTop: 8,
    alignSelf:'center'
  },
});


