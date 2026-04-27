import BottomTabBar from "@/components/mobile/BottomTabBar";
import { PDSM_TABS } from "@/constants/tabs";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Tabs } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

function CustomTabBar(props: Readonly<BottomTabBarProps>) {
  return (
    <SafeAreaView>
      <BottomTabBar
        {...props}
        tabs={PDSM_TABS}
        basePath="/pdsm/(tabs)"
      />
    </SafeAreaView>
  );
}


export default function PDSMTabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={CustomTabBar}
    >
      <Tabs.Screen name="schedule" />
      <Tabs.Screen name="customers" />
      <Tabs.Screen name="team" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="dashboard" />
    </Tabs>
  );
}