import CommonHeader from "@/components/mobile/CommonHeader";
import CustomersMapViewComponent from "@/components/mobile/CustomersMapViewComponent";
import { useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MapViewScreen = () => {
  const params = useLocalSearchParams();

  const latitude =
    typeof params.latitude === "string"
      ? Number(params.latitude)
      : Number.NaN;

  const longitude =
    typeof params.longitude === "string"
      ? Number(params.longitude)
      : Number.NaN;


  /** 👇 Wrap SINGLE customer into array */
  const customers = useMemo(() => {
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return [];

  return [
    {
      customerCode: params.customerCode ?? "single-customer",
      name: params.name ?? "Customer",
      latitude,
      longitude,
    },
  ];
}, [latitude, longitude, params.customerCode, params.name]);

  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;

  const userLat =
    typeof params.userLat === "string"
      ? Number(params.userLat)
      : Number.NaN;

  const userLng =
    typeof params.userLng === "string"
      ? Number(params.userLng)
      : Number.NaN;
  const currentLocation =
    !Number.isNaN(userLat) && !Number.isNaN(userLng)
      ? { lat: userLat, lng: userLng }
      : null;

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader title="Map View" />

      <CustomersMapViewComponent
        customers={customers}
        currentLocation={currentLocation} // or pass user location if available
      />
    </SafeAreaView>
  );
};

export default MapViewScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});

