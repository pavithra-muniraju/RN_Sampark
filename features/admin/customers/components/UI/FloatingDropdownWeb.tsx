import appTheme from "@/constants/theme";
import { useRef, useState } from "react";
import {
  LayoutRectangle,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { Portal, TextInput, useTheme } from "react-native-paper";

interface Option {
  label: string;
  value: string;
}

interface FloatingDropdownProps {
  label: string;
  value: string | null;
  options: Option[];
  onSelect: (value: string) => void;
  required?: boolean;
  error?: boolean;
  errorText?: string;
  disabled?: boolean;
  usedForWeb?: boolean;
  loading? :boolean
  customStyles?: object;
  placeHolder?: string;
  highlightOnValue?: boolean;
}

const FloatingDropdownWeb = ({
  label,
  value = null,
  options = [],
  onSelect,
  required = false,
  error = false,
  errorText,
  customStyles,
  disabled = false,
  usedForWeb = false,
  loading = false,
  placeHolder,
  highlightOnValue = false,
}: FloatingDropdownProps) => {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inputLayout, setInputLayout] = useState<LayoutRectangle | null>(null);

  const inputRef = useRef<View>(null);

  const selectedLabel = options.find((o) => o.value === value)?.label || "";
  const hasValue = selectedLabel !== "";
  const isActive = focused || (highlightOnValue && hasValue);
  const computedLabelColor = isActive ? appTheme.COLORS.color1E1E1E : appTheme.COLORS.color545454;
  const openDropdown = () => {
    if (disabled || options.length === 0) return;
    if (inputRef.current) {
      inputRef.current.measureInWindow((x, y, width, height) => {
        setInputLayout({ x, y, width, height });
        setFocused(true);
        setVisible(true);
      });
    } else {
      setFocused(true);
      setVisible(true);
    }
  };

  const closeDropdown = () => {
    setFocused(false);
    setVisible(false);
  };

  return (
    <>
      {/* Input */}
      <TouchableOpacity activeOpacity={0.8} onPress={openDropdown}>
        <View
          ref={inputRef}
          onLayout={(e) => setInputLayout(e.nativeEvent.layout)}
          pointerEvents="none"
        >
          <TextInput
            label={
              <Text
                style={[
                  !usedForWeb ? { fontFamily: appTheme.FONT_FAMILY.archivoFont } : {},
                  computedLabelColor ? { color: computedLabelColor } : {},
                ]}
              >
                {label}
                {required && <Text style={{ color: theme.colors.error }}> *</Text>}
              </Text>
            }
            value={selectedLabel}
            mode="outlined"
            placeholder={placeHolder ? placeHolder : undefined}
            editable={false}
            right={<TextInput.Icon icon="chevron-down" />}
            style={[styles.input, customStyles]}
            outlineStyle={{ borderRadius: 8 }}
            outlineColor={
              highlightOnValue && hasValue
                ? appTheme.COLORS.color1E1E1E
                : appTheme.COLORS.colorEEEEEE
            }
            activeOutlineColor={isActive ? appTheme.COLORS.color1E1E1E : appTheme.COLORS.colorEEEEEE}
            textColor={appTheme.COLORS.color1E1E1E}
            error={error}
            theme={{
              colors: {
                primary: appTheme.COLORS.color1E1E1E,
                outline: appTheme.COLORS.colorEEEEEE,
                onSurfaceVariant: isActive ? appTheme.COLORS.color1E1E1E : "#757575",
              },
            }}
          />
        </View>
      </TouchableOpacity>

      {/* Dropdown rendered in Portal */}
      <Portal>
        {visible && inputLayout && (
          <Pressable style={styles.overlay} onPress={closeDropdown}>
            <View
              style={[
                usedForWeb ? styles.webDropdownMenu : styles.dropdownMenu,
                {
                  top: inputLayout.y + inputLayout.height, // dropdown directly below input
                  left: inputLayout.x,
                  width: inputLayout.width, // match input width
                  borderRadius: 8
                },
              ]}
            >
              {options.map((item) => (
                <Pressable
                  key={item.value}
                  style={styles.dropdownItem}
                  onPress={() => {
                    onSelect(item.value);
                    closeDropdown();
                  }}
                >
                  <Text style={styles.itemText}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
          </Pressable>
        )}
      </Portal>

      {/* Error */}
      {error && errorText && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>{errorText}</Text>
      )}
    </>
  );
};

export default FloatingDropdownWeb;

const styles = StyleSheet.create({
  input: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    // backgroundColor: "rgba(0,0,0,0.1)",
    zIndex: 9999,
  },

  dropdownMenu: {
    position: "absolute",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 8,
    paddingVertical: 6,
    shadowColor: appTheme.COLORS.color000000,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
    zIndex: 9999,
  },

  webDropdownMenu: {
    position: "absolute",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 8,
    paddingVertical: 6,
    shadowColor: appTheme.COLORS.color000000,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
    zIndex: 9999,
    overflow: "hidden"
  },

  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
  },

  itemText: {
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
    // fontSize: 14,/
    color: appTheme.COLORS.color1E1E1E,
  },

  errorText: {
    marginTop: 4,
    // marginLeft: 14,
    fontSize: 12,
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
  },
});