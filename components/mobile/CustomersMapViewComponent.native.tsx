import MapView, { Marker } from "react-native-maps";

const CustomersMapViewComponent = ({ customers, currentLocation }: any) => {

  // 🟢 Support BOTH location formats
  const latitude =
    currentLocation?.latitude ?? currentLocation?.lat;

  const longitude =
    currentLocation?.longitude ?? currentLocation?.lng;

  // ❌ If location still missing → don't render map
  if (!latitude || !longitude) return null;

  const initialLatitude = Number(latitude);
  const initialLongitude = Number(longitude);

  const customersWithLocation = Array.isArray(customers)
    ? customers.filter(
        (c: any) =>
          c?.latitude !== null &&
          c?.latitude !== undefined &&
          c?.longitude !== null &&
          c?.longitude !== undefined
      )
    : [];

  const showOnlyCurrentLocation = customersWithLocation.length === 0;

  return (
    <MapView
      style={{ flex: 1 }}
      showsUserLocation
      showsMyLocationButton
      initialRegion={{
        latitude: initialLatitude,
        longitude: initialLongitude,
        latitudeDelta: 0.3,
        longitudeDelta: 0.3,
      }}
    >
      {!showOnlyCurrentLocation &&
        customersWithLocation.map((c: any) => {
          const lat = Number(c.latitude);
          const lng = Number(c.longitude);

          if (isNaN(lat) || isNaN(lng)) return null;

          return (
            <Marker
              key={c.customerCode}
              coordinate={{
                latitude: lat,
                longitude: lng,
              }}
              title={c.name}
            />
          );
        })}
    </MapView>
  );
};

export default CustomersMapViewComponent;