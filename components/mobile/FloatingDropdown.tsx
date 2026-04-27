import appTheme from "@/constants/theme";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { TextInput, useTheme } from "react-native-paper";

interface Option {
  label: string;
  value: string;
}

interface FloatingDropdownProps {
  label: string;
  value: string;
  options: Option[];
  onSelect: (value: string) => void;
  required?: boolean;
  error?: boolean;
  errorText?: string;
  disabled?: boolean;
  searchable?: boolean;
}

const Separator = () => <View style={styles.separator} />;

const EmptyResults = () => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyText}>No results found</Text>
  </View>
);

const FloatingDropdown = ({
  label,
  value,
  options,
  onSelect,
  required = false,
  error = false,
  errorText,
  disabled = false,
  searchable = false,
}: FloatingDropdownProps) => {

  const theme = useTheme();

  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const selectedLabel =
    options?.find((o) => o.value === value)?.label ?? "";

  const hasValue = selectedLabel !== "";
  const isActive = focused || hasValue;

  const filteredOptions = React.useMemo(() => {
    if (!searchable || !searchQuery) return options;
    return options.filter((option) =>
      option.label.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [options, searchQuery, searchable]);

  const openDropdown = () => {
    if (disabled || options?.length === 0) return;
    setFocused(true);
    setVisible(true);
  };

  const closeDropdown = () => {
    setFocused(false);
    setVisible(false);
    setSearchQuery(""); // Reset search on close
  };

  return (
    <>
      <TouchableOpacity activeOpacity={0.8} onPress={openDropdown}>
        <View pointerEvents="none">
          <TextInput
            label={
              <Text style={{ fontFamily: appTheme.FONT_FAMILY.archivoFont }}>
                {label}
                {required && <Text style={{ color: theme.colors.error }}> *</Text>}
              </Text>
            }
            value={selectedLabel}
            mode="outlined"
            editable={false}
            right={<TextInput.Icon icon="chevron-down" />}
            style={styles.input}

            outlineColor={appTheme.COLORS.colorEEEEEE}

            activeOutlineColor={
              isActive
                ? appTheme.COLORS.color1E1E1E
                : appTheme.COLORS.colorEEEEEE
            }

            textColor={appTheme.COLORS.color1E1E1E}
            error={error}

            theme={{
              colors: {
                primary: appTheme.COLORS.color1E1E1E,
                outline: appTheme.COLORS.colorEEEEEE,
                onSurfaceVariant: isActive
                  ? appTheme.COLORS.color1E1E1E
                  : "#757575",
              },
            }}
          />
        </View>
      </TouchableOpacity>

      {/* DROPDOWN */}
      <Modal visible={visible} transparent animationType="fade">

        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={closeDropdown}
        >

          <View style={styles.dropdown}>
            {/* Search Bar */}
            {searchable && (
              <View style={styles.searchContainer}>
                <TextInput
                  placeholder={`Search ${label}...`}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  mode="flat"
                  dense
                  autoFocus
                  style={styles.searchInput}
                  left={<TextInput.Icon icon="magnify" />}
                  placeholderTextColor="#999"
                  theme={{
                    colors: {
                      primary: appTheme.COLORS.color1E1E1E70,
                    },
                  }}
                />
              </View>
            )}

            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => item.value}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              ItemSeparatorComponent={Separator}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.item}
                  onPress={() => {
                    onSelect(item.value);
                    closeDropdown();
                  }}
                >
                  <Text style={styles.itemText}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={EmptyResults}
            />

          </View>

        </TouchableOpacity>

      </Modal>

      {error && errorText && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {errorText}
        </Text>
      )}
    </>
  );
};

export default FloatingDropdown;

const styles = StyleSheet.create({

  input: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.1)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  dropdown: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    maxHeight: 400, // Increased height for search
    marginTop: 20,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },

  searchContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#F1F1F1",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  searchInput: {
    backgroundColor: "transparent",
    fontSize: 14,
  },

  item: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },

  itemText: {
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
  },

  separator: {
    height: 1,
    backgroundColor: "#F1F1F1",
  },

  errorText: {
    marginTop: 4,
    marginLeft: 14,
    fontSize: 12,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },

  emptyContainer: {
    padding: 20,
    alignItems: "center",
  },

  emptyText: {
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
    color: "#999",
  },

});
