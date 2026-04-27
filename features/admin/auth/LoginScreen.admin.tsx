import InputForWeb from "@/components/admin/InputForWeb";
import appTheme from "@/constants/theme";
import { setAuth } from "@/redux/slices/authSlice";
import { useLoginMutation } from "@/services/auth.api";
import {
  saveHgpdCode,
  saveMobileNumber,
  saveName,
  savePdseCode,
  saveRole,
  saveUserAttendance,
  saveUsername
} from "@/services/authStorage";
import { saveAccessToken, saveToken, saveUserCode } from "@/services/authStorage.web";
import { showError, showSuccess } from "@/utils/toast";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useDispatch } from "react-redux";
import LockIconReset from "../../../assets/images/svg/lockIconReset.svg";

const LoginAdmin = () => {
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [viewState, setViewState] = useState<"login" | "reset" | "success">(
    "login",
  );
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<{
    emailError: string;
    passwordError: string;
  }>({ emailError: "", passwordError: "" });

  const [login, { isLoading }] = useLoginMutation();
  const [navigating, setNavigating] = useState(false);

  const supportEmail = "parts.l1@heromotocorp.com";

  const openEmailClient = async () => {
    setIsSending(true);

    const subject = encodeURIComponent("Password Reset Request");
    const body = encodeURIComponent(
      `Dear Support,\n\nPlease reset my password.\nUser ID / Mobile: ${email || "[my ID]"}\n\nThanks.`,
    );

    const mailtoUrl = `mailto:${supportEmail}?subject=${subject}&body=${body}`;

    try {
      if (Platform.OS === "web") {
        window.location.href = mailtoUrl;
      } else {
        await Linking.openURL(mailtoUrl);
      }

      setViewState("success");
    } catch (err) {
      console.error("Email client error:", err);

      showError({
        title: "Error",
        message: `Unable to open email client. Please email manually to ${supportEmail}`,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      if (!email && !password) {
        setError({
          emailError: "User ID/Mobile number is required",
          passwordError: "Password is required", // NOSONAR - This is a validation message, not a hardcoded password
        });
        return;
      }
      if (!email) {
        setError({ ...error, emailError: "User ID/Mobile number is required" });
      }
      if (!password) {
        setError({ ...error, passwordError: "Password is required" }); // NOSONAR - This is a validation message, not a hardcoded password
      }
      return;
    }
    if (!email || !password) {
      showError({
        title: "Missing Fields",
        message: "Please enter User ID and Password",
      });
      return;
    }

    try {
      const res = await login({
        name: "",
        phone: email,
        password,
      }).unwrap();

      if (res?.success) {
        setNavigating(true);

        await Promise.all([
          saveToken(JSON.stringify(res.token)),
          saveAccessToken(JSON.stringify(res.accessToken)),
          saveName(res?.name),
          saveRole(res?.role),
          saveUsername(res?.username || ""),
          savePdseCode(res?.pdse_code || ""),
          saveMobileNumber(JSON.stringify(res.mobile_number || email)),
          saveUserAttendance(JSON.stringify(res.attendanceFlag)),
          saveUserCode(
            typeof res?.user_code === "string"
              ? res.user_code
              : JSON.stringify(res?.user_code),
          ),
          res.hgpd_code
            ? saveHgpdCode(JSON.stringify(res.hgpd_code))
            : Promise.resolve(),
        ]);

        dispatch(setAuth(res));

        showSuccess({
          title: "Login Successful",
          message: "Welcome back 👋",
        });

        router.replace("/workzones/beat-plan");
      }
    } catch (error: any) {
      showError({
        title: "Login Failed",
        message: error?.data?.message || "Something went wrong",
      });
    } finally {
      setNavigating(false);
    }
  };

  const resetToLogin = () => setViewState("login");

  return (
    <View style={styles.container}>
      {/* LEFT SIDE - unchanged */}
      <View style={styles.left}>
        <Image
          source={require("../../../assets/images/Logo.png")}
          style={styles.logo}
        />
      </View>

      {/* RIGHT SIDE */}
      <View style={styles.right}>
        <View style={styles.card}>
          {viewState === "login" && (
            <>
              <Text style={styles.heading}>Login</Text>

              {/* <FloatingLabelInput
                label="Enter User ID/Mobile number"
                value={email}
                onChangeText={setEmail}
                maxLength={10}
                keyboardType="phone-pad"
                textColor={appTheme.COLORS.color1E1E1E}
                labelColor={appTheme.COLORS.color545454}
                customStyles={{
                  fontFamily: appTheme.FONT_FAMILY.archivoRegular,
                }}
                required
                error={!!error.emailError}
                errorMessage={error.emailError}
              />

              <FloatingLabelInput
                label="Enter Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                showPasswordToggle={true} // 👉 ADD THIS ONE LINE
                error={!!error.passwordError}
                errorMessage={error.passwordError}
                textColor={appTheme.COLORS.color1E1E1E}
                labelColor={appTheme.COLORS.color545454}
                customStyles={{
                  marginTop: 32,
                  fontFamily: appTheme.FONT_FAMILY.archivoRegular,
                }}
                required
              /> */}
              <InputForWeb label="Enter User ID/Mobile number"
                value={email}
                onChangeText={setEmail}
                required
                maxLength={10}
                labelColor={appTheme.COLORS.color545454}
                error={!!error.emailError}
                errorMessage={error.emailError} />

              <InputForWeb label="Password"
                value={password}
                labelColor={appTheme.COLORS.color545454}
                onChangeText={setPassword}
                showPasswordToggle={true}
                secureTextEntry
                required
                error={!!error.passwordError}
                errorMessage={error.passwordError} />
              <Pressable onPress={() => setViewState("reset")}>
                <Text style={styles.forgot}>Forgot Password?</Text>
              </Pressable>

              <Pressable
                style={styles.button}
                onPress={handleLogin}
                disabled={isLoading || navigating}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Continue</Text>
                )}
              </Pressable>
            </>
          )}

          {viewState === "reset" && (
            <>
              <View style={{ gap: 24, marginBottom: 24 }}>
                <View style={styles.iconContainer}>
                  {/* Replace with real lock icon image if available */}
                  {/* <MaterialIcons name="lock-outline" size={32} color={appTheme.COLORS.color1E1E1E} /> */}
                  <LockIconReset width={32} height={32} />
                </View>

                <Text style={[styles.heading, styles.resetHeading]}>
                  Reset Password
                </Text>

                <Text style={styles.resetText}>
                  To change your password, raise a ticket{"\n"}to{" "}
                  <Text style={styles.emailLink}>{supportEmail}</Text>.
                </Text>
              </View>

              <View
                style={{
                  height: 1,
                  backgroundColor: appTheme.COLORS.colorEEEEEE,
                }}
              />

              <View style={styles.buttonContainer}>
                <Pressable
                  style={styles.raiseButton}
                  onPress={openEmailClient}
                  disabled={isSending}
                >
                  {isSending ? (
                    <ActivityIndicator color={appTheme.COLORS.colorFFFFFF} />
                  ) : (
                    <Text style={styles.raiseButtonText}>Raise Ticket</Text>
                  )}
                </Pressable>

                <Pressable style={styles.cancelButton} onPress={resetToLogin}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
              </View>
            </>
          )}

          {viewState === "success" && (
            <>
              <View style={{ gap: 24, marginBottom: 24 }}>
                <View
                  style={{
                    height: 56,
                    width: 56,
                    borderRadius: 10,
                    backgroundColor: appTheme.COLORS.colorE7FFEE,
                    justifyContent: "center",
                    alignItems: "center",
                    alignSelf: "center",
                  }}
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={32}
                    color={appTheme.COLORS.color09AE35}
                    style={{ alignSelf: "center" }}
                  />
                </View>
                <Text style={[styles.heading, styles.resetHeading]}>
                  Ticket Raised
                </Text>

                <Text style={styles.resetText}>
                  Your request has been sent. You will receive an updated
                  password on your registered email ID/phone no.
                </Text>

                <Text style={styles.noteText}>
                  *Please note this request can take up to 24 hours to be
                  resolved.
                </Text>
              </View>

              <View
                style={{
                  height: 1,
                  backgroundColor: appTheme.COLORS.colorEEEEEE,
                }}
              />

              <Pressable
                style={[styles.raiseButton, { marginTop: 20 }]}
                onPress={resetToLogin}
              >
                <Text style={styles.gotItText}>Got It</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </View>
  );
};

export default LoginAdmin;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#f2f2f2",
  },

  left: {
    flex: 1,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
  },

  logo: {
    width: 200,
    height: 60,
    resizeMode: "contain",
  },

  right: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    // width: 420,
    width: "60%",
    paddingHorizontal: 80,
    // alignItems: "center",
    justifyContent: "center",
    // minHeight: 480,           // ← helps keep similar height across states
    backgroundColor: "#fff",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    paddingVertical: 40,
  },

  // ── Login view ──────────────────────────────────────
  heading: {
    fontSize: 22,
    marginBottom: 30,
    textAlign: "left",
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    color: appTheme.COLORS.color1E1E1E,
  },

  label: {
    fontSize: 14,
    marginBottom: 6,
    color: "#666",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 6,
    marginBottom: 16,
    fontSize: 16,
  },

  errorText: {
    color: "#ff0000",
    fontSize: 12,
    marginBottom: 20,
  },

  forgot: {
    fontSize: 12,
    color: appTheme.COLORS.color1E1E1E,
    textDecorationLine: "underline",
    marginBottom: 30,
    alignSelf: "flex-start",
    marginTop: 16,
    textAlign: "left",
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },

  button: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    padding: 16,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },

  buttonText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: 18,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },

  // ── Reset Password view ─────────────────────────────
  iconContainer: {
    alignItems: "center",
    height: 56,
    width: 56,
    borderRadius: 10,
    backgroundColor: appTheme.COLORS.colorEBF1F6,
    justifyContent: "center",
    alignSelf: "center",
  },

  lockEmoji: {
    height: 32,
    width: 32,
  },

  resetHeading: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 0,
  },

  resetText: {
    fontSize: 16,
    color: appTheme.COLORS.color545454,
    textAlign: "center",
    lineHeight: 22,
  },

  emailLink: {
    textDecorationLine: "underline",
  },

  buttonContainer: {
    width: "100%",
    marginTop: 20,
  },

  raiseButton: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
  },

  raiseButtonText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: 18,
    fontWeight: "700",
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: appTheme.COLORS.color1E1E1E,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },

  cancelButtonText: {
    color: appTheme.COLORS.color1E1E1E,
    fontSize: 16,
    fontWeight: "500",
  },

  // ── Success view ────────────────────────────────────
  successHeading: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 0,
  },

  successText: {
    fontSize: 16,
    color: "#444",
    textAlign: "center",
    lineHeight: 26,
    marginBottom: 28,
  },

  noteText: {
    fontSize: 14,
    color: "#50564D",
    textAlign: "center",
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    lineHeight: 20,
    backgroundColor: appTheme.COLORS.colorEBF1F6,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },

  gotItButton: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
  },

  gotItText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: 16,
    fontWeight: "600",
  },
});
