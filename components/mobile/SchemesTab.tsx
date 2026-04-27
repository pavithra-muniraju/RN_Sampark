import appTheme from "@/constants/theme";
import { RetailerSchemeItem, useGetRetailersSchemeMutation } from "@/services/retailerSchemeApi";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import SchemeCard from "./SchemeCard";

type SchemesTabProps = {
  customerId: any;
};

const SchemesTab = ({ customerId }: SchemesTabProps) => {
  const [getRetailersScheme, { isLoading }] = useGetRetailersSchemeMutation();

  const [allSchemes, setAlSchemes] = useState<RetailerSchemeItem[]>([]);

  const now = new Date();

  const firstDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDate = now;

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Fetching Cross Sell Api Resoonse
  const fetchSchemesData = async () => {
    try {
      const res = await getRetailersScheme({
        code: customerId,
        type: "Customer",
        startDate: formatDate(firstDate),
        endDate: formatDate(lastDate),
      });
      const apiData = res?.data?.groupedRawData;

      console.log('SCHEMES DATA---->', apiData);


      // ✅ Ensure it's an array
      if (!Array.isArray(apiData) || apiData.length === 0) {
        setAlSchemes([]);
        return;
      }
      setAlSchemes(apiData);
    } catch (error) {
      console.log("Schemes fetch error:", error);
      setAlSchemes([]);
    }
  };

  useEffect(() => {
    fetchSchemesData();
  }, [])

  const currentMonth = new Date().toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });


  return (
    <>
      <View style={styles.schemeHeader}>
        <Text style={styles.schemeMonth}>{currentMonth}</Text>

        <View style={styles.schemeAchivement}>

          {/* <View style={styles.acvimentValues}>
            <Text style={styles.achivementGet}>
              {achievedCount}
            </Text>
            <Text style={styles.achivementAll}>
              /{totalCount}
            </Text>
          </View> */}
        </View>
      </View>

      <View style={styles.schemeCards}>
        {!isLoading && allSchemes.length === 0 && (
          <Text style={styles.centerText}>
            No schemes available
          </Text>
        )}

        {!isLoading &&
          allSchemes.length > 0 &&
          (() => {
            const basketSchemes = [...allSchemes]
              .filter((s) => s.schemeType === "BASKET")
              .sort((a, b) => Number(a.schemeId) - Number(b.schemeId));

            return allSchemes.map((scheme, index) => {
              let title = scheme.basketName ?? scheme.schemeName;
              // if (scheme.schemeType === "BASKET") {
              //   const bIndex = basketSchemes.findIndex(
              //     (s) => s.schemeId === scheme.schemeId
              //   );
              //   title = `Basket ${bIndex + 1}`;
              // }
              return (
                <SchemeCard
                  key={`${scheme.schemeId}-${index}`}
                  title={title}
                  achieved={Number(Number(scheme.retailActual).toFixed(2))}
                  target={Number(Number(scheme.retailTarget).toFixed(2))}
                  incentiveAchieved={Number(Number(scheme.incentiveAchieved).toFixed(2))}
                  maxIncentive={Number(Number(scheme.maxIncentiveAchievable).toFixed(2))}
                  slabdetails={scheme.slabdetails}
                />
              );
            });
          })()}
      </View>
    </>
  );
};


export default SchemesTab;

const styles = StyleSheet.create({
  schemeHeader: {
    width: "100%",
    marginHorizontal: 20,
    marginTop: 20,
  },
  schemeMonth: {
    fontSize: 18,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "700",
    fontFamily: "Archivo-VariableFont_wdth-wght",
    marginTop: 10,
  },
  schemeAchivement: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  achivement: {
    fontSize: 14,
    lineHeight: 17,
    color: appTheme.COLORS.color545454,
    fontWeight: "100",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  acvimentValues: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.color09AE35,
    height: 23,
    width: 35,
    borderRadius: 21,
    justifyContent: "center",
    marginLeft: 5,
  },
  achivementGet: {
    fontSize: 14,
    lineHeight: 17,
    color: appTheme.COLORS.colorFFFFFF,
    fontWeight: "200",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  achivementAll: {
    fontSize: 12,
    lineHeight: 17,
    color: appTheme.COLORS.colorFFFFFF,
    fontWeight: "100",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  schemeCards: {
    marginTop: 20,
  },
  centerText: {
    textAlign: "center",
    marginTop: 30,
    fontSize: 16,
    fontWeight: '400',
    color: appTheme.COLORS.color1E1E1E,
  },
});
