import { Stack } from "expo-router";

export default function StackNavigatorLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
