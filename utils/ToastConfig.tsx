import { BaseToast, ErrorToast } from "react-native-toast-message";

 export const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: "#4CAF50" }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{
        fontSize: 16,
        fontWeight: "600",
      }}
      text2Style={{
        fontSize: 14,
        color: "#555",
      }}
      text1NumberOfLines={2}
      text2NumberOfLines={2}
    />
  ),

  error: (props: any) => (
    <ErrorToast
      {...props}
      text1Style={{
        fontSize: 16,
        fontWeight: "600",
      }}
      text2Style={{
        fontSize: 14,
      }}
      text1NumberOfLines={2}
      text2NumberOfLines={2}
    />
  ),

  info: (props: any) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: "#2196F3" }}
      text1NumberOfLines={2}
      text2NumberOfLines={2}
    />
  ),

  warning: (props: any) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: "#FF9800" }}
      text1NumberOfLines={2}
      text2NumberOfLines={2}
    />
  ),
};