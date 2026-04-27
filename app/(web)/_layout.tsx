import Sidebar from "@/components/admin/Sidebar";
import TopBar from "@/components/admin/TopBar";
import { setToken } from "@/redux/slices/authSlice";
import { getToken } from "@/services/authStorage";
import { store } from "@/store";
import { Slot, usePathname } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";

export default function WebLayout() {
  // Now we get the real URL dynamically (e.g., "/workzones/beat-plan")
  const pathname = usePathname();

  const loadAuth = async () => {
  const token = await getToken();

  if (token) {
    store.dispatch(setToken(token)); // ✅ only token
  }
};

  useEffect(() => {
    loadAuth();
  }, []);

  return (
    <View style={{ flex: 1, flexDirection: "row", backgroundColor: "#F9FAFB" }}>
      {/* Pass the real URL down to our components */}
      <Sidebar activeRoute={pathname} />

      <View style={{ flex: 1 }}>
        <TopBar />
        
        <View style={{ flex: 1 }}>
          <Slot />
        </View>
      </View>
    </View>
  );
}