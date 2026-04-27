import Toast from "react-native-toast-message";

type ToastParams = {
  title?: string;
  message: string;
  position?: "top" | "bottom";
};

export const showSuccess = ({ title = "Success", message, position = "top" }: ToastParams) => {
  Toast.show({
    type: "success",
    text1: title,
    text2: message,
    position: position,
    visibilityTime: 3000,
  });
};

export const showError = ({ title = "Error", message, position = "top" }: ToastParams) => {
  Toast.show({
    type: "error",
    text1: title,
    text2: message,
    position: position,
    visibilityTime: 4000,
  });
};

export const showInfo = ({ title = "Info", message, position = "top" }: ToastParams) => {
  Toast.show({
    type: "info",
    text1: title,
    text2: message,
    position: position,
    visibilityTime: 3000,
  });
};

export const showWarning = ({ title = "Warning", message, position = "top" }: ToastParams) => {
  Toast.show({
    type: "warning",
    text1: title,
    text2: message,
    position: position,
    visibilityTime: 3500,
  });
};
