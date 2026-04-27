import { Stack } from "expo-router";
import { useState } from "react";

export default function AdminLayout() {
  const [token, setToken] = useState<string | null | undefined>(undefined);

  // useEffect(() => {
  //   getToken().then(setToken);
  // }, []);

  // if (token === undefined) return null;

  // if (!token) {
  //   return <Redirect href="/login" />;
  // }

  return <Stack screenOptions={{ headerShown: false }} />;
}