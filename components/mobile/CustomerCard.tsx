import { DisplayCustomer } from "@/app/GlobalTypes";
import { dialCall, formatName } from "@/features/schedule/ScheduledVisitsScreen";
import { useAppSelector } from "@/hooks";
import { useGetPdsmTeamListQuery } from "@/services/fetchPdsmTeam";
import { navigateToGoogleMaps } from "@/utils/mapNavigation";
import { showError } from "@/utils/toast";
import { FontAwesome5 } from "@expo/vector-icons";
import { Image as ExpoImage } from "expo-image";
import { useMemo } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import appTheme from "../../constants/theme";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */
export type Coordinates = {
  latitude: number;
  longitude: number;
};

type Props = {
  data: DisplayCustomer;
  currentLocation: Coordinates | null;
  visitType: string;
  onCardPress: () => void;
  /** When true, hides the "Mapped to" strip shown for PDSM/HGPD/TPSM.
   *  Pass this when viewing a specific member's schedule — the context is already known. */
  hideMappedTo?: boolean;
};


const getStatusPillConfig = (status: string) => {
  switch (status) {
    case "VISITED":
      return {
        label: "Visited",
        bgColor: appTheme.COLORS.colorE7FFEE,
        textColor: appTheme.COLORS.color09AE35,
      };

    case "UNVERIFIED":
      return {
        label: "Unverified",
        bgColor: appTheme.COLORS.colorFFFBE0,
        textColor: appTheme.COLORS.colorB59D00,
      };

    case "NOT_VISITED":
    default:
      return {
        label: "Not Visited",
        bgColor: appTheme.COLORS.colorFFE2E2,
        textColor: appTheme.COLORS.colorF03726,
      };
  }
};

/* -------------------------------------------------------------------------- */


const CustomerCard = ({
  data,
  currentLocation,
  visitType,
  onCardPress,
  hideMappedTo = false,
}: Props) => {
  const { label, bgColor, textColor } = getStatusPillConfig(visitType);
  const user = useAppSelector(state => state.auth.user)
  const userRole = user?.role;
  const isPDSM = userRole !== 'PDSE'
  const pdsmCode = user?.user_code


  const { data: pdsmTeamData } = useGetPdsmTeamListQuery(
    {
      userCode: pdsmCode,
      role: userRole,
      fetchType: 'child'
    },
    { skip: !isPDSM || !pdsmCode }
  );

  const extractPDSE = (nodes: any[]): any[] => {
    let result: any[] = [];

    nodes.forEach(node => {
      // If current node itself is PDSE → add it
      if (node.teamRole === "PDSE") {
        result.push(node);
      }

      // If it has children → recurse
      if (node.teamUsers?.length) {
        result = result.concat(extractPDSE(node.teamUsers));
      }
    });

    return result;
  };

  const flattenTeam = (nodes: any[]): any[] => {
    let result: any[] = [];

    nodes.forEach(node => {
      result.push(node);

      if (node.teamUsers?.length) {
        result = result.concat(flattenTeam(node.teamUsers));
      }
    });

    return result;
  };

  const normalizedTeam = useMemo(() => {
    if (!pdsmTeamData?.teamUsers?.length) return [];

    return flattenTeam(pdsmTeamData.teamUsers);
  }, [pdsmTeamData]);


  const matchedUser = normalizedTeam.find(
    (member: any) =>
      member.teamCode?.toString().trim() ===
      data?.pdseCode?.toString().trim()
  );
  const mappedName =
    matchedUser?.teamName ??
    (data?.pdseCode === user?.user_code ? user?.name : null);


  const mappedRole =
    matchedUser?.teamRole ??
    (data?.pdseCode === user?.user_code ? user?.role : null);

  const onNavigateMap = async () => {
    if (!data?.latitude || !data?.longitude) {
      showError({
        title: "Location Not Available",
        message: "This customer does not have location coordinates saved.",
        position: "top",
      });
      return;
    }

    try {
      await navigateToGoogleMaps({
        destination: {
          latitude: data.latitude,
          longitude: data.longitude,
        },
        origin: currentLocation ?? undefined,
      });
    } catch (error) {
      console.log('error :>> ', error);
      showError({
        title: "Error",
        message: "Unable to open Google Maps.",
        position: "top",
      });
    }
  };

  const getCustomerImage = () => {
    if (
      data.retailerImagePath &&
      data.retailerImagePath !== "null" &&
      data.retailerImagePath.trim() !== ""
    ) {
      const isAbsolute = data.retailerImagePath.startsWith("http") || data.retailerImagePath.startsWith("file://");
      const path = data.retailerImagePath.startsWith("/")
        ? data.retailerImagePath.slice(1)
        : data.retailerImagePath;

      const uri = isAbsolute
        ? data.retailerImagePath
        : `https://uat-apim.heromotocorp.com/sampark/${path}`;

      return { uri, cache: "force-cache" };
    }

    return data.image || require("../../assets/images/retailer.jpg");
  };

  return (
    <>
      <View style={[styles.cardContainer, { marginBottom: (isPDSM && !hideMappedTo) ? 0 : 12, zIndex: isPDSM ? 6 : 0 }]}>
        <Pressable
          style={({ pressed }) => [
            styles.card,
            isPDSM && { elevation: 0, shadowOpacity: 0 },
            pressed && { opacity: 0.95 },
          ]}
          onPress={onCardPress}
        >
          {/* Status Pill */}
          {visitType ?
            <View style={[styles.statusPill, { backgroundColor: bgColor }]}>
              <Text style={[styles.statusText, { color: textColor }]}>
                {label}
              </Text>
            </View> :
            <>
              {data?.visitType.length > 0 && <View style={styles.statusPill}>
                <Text style={styles.statusText}>
                  {data?.visitType}
                </Text>
              </View>}
            </>
          }
          <View style={styles.row}>
            {/* LEFT */}
            <View style={styles.leftSection}>
              <ExpoImage
                source={getCustomerImage()}
                style={styles.image}
                contentFit="cover"
                cachePolicy="memory-disk"
              />

              <View style={styles.texts}>
                <Text
                  style={styles.title}
                  numberOfLines={1}
                >
                  {formatName(data.name)}
                </Text>
                <Text style={styles.subtitle}>
                  {data?.category?.toLowerCase() === 'prospect' ? 'Prospect' : data.customerCode}
                </Text>
              </View>
            </View>

            {/* RIGHT */}
            <View style={styles.rightSection}>
              {data?.distance ? <TouchableOpacity
                style={styles.distanceChip} onPress={() => onNavigateMap()}
              >

                {/* <TouchableOpacity> */}
                <Image
                  source={require("../../assets/images/map.png")}
                  style={styles.distanceIcon}
                />
                {/* </TouchableOpacity> */}
                <Text style={styles.distanceText}>
                  {data.distance}
                </Text>
              </TouchableOpacity> : null}

              <TouchableOpacity
                style={styles.phoneChip}
                onPress={() => dialCall(data.contact as string)}
              >
                <FontAwesome5
                  name="phone-alt"
                  size={18}
                />
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </View>
      {isPDSM && !hideMappedTo && (
        <View style={[styles.card,
        { marginHorizontal: 20, borderTopWidth: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0, backgroundColor: '#E1EBF5', marginBottom: 12, flexDirection: 'row', alignItems: 'center', marginTop: -6 },
        isPDSM && { elevation: 0, shadowOpacity: 0 }
        ]}>
          <Text>Mapped to {mappedName || data?.pdseCode}</Text>{/* pdseName */}
          {mappedRole && (
            <Text
              style={{
                padding: 4,
                paddingHorizontal: 8,
                backgroundColor: '#767BF124',
                borderRadius: 30,
                marginLeft: 10
              }}
            >
              {mappedRole}
            </Text>
          )}
        </View>
      )}
    </>
  );
};

export default CustomerCard;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  cardContainer: {
    width: "100%",
    paddingHorizontal: 20,
    marginBottom: 12,
  },

  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },

  statusPill: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: appTheme.COLORS.colorFFE2E2,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderTopRightRadius: 10,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "400",
    color: appTheme.COLORS.colorF03726,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  leftSection: {
    flexDirection: "row",
    flex: 0.65,
  },

  image: {
    width: 40,
    height: 53,
    borderRadius: 6,
  },

  texts: {
    marginLeft: 10,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Archivo-VariableFont_wdth-wght",
    color: appTheme.COLORS.color1E1E1E,
    width: 150,
  },

  subtitle: {
    fontSize: 14,
    fontWeight: "400",
    fontFamily: "Archivo-VariableFont_wdth-wght",
    marginTop: 7,
    color: appTheme.COLORS.color545454,
  },

  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 0.35,
    justifyContent: "flex-end",
    marginTop: 15,
  },

  distanceChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorF7F7F7,
    borderRadius: 30,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
  },

  distanceIcon: {
    width: 22.74,
    height: 22.74,
    marginRight: 3,
  },

  distanceText: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
    fontWeight: "400",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  phoneChip: {
    backgroundColor: appTheme.COLORS.colorF7F7F7,
    borderRadius: 18,
    padding: 6,
  },

  phoneIcon: {
    width: 24,
    height: 24,
  },
});


