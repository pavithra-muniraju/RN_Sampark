import { Strings } from "@/constants/Constant";
import appTheme from "@/constants/theme";
import { notifyCustomersChanged } from "@/db/cartEvents";
import { getCustomerByCode, updateCustomerNoteHistory } from "@/db/customersRepo";
import { getPdseCodeSync } from "@/services/authStorage";
import { useAddNoteMutation } from "@/services/notes.api";
import { deviceHeight } from "@/utilities/dimensions";
import { showError, showSuccess } from "@/utils/toast";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MAX_LENGTH = 200;

const AddNoteScreen = () => {
  const { customerId } = useLocalSearchParams<{ customerId: string }>();

  const [note, setNote] = useState<string>("");
  const [limitReached, setLimitReached] = useState<boolean>(false);

  const [addNote, { isLoading }] = useAddNoteMutation();

  /* -------------------------------------------------------------------------- */
  /*                        REAL-TIME CHARACTER VALIDATION                      */
  /* -------------------------------------------------------------------------- */

  const handleNoteChange = (text: string) => {
    if (text.length <= MAX_LENGTH) {
      setNote(text);
      setLimitReached(false);
    } else if (!limitReached) {
      showError({
        title: "Limit Exceeded",
        message: "You cannot enter more than 200 characters.",
        position: "top",
      });
      setLimitReached(true);
    }
  };

  /* -------------------------------------------------------------------------- */
  /*                               ADD NOTE API                                 */
  /* -------------------------------------------------------------------------- */

  const addANote = async () => {
    Keyboard.dismiss();
    if (!customerId || !note.trim()) {
      showError({
        title: "Invalid Input",
        message: "Customer ID or note content is missing",
        position: "top",
      });
      return;
    }

    const pdseCode = getPdseCodeSync();
    if (pdseCode == null) {
      showError({
        title: "Authentication Error",
        message: "PDSE code not found. Please login again.",
        position: "top",
      });
      return;
    }

    try {
      const payload = {
        customerCode: customerId,
        pdseCode: pdseCode,
        noteDetail: note.trim(),
      };

      const res = await addNote(payload).unwrap();

      if (res?.success) {
        await handleSuccess(res);
      } else {
        showError({
          title: "Failed to Add Note",
          message: res?.message || "Server responded with failure",
          position: "top",
        });
      }
    } catch (error: any) {
      const errorMessage =
        error?.data?.message ||
        error?.message ||
        "Failed to add note. Please try again.";

      showError({
        title: "Error",
        message: errorMessage,
        position: "top",
      });
    }
  };

  const handleSuccess = async (res: any) => {
    showSuccess({
      message: res?.note || "Note added successfully",
      position: "top",
    });

    const currentCustomer = getCustomerByCode(customerId);
    if (currentCustomer) {
      let existingNotes: any[] = [];

      if (currentCustomer.noteHistory) {
        try {
          const parsed = JSON.parse(currentCustomer.noteHistory);
          existingNotes = Array.isArray(parsed) ? parsed : [];
        } catch {
          existingNotes = [];
        }
      }

      const newNoteEntry = {
        noteCreatedDate: new Date().toISOString().split("T")[0],
        noteCreatedAt: new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }),
        noteDetail: note.trim(),
      };

      existingNotes.push(newNoteEntry);
      updateCustomerNoteHistory(customerId, existingNotes);
      notifyCustomersChanged(customerId);
    }

    router.back();
  }

  /* -------------------------------------------------------------------------- */
  /*                                   UI                                       */
  /* -------------------------------------------------------------------------- */

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => router.back()}>
            {/* <Image
              source={require("../../assets/images/back-arrow.png")}
              style={styles.backIcon}
            /> */}
            <Ionicons name="arrow-back" size={20} color={appTheme.COLORS.color1E1E1E} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{Strings.ADD_ANOTE}</Text>
        </View>

        <TouchableOpacity style={styles.headerRight} onPress={addANote}>
          <Ionicons name="checkmark-sharp" size={18} color={appTheme.COLORS.color1E1E1E} />
          <Text style={styles.saveText}>{Strings.SAVE}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 150 }} showsVerticalScrollIndicator={false}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <TextInput
            value={note}
            onChangeText={handleNoteChange}
            placeholder="Start typing here..."
            placeholderTextColor={appTheme.COLORS.color8C8C8C}
            multiline
            style={styles.textInput}
          />

          {/* Character Counter */}
          <Text style={styles.counterText}>
            {note.length}/{MAX_LENGTH}
          </Text>
        </KeyboardAvoidingView>

        {isLoading && (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="large" color="#000" />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default AddNoteScreen;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 50,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  backIcon: {
    width: 20,
    height: 20,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    marginLeft: 10,
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },

  saveIcon: {
    width: 14,
    height: 14,
  },

  saveText: {
    fontSize: 16,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "500",
    marginLeft: 5,
  },

  textInput: {
    padding: 16,
    fontSize: 16,
    color: appTheme.COLORS.color1E1E1E,
    textAlignVertical: "top",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    marginHorizontal: 20,
    borderRadius: 12,
    marginTop: 20,
    height: deviceHeight * 0.75,
  },

  counterText: {
    alignSelf: "flex-end",
    marginRight: 25,
    marginTop: 8,
    fontSize: 14,
    color: "#888",
  },

  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
});