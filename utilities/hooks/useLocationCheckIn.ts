import { getMaxDistanceMeters } from "@/services/authStorage";
import * as Location from "expo-location";
import { useState } from "react";

/* ---------------------------------- TYPES --------------------------------- */

export type LocationStatus =
  | "idle"
  | "loading"
  | "success"
  | "error"
  | "out_of_range"
  | "outlet_location_missing";

export type GeoCoordinates = Location.LocationObjectCoords;

interface UseLocationCheckInReturn {
  visible: boolean;
  checkInStatus: LocationStatus;
  location: GeoCoordinates | null;
  startCheckIn: () => Promise<void>;
  cancelCheckIn: () => void;
  retry: () => void;
  forceCheckIn: () => void;
}

/* --------------------------- DISTANCE CALCULATION -------------------------- */

export const getDistanceInMeters = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371000;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

/* ------------------------------- MAIN HOOK --------------------------------- */

export default function useLocationCheckIn(
  outletLat?: number,
  outletLng?: number
): UseLocationCheckInReturn {
  const [visible, setVisible] = useState(false);
  const [checkInStatus, setCheckInStatus] =
    useState<LocationStatus>("idle");
  const [location, setLocation] =
    useState<GeoCoordinates | null>(null);

  const startCheckIn = async () => {
    try {
      setVisible(true);
      setCheckInStatus("loading");

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        setCheckInStatus("error");
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeout: 10000,
      });

      setLocation(position.coords);

      // ✅ Outlet location missing
      if (
        typeof outletLat !== "number" ||
        typeof outletLng !== "number"
      ) {
        setCheckInStatus("outlet_location_missing");
        return;
      }

      const maxDistance = await getMaxDistanceMeters();

      const distance = getDistanceInMeters(
        position.coords.latitude,
        position.coords.longitude,
        outletLat,
        outletLng
      );

      if (distance > maxDistance) {
        setCheckInStatus("out_of_range");
        return;
      }

      // ✅ Valid success
      setCheckInStatus("success");
      setVisible(false);
    } catch (error) {
      console.error("Location error:", error);
      setCheckInStatus("error");
    }
  };

  const cancelCheckIn = () => {
    setVisible(false);
    setCheckInStatus("idle");
  };

  const retry = () => {
    void startCheckIn();
  };

  const forceCheckIn = () => {
    setCheckInStatus("success");
    setVisible(false);
  };

  return {
    visible,
    checkInStatus,
    location,
    startCheckIn,
    cancelCheckIn,
    retry,
    forceCheckIn,
  };
}

