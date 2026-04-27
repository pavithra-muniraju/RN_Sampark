import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  GestureResponderEvent,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import appTheme from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type SearchHeaderProps = {
  value: string;
  onChangeText: (text: string) => void;
  onBack: (event: GestureResponderEvent) => void;
  onClear: () => void;
  placeholder?: string;
};

/* -------------------------------------------------------------------------- */

const SearchHeader = ({
  value,
  onChangeText,
  onBack,
  onClear,
  placeholder = "Search by outlet name or customer ID",
}: SearchHeaderProps) => {
  return (
    <View style={styles.container}>
      {/* Back */}
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={22} color={appTheme.COLORS.color000000} />
      </TouchableOpacity>

      {/* Search Box */}
      <TouchableOpacity onPress={onClear} style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#777" style={styles.searchIcon} />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#999"
          style={styles.input}
        />

        {value.length > 0 && (
            <Image
              source={require("../../assets/images/close-search.png")}
              style={styles.clearIcon}
            />
        )}
      </TouchableOpacity>
    </View>
  );
};

export default SearchHeader;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },

  backBtn: {
    marginRight: 10,
  },

  icon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
  },

  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    paddingHorizontal: 12,
    height: 44,
    gap: 8
  },

  searchIcon: {
    width: 18,
    height: 18,
    tintColor: "#777",
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: appTheme.COLORS.color000000,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  clearIcon: {
    width: 16,
    height: 16,
  },
});
