import { Stack } from "expo-router";

export default function Layout() {
    return (
        <Stack
            screenOptions={{
                contentStyle: { backgroundColor: "transparent" },
                headerShown: false
            }}
        >
            <Stack.Screen name="index" options={{ headerShown: false }} />

            <Stack.Screen
                name="change-retailer-modal"
                options={{
                    presentation: "transparentModal",
                    headerShown: false,
                    animation: "slide_from_bottom",
                }}
            />
        </Stack>
    );
}
