import { useState } from "react";
import { Image, StyleSheet, Text, View, ViewStyle } from "react-native";
import { TextInput } from "react-native-paper";
import appTheme from "../../constants/theme";

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  error?: string;
  containerStyle?: ViewStyle;
  maxLength?: number;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad'; 
  onBlur?: () => void;
};

const TextInputComponent = ({
  label,
  value,
  onChangeText,
  secureTextEntry = false,
  error,
  containerStyle,
  maxLength= undefined,
  keyboardType = undefined,
  onBlur
}:Props) => {
  const [hide, setHide] = useState(secureTextEntry);

  const hasValue = value.length > 0;

  let borderColor;

  if (error) {
    borderColor = appTheme.COLORS.colorAC2929;
  } else if (hasValue) {
    borderColor = appTheme.COLORS.color1E1E1E;
  } else {
    borderColor = "#D2D2D2";
  }

  return (
    <View style={[styles.container, containerStyle]}>
      <TextInput
        mode="outlined"
        label={label}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={hide}
        error={!!error}
        keyboardType={keyboardType}
        maxLength={maxLength}
        style={styles.input}
        outlineStyle={[
          styles.outline,
          {
            borderColor: borderColor,
          },
        ]}
        theme={{
          colors: {
            primary: appTheme.COLORS.color1E1E1E, // label when focused
            error: appTheme.COLORS.colorF03726,
            background: "#fff",
          },
        }}
        right={
          secureTextEntry ? (
            <TextInput.Icon
              forceTextInputFocus={false}
              icon={() => (
                <Image
                  source={
                    hide
                      ? require("../../assets/images/eye-slash.png")
                      : require("../../assets/images/eye.png")
                  }
                  style={styles.eyeIcon}
                />
              )}
              onPress={() => setHide(!hide)}
            />
          ) : null
        }
        onBlur={onBlur}
      />

          {error && (
         <View style={styles.errorView}>
         <Image
            source={require("../../assets/images/Figr_Icon_info.png")}
             style={styles.errorIcon}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
   );
};

export default TextInputComponent;

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#fff",
    fontSize: 15,
  },
  outline: {
    borderRadius: 8,
    borderWidth: 1.2,
  },
  eyeIcon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
  },
    errorView: {
    marginTop: 5,
    flexDirection: "row",
    alignItems: "center",
  },
  errorIcon: { height: 16, width: 16 },
  errorText: {
    color: appTheme.COLORS.colorF03726,
    fontSize: 12,
    paddingLeft: 2,
  },
  errorBorder: {
    borderColor: appTheme.COLORS.colorF03726,
  },
});



