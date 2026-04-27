import { useFonts } from "expo-font";
import { Platform } from "react-native";
import { PersistGate } from "redux-persist/integration/react";

import { toastConfig } from "@/utils/ToastConfig";
import { Stack } from "expo-router";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { Provider } from "react-redux";
import { persistor, store } from "../store";

import { NetworkSyncProvider } from "@/components/mobile/NetworkSyncProvider";
import { initDB } from "@/db/schema";
import { setupSSLPinning } from "@/utils/sslPinning";
import { useEffect, useState } from "react";
// added to remove autofill blue background and works only for web version
import "../global.css";
export default function RootLayout() {
  const [isDbReady, setDbReady] = useState(false);
  const [ready, setReady] = useState(false);

  const [fontsLoaded] = useFonts({
    Archivo: require("../assets/fonts/Archivo-Italic-VariableFont_wdth-wght.ttf"),
    ArchivoRegular: require("../assets/fonts/Archivo-Regular.ttf"),
    ArchivoMedium: require("../assets/fonts/Archivo-Medium.ttf"),
    ArchivoBold: require("../assets/fonts/Archivo-Bold.ttf"),
    ArchivoSemiBold: require("../assets/fonts/Archivo-SemiBold.ttf"),
  });
  

  useEffect(() => {
    setupSSLPinning().finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") {
      initDB();
    }
    setDbReady(true);
  }, []);


  if (!isDbReady || !fontsLoaded || !ready) return null;

  return (
    <PaperProvider>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <SafeAreaProvider>
            {Platform.OS !== "web" ? (
              <NetworkSyncProvider>
                <Stack screenOptions={{ headerShown: false }} />
              </NetworkSyncProvider>
            ) : (
              <Stack screenOptions={{ headerShown: false }} />
            )}
            <Toast config={toastConfig} />
          </SafeAreaProvider>
        </PersistGate>
      </Provider>
    </PaperProvider >
  );
}