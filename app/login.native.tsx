
import { setAuth } from "@/redux/slices/authSlice";
import { useLoginMutation } from "@/services/auth.api";
import { getPdseCode, saveAccessToken, saveHgpdCode, saveMobileNumber, saveName, saveOrderAccess, savePdseCode, saveRole, saveToken, saveUserAttendance, saveUserCode, saveUserId, saveUsername } from "@/services/authStorage";
import { showError, showSuccess } from "@/utils/toast";
import * as Linking from 'expo-linking';
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";
import ForgetPasswordBottomSheet from '../components/mobile/BottomSheetComponent/ForgetPasswordBottomSheet';
import PrimaryButton from "../components/mobile/PrimaryButton";
import TextInputComponent from "../components/mobile/TextInputComponent";
import { AppConstant, Strings } from "../constants/Constant";
import appTheme from "../constants/theme";
import { deviceHeight } from "../utilities/dimensions";
import { moderateScale, scale, verticalScale } from "../utils/responsive";


/* -------------------------------------------------------------------------- */
/*                                   SCREEN                                   */
/* -------------------------------------------------------------------------- */

const LoginScreen = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [showForgetPass, setShowForgetPass] = useState(false);
  const dispatch = useDispatch();

  // navigation loader control
  const [navigating, setNavigating] = useState(false);

  const [login, { isLoading }] = useLoginMutation();

  const validate = () => {
    if (!email || !password) {
      showError({ title: 'Missing Fields', message: "Please enter User ID and Password", position: "bottom" })
      return;
    }
    handleLogin();

    setError("");
    handleLogin();
  };



  const handleLogin = async () => {
    try {
      const res = await login({
        name: "",
        phone: email,
        password,
      }).unwrap();

      if (res?.success) {
        console.log('LOGIN RES-->',res)
        setNavigating(true);
        // Create an array of promises to await
        const storageActions = [
          saveToken(JSON.stringify(res.token)),
          saveAccessToken(JSON.stringify(res.accessToken)),
          saveName(res?.name ?? ""),
          saveRole(res?.role ?? ""), // Determine role based on presence of pdsm_code
          saveUsername(res?.username || ""),
          saveUserCode(res?.user_code || ""),
          saveUserId(res?.userId || ""),
          savePdseCode(res.pdse_code || ""), // Add fallback
          saveMobileNumber(JSON.stringify(res.mobile_number || email)),
          saveUserAttendance(JSON.stringify(res.attendanceFlag)),
          saveOrderAccess(JSON.stringify(res?.can_order))
        ];

        // ONLY save hgpd_code if it exists in the response
        if (res.hgpd_code) {
          storageActions.push(saveHgpdCode(JSON.stringify(res.hgpd_code)));
        }

        dispatch(setAuth(res));

        await Promise.all(storageActions);
        await getPdseCode();

        // Do not await getPdseCode() inside the Promise.all for saving data; 
        // check it afterwards if verify needed.

        AppConstant.Token = res.token;
        setTimeout(() => {
          showSuccess({ title: 'Login Successful', message: "Welcome back 👋", position: "top" });
          setNavigating(false);
          if(res.role.toLowerCase() === "pdse"){
            router.replace("/pdse/(tabs)");
          } else {
            router.replace("/pdsm/(tabs)");
          }
        }, 2000);
      }
    } catch (error: any) {
      console.log('LOGIN Status:', error);
      setNavigating(false);
      showError({ title: 'Login Failed', message: error?.data?.message || "Something went wrong", position: "top" });
    }
  };


  const openEmail = () => {
    const to = 'parts.l1@heromotocorp.com';
    const subject = 'Hello from my app';
    const body = 'This is the email body text';

    const url = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.openURL(url);
    setShowForgetPass(false);
  };


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <ImageBackground
              source={require("../assets/images/loginBanner.jpg")}
              style={styles.bannerImg}
            >
              <View style={styles.headerOverlay} />
              <Image
                source={require("../assets/images/Logo.png")}
                style={styles.logoStyle}
              />
            </ImageBackground>

            <View style={styles.headingContainer}>
              <Text style={styles.headingStyle}>{Strings.LOGIN}</Text>
            </View>

            <View style={styles.contentContainer}>
              <TextInputComponent
                label="Enter Mobile number"
                value={email}
                keyboardType="phone-pad"
                maxLength={10}
                onChangeText={(text) => {
                  // Allow only numbers
                  if (!/^\d*$/.test(text)) {
                    showError({
                      title: "Invalid Input",
                      message: "Only numbers are allowed in Mobile Number.",
                    });
                    return;
                  }
                  setEmail(text);
                  setError(""); // clear while typing
                }}
                onBlur={() => {
                  // ✅ Validate only when user leaves input
                  if (email.length > 0 && email.length < 10) {
                    setError("Please Enter 10 digit Mobile Number");
                  }
                }}
                error={error}
              />



              <TextInputComponent
                label="Enter Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
              <TouchableOpacity onPress={() => setShowForgetPass(true)} style={styles.forgetPassBtn}>
                <Text style={styles.forgetPass}>Forgot Password?</Text>
              </TouchableOpacity>

              <View style={styles.btnContainer}>
                <PrimaryButton
                  title="Continue"
                  onPress={validate}
                  // ✅ disable during login
                  disabled={!email || !password || isLoading || navigating}
                />
              </View>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* ✅ FINAL Loader Logic */}
      {(isLoading || navigating) && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator
            size="large"
            color={appTheme.COLORS.color000000}
          />
        </View>
      )}

      <ForgetPasswordBottomSheet
        visible={showForgetPass}
        onCancel={() => setShowForgetPass(false)}
        onDone={openEmail}
      />
    </SafeAreaView>
  );
};

export default LoginScreen;


/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },

  bannerImg: {
    width: "100%",
    height: deviceHeight * 0.47,
    borderBottomLeftRadius: moderateScale(24),
    borderBottomRightRadius: moderateScale(24),
    overflow: "hidden",
    alignSelf: "center",
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)", borderBottomLeftRadius: 16, borderBottomRightRadius: 16
  },
  headingContainer: {
    paddingHorizontal: scale(20),
    marginTop: moderateScale(20),
  },

  headingStyle: {
    fontWeight: "700",
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontSize: 22,
    lineHeight: 33,
    color: appTheme.COLORS.color000000,
  },

  contentContainer: {
    padding: scale(30),
  },

  logoStyle: {
    width: scale(142),
    height: verticalScale(46),
    resizeMode: 'contain',
    alignSelf: "center",
    marginTop: deviceHeight * 0.37,
  },
  forgetPassBtn: { alignSelf: 'flex-start' },
  forgetPass: {
    fontWeight: "400",
    fontFamily: "Archivo-VariableFont_wdth-wght",
    fontSize: 12,
    color: appTheme.COLORS.color1E1E1E,
    textDecorationLine: 'underline',
    textDecorationStyle: 'solid',
  },

  btnContainer: {
    marginTop: moderateScale(50),
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
});
