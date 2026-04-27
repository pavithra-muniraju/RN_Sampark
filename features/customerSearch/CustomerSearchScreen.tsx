import { Strings } from "@/constants/Constant";
import appTheme from "@/constants/theme";
import { getAllCustomers } from "@/db/customersRepo";
import { deviceHeight } from "@/utilities/dimensions";
import * as Location from "expo-location";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DisplayCustomer } from "../../app/GlobalTypes";
import CustomerCard from "../../components/mobile/CustomerCard";
import SearchHeader from "../../components/mobile/SearchHeader";


/* -------------------------------------------------------------------------- */

type Customer = {
  id: string;
  name: string;
  category: string;
  image: any;
  distance: string;
  visitType: string;
};

/* -------------------------------------------------------------------------- */

const CustomerSearchScreen = () => {
    const [currentLocation, setCurrentLocation] = useState<{
      lat: number;
      lng: number;
    } | null>(null);
  const [query, setQuery] = useState<string>("");
 const [customers, setCustomers] = useState<DisplayCustomer[]>([]);

   const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): string => {
    if (!currentLocation) return "";
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance.toFixed(1) + " km";
  };

  // Location permission & current position
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Location permission denied");
        return;
      }

      try {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setCurrentLocation({
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        });
      } catch (error) {
        console.error("Error getting location:", error);
      }
    })();
  }, []);

  // Load all customers from local DB on mount
  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const dbCustomers = getAllCustomers(); // your repo function
        const enriched = dbCustomers.map((c) => {
          return {
            id: c.customerCode,
            name: c.name || "Unknown",
            customerCode: c.customerCode,
            pdseCode: c.pdseCode ?? undefined,
            category: c.subType ?? "Unknown",
            distance: currentLocation && c.latitude && c.longitude
              ? calculateDistance(
                currentLocation.lat,
                currentLocation.lng,
                c.latitude,
                c.longitude
              )
              : "",
            lastVisited: c.lastVisit ?? "-",
            pendingActivity: "-",
            orderStatus: "-",
            image: require("../../assets/images/retailer.jpg"),
            address: {
              addressLine1: c.addressLine1,
              addressLine2: c.addressLine2,
              city: c.city,
              state: c.state,
              pincode: c.pincode,
            },
            contact: c.contact,
            latitude: c.latitude,
            longitude: c.longitude,
            visitType: "NOT_VISITED",
            actualVisit: 0,
            plannedVisit: null,
          }
        });

        setCustomers(enriched);
      } catch (err) {
        console.error("Failed to load customers from DB:", err);
      }
    };

    loadCustomers();
  }, [currentLocation]);
  

  /* ---------------- Parse Customers ---------------- */

  // const parsedCustomers: Customer[] = useMemo(() => {
  //   if (!customers) return [];

  //   try {
  //     return JSON.parse(customers as string);
  //   } catch (error) {
  //     console.log("Parsing error:", error);
  //     return [];
  //   }
  // }, [customers]);

  /* ---------------- Recent Searches Based on Name ---------------- */

  const recentSearches = useMemo(() => {
    if (!customers.length) return [];

    const uniqueNames = Array.from(
      new Set(
        customers
          .map((item) => item.name)
          .filter((name) => name && name !== "Unknown")
      )
    );

    return uniqueNames.slice(0, 7);
  }, [customers]);

  /* ---------------- Filter Based On Name and Customer Code ---------------- */

  const filteredCustomers = useMemo(() => {
  if (!query) return customers;

  const lower = query.toLowerCase().trim();

  return customers.filter((item) => {
    const name = item.name?.toLowerCase() || "";
    const code = item.customerCode?.toLowerCase() || "";
    const id = item.id?.toLowerCase() || "";

    return (
      name.includes(lower) ||
      code.includes(lower) ||
      id.includes(lower)
    );
  });
}, [query, customers]);

  /* ---------------- Render Card ---------------- */

  const renderCustomerCard = ({ item }: { item: Customer }) => (
   
    
    <CustomerCard
      data={item}
      onCardPress={() =>
        router.push({
          pathname: "/pdse/(stack)/customer-profile/customer-profile-screen",
          params: {
            customer: JSON.stringify(item),
            customerCode: item.id
          },
        })
      }
    />
  );

  /* -------------------------------------------------------------------------- */

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />

      <View style={{ marginTop: 20 }}>
        <SearchHeader
          value={query}
          onChangeText={setQuery}
          onClear={() => setQuery("")}
          onBack={() => router.back()}
        />
      </View>

      <View
        style={{
          backgroundColor: appTheme.COLORS.colorF4F8FC,
          height: deviceHeight * 0.87,
        }}
      >
        {query.length === 0 ? (
          <>
            {/* Recent Searches */}
            <View style={styles.recentHeader}>
              <Text style={styles.recentTitle}>
                {Strings.RECENT_SEARCHES}
              </Text>
            </View>

            <View style={styles.chipsContainer}>
              {recentSearches.map((item, index) => (
                <TouchableOpacity
                  key={index+1}
                  style={styles.chip}
                  onPress={() => setQuery(item)}
                >
                  <Image
                    source={require("../../assets/images/search-visit.png")}
                    style={styles.chipIcon}
                  />
                  <Text style={styles.chipText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : (
          <FlatList
            data={filteredCustomers}
            keyExtractor={(item) => item.id}
            renderItem={renderCustomerCard}
            contentContainerStyle={{ paddingTop: 10 }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default CustomerSearchScreen;

/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  recentHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
  },

  recentTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E6EAF0",
  },

  chipIcon: {
    width: 14,
    height: 14,
    tintColor: "#6B7280",
    marginRight: 6,
  },

  chipText: {
    fontSize: 14,
    color: "#1E1E1E",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
});
