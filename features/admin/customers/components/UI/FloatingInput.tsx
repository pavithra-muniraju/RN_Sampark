import EyeSlashIcon from "@/assets/images/svg/eye-slash.svg";
import EyeIcon from "@/assets/images/svg/eye.svg";
import appTheme from "@/constants/theme";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { TextInput } from "react-native-paper";

interface FloatingLabelInputProps {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  required?: boolean;
  keyboardType?: any;
  editable?: boolean;
  maxLength?: number;
  error?: boolean;
  customStyles?: object;
  textColor?: string;
  secureTextEntry?: boolean;
  labelColor?: string;
  errorMessage?: string;
  showPasswordToggle?: boolean; // 👉 NEW PROP: Only enables the eye icon when explicitly requested
}

const FloatingLabelInput = ({
  label,
  value,
  onChangeText,
  required = false,
  keyboardType = "default",
  maxLength,
  editable = true,
  error = false,
  customStyles,
  textColor = undefined,
  secureTextEntry = false,
  labelColor = undefined,
  errorMessage = "",
  showPasswordToggle = false, // 👉 Defaults to false so other screens are unaffected
}: FloatingLabelInputProps) => {

  // Local state to handle the toggle
  const [isPasswordHidden, setIsPasswordHidden] = useState(secureTextEntry);
const [isFocused, setIsFocused] = useState(false);

const isActive = isFocused || value?.length > 0;
  return (
    <>
    <TextInput
      mode="outlined"
      label={
  <Text style={{ color: isActive ? appTheme.COLORS.color1E1E1E : labelColor }}>
    {label}{required && <Text style={{ color: 'red' }}> *</Text>}
  </Text>
}
      value={value}
      textColor={textColor}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
        outlineColor={
    error
      ? appTheme.COLORS.colorAC2929
      : isActive
        ? appTheme.COLORS.color1E1E1E   // active outline
        : appTheme.COLORS.colorEEEEEE   // default outline
  }

      editable={editable}
      // 👉 Uses local state if toggle is enabled, otherwise falls back to standard behavior
      secureTextEntry={showPasswordToggle ? isPasswordHidden : secureTextEntry}
      style={[styles.input, customStyles]}
      maxLength={maxLength ?? undefined}
        outlineStyle={{
    borderWidth: isActive ? 1.5 : 1,
    borderRadius: 8,
  }}

  theme={{
    colors: {
      primary: appTheme.COLORS.color1E1E1E, // label + cursor when active
      error: appTheme.COLORS.colorAC2929,
    },
  }}
      activeOutlineColor={appTheme.COLORS.color1E1E1E}
      error={error}
      // outlineStyle={{borderWidth: 1, borderRadius: 8}}
      // theme={{
      //   colors: {
      //     error: appTheme.COLORS.colorAC2929, 
      //   },
      // }}
      // 👉 Conditionally render the icon ONLY if the prop is passed
      right={
        showPasswordToggle ? (
          <TextInput.Icon 
            // 👉 Pass a function to render your custom SVGs!
            icon={() => isPasswordHidden ? (
              <EyeIcon width={24} height={24} color={appTheme.COLORS.color1E1E1E} />
            ) : (
              <EyeSlashIcon width={24} height={24} color={appTheme.COLORS.color1E1E1E} />
            )}
            onPress={() => setIsPasswordHidden(!isPasswordHidden)} 
            forceTextInputFocus={false} 
          />
        ) : null
      }
    />
    
    {/* Unchanged original error UI */}
    {error && errorMessage ? (
      <Text style={{ color: appTheme.COLORS.colorAC2929, marginTop: 4, fontSize: 12 }}>
        {errorMessage}
      </Text>
    ) : null}
    </>
  );
};

export default FloatingLabelInput;

const styles = StyleSheet.create({
  input: {
    backgroundColor: "#fff",
    marginTop: 12,
  },
});