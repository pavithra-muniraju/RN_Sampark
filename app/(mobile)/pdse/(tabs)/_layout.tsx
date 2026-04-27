import BottomTabBar from "@/components/mobile/BottomTabBar";
import { PDSE_TABS } from "@/constants/tabs";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Tabs } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

// 👇 Mark props as readonly
function CustomTabBar(props: Readonly<BottomTabBarProps>) {
  return (
    <SafeAreaView>
      <BottomTabBar
        {...props}
        tabs={PDSE_TABS}
        basePath="/pdse/(tabs)"
      />
    </SafeAreaView>
  );
}

export default function PDSETabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={CustomTabBar}
    >
      <Tabs.Screen name="schedule" />
      <Tabs.Screen name="customers" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="dashboard" />
    </Tabs>
  );
}