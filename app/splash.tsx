import { router } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Alert,
  AppState,
  Image,
  Linking,
  Platform,
  StatusBar,
  StyleSheet,
} from "react-native";
import { scale, verticalScale } from "../utils/responsive";

import { setToken } from "@/redux/slices/authSlice";
import {
  getPdseCode,
  getToken,
  removeToken,
  saveCurrentVersion
} from "@/services/authStorage";
import { useCheckAppVersionMutation } from "@/services/versionApi";
import * as Application from "expo-application";
import Constants from 'expo-constants';
import JailMonkey from 'jail-monkey';
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import appTheme from "../constants/theme";

const SplashScreen = () => {
  const [checkVersion] = useCheckAppVersionMutation();
  const appState = useRef(AppState.currentState);
  const hasNavigated = useRef(false); // Prevent double navigation
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.auth.user);


  const checkDeviceSecurity = async (): Promise<boolean> => {
    try {
      // Optional: Skip check in development (remove in production)
      if (__DEV__ || !Constants.isDevice) {
        console.log("Development mode → skipping root/jailbreak check");
        return true;
      }

      const isJailBroken = JailMonkey.isJailBroken();
      const canMock = JailMonkey.canMockLocation();   // extra protection

      if (isJailBroken || canMock) {
        console.warn("🚨 Compromised device detected!", { isJailBroken, canMock });

        Alert.alert(
          "Security Alert",
          "This app cannot run on a rooted or jailbroken device for security reasons.",
          [{ text: "OK", onPress: () => { } }],
          { cancelable: false }
        );

        return false; // Block further execution
      }

      return true;
    } catch (error) {
      console.error("JailMonkey error:", error);
      // Fail open or closed? Usually fail open for better UX, but you can change to `return false`
      return true;
    }
  };

  useEffect(() => {
    init();
    loadPDSECode();

    const subscription = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === "active"
        ) {
          console.log("App resumed — rechecking version");
          await init(); // Re-run full flow
        }
        appState.current = nextAppState;
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const init = async () => {
    if (hasNavigated.current) return;

    const token = await getToken();

    // restore token into redux
    dispatch(setToken(token));

    const isDeviceSafe = await checkDeviceSecurity();
    if (!isDeviceSafe) return;

    const canProceed = await checkAppVersion();
    if (!canProceed) return;

    hasNavigated.current = true;
    const userRole = user?.role;
    if(!userRole) {
      removeToken();
      router.replace("/login");
      return;
    }

    setTimeout(() => {
      if (!token) {
        router.replace("/login");
      } else if (userRole.toLowerCase() === "pdse") {
        router.replace("/pdse/(tabs)");
      } else {
        router.replace("/pdsm/(tabs)");
      }
    }, 2000);
  };

  const loadPDSECode = async () => {
    await getPdseCode();
  };

  const checkAppVersion = async () => {
    try {
      const currentVersion =
        Application.nativeApplicationVersion ?? "1.0.0";

      const response = await checkVersion({
        handset: Platform.OS === "android" ? "ANDROID" : "IOS",
        currentVersion,
      }).unwrap();

      await saveCurrentVersion(response.data.currentVersion);

      if (response.success && response.data.mandateVersion === "Y") {
        showForceUpdateAlert();
        return false; // 🚫 Block app usage
      }

      return true; // ✅ Continue normally
    } catch (error) {
      console.log("Version API error:", error);
      return true; // Optional: allow if API fails
    }
  };

  const showForceUpdateAlert = () => {
    Alert.alert(
      "Update Required",
      "A new version of the app is available. Please update to continue.",
      [
        {
          text: "Update",
          onPress: redirectToStore,
        },
      ],
      { cancelable: false }
    );
  };

  const redirectToStore = () => {
    const playStoreUrl = "https://play.google.com/store";
    const appStoreUrl = "https://apps.apple.com";

    const url =
      Platform.OS === "android" ? playStoreUrl : appStoreUrl;

    Linking.openURL(url).catch((err) =>
      console.log("Error opening store:", err)
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />

      <Image
        source={require("../assets/images/Logo2.png")}
        style={styles.logoStyle}
      />
    </SafeAreaView>
  );
};

export default SplashScreen;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    alignItems: "center",
    justifyContent: "center",
  },
  logoStyle: {
    width: scale(142),
    height: verticalScale(46),
    resizeMode: "contain",
  },
});