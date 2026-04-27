import React from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from "react-native-maps";

interface Props {
  latitude: any,
  longitude: any,
}
const MapViewComponent = ({ latitude, longitude }: Props) => {

  return (
    <View style={styles.mapContainer}>
      <MapView
        //  provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: latitude,
          longitude: longitude,
          latitudeDelta: 0.12,
          longitudeDelta: 0.12,
        }}
      >
        <Marker coordinate={{ latitude: latitude, longitude: longitude }} />
      </MapView>
    </View>
  )
}

export default MapViewComponent;

const styles = StyleSheet.create({
  mapContainer: {
    flex: 1,
  },

  map: {
    flex: 1,
  },
})