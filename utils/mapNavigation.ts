import { Linking } from "react-native";

export type Coordinates = {
  latitude: number;
  longitude: number;
};

type NavigateParams = {
  destination?: Coordinates | null;
  origin?: Coordinates | null;
};

export const navigateToGoogleMaps = async ({
  destination,
  origin,
}: NavigateParams) => {
  if (!destination?.latitude || !destination?.longitude) {
    throw new Error("Invalid destination coordinates");
  }

  const destinationString = `${destination.latitude},${destination.longitude}`;

  let url = "";

  if (origin?.latitude && origin?.longitude) {
    const originString = `${origin.latitude},${origin.longitude}`;

    url = `https://www.google.com/maps/dir/?api=1&origin=${originString}&destination=${destinationString}&travelmode=driving`;
  } else {
    url = `https://www.google.com/maps/dir/?api=1&destination=${destinationString}&travelmode=driving`;
  }

  await Linking.openURL(url);
};
