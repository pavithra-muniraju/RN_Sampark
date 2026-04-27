import EyeSlashIcon from "@/assets/images/svg/eye-slash.svg";
import EyeIcon from "@/assets/images/svg/eye.svg";
import appTheme from '@/constants/theme';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface InputForWeb {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  required?: boolean;
  maxLength?: number;
  error?: boolean;
  secureTextEntry?: boolean;
  labelColor?: string;
  errorMessage?: string;
  showPasswordToggle?: boolean;
}

const InputForWeb = ({value, onChangeText, label,secureTextEntry,showPasswordToggle,
  required,labelColor,maxLength,error,errorMessage }:InputForWeb) => {
  const [isPasswordHidden, setIsPasswordHidden] = useState(secureTextEntry);
  return (
    <View style={[styles.container]}>
      <Text style={styles.textStyle}>
        { required ?
          <Text style={labelColor ? { color: labelColor } : {}}>
            {label}
            <Text style={{ color: 'red' }}> *</Text>
          </Text> : label
        }
        </Text>
      <View>
        
      <TextInput
      autoComplete="off" 
      value={value}
      onChangeText={onChangeText}
      style={[styles.newInput]}
      maxLength={maxLength ?? undefined}
        secureTextEntry={showPasswordToggle ? isPasswordHidden : false}
        placeholder={label}
        placeholderTextColor='gray'
      />
{showPasswordToggle && (
        <TouchableOpacity
          style={styles.iconWrapper}
          onPress={() => setIsPasswordHidden(!isPasswordHidden)}
          activeOpacity={0.7}
        >
          {isPasswordHidden ? (
            <EyeIcon width={24} height={24} color={appTheme.COLORS.color1E1E1E} />
          ) : (
            <EyeSlashIcon width={24} height={24} color={appTheme.COLORS.color1E1E1E} />
          )}
        </TouchableOpacity>
      )}
      </View>
       {/* Unchanged original error UI */}
    {error && errorMessage ? (
      <Text style={{ color: appTheme.COLORS.colorAC2929, marginTop: 4, fontSize: 12 }}>
        {errorMessage}
      </Text>
    ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 25,
    marginTop: 20
  },
  asterisk: {
    fontSize: 16,
    color: 'red',
    marginStart: 20
  },
  newInput:{
    borderWidth:1,
    padding: 14,
    borderRadius: 8,
    borderColor: appTheme.COLORS.colorEEEEEE,
    color: appTheme.COLORS.color1E1E1E,
  fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },
  textStyle:{
    position: 'absolute',
    top: '-25%', 
    left: '3%',
    paddingHorizontal: '1%',
    paddingVertical: '0.5%',
    backgroundColor: 'white',
    zIndex: 10000,
    fontSize: 14,
    color: appTheme.COLORS.color545454
  },
  errorText:{
    fontSize: 10,
  },
    iconWrapper: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -12 }],
    zIndex: 2,
  },
});

export default InputForWeb;
