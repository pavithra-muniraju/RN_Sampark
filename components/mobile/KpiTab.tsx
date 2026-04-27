import appTheme from "@/constants/theme";
import { getPdseCodeSync } from "@/services/authStorage";
import { useGetKpiDetailsMutation } from "@/services/kpi.api";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import KpiCard from "./KpiCard";

interface KpiData {
    kpiName: string;
    achievement: number;
    target: number;
    overAllBgColor?: string;
    percentage?: number;
}

interface KpiTabProps {
    customerCode: string;
}

const COLORS = [
    appTheme.COLORS.colorFBDC2D,
    appTheme.COLORS.colorAC2929,
    appTheme.COLORS.color09AE35,
];

const KpiTab = ({ customerCode }: KpiTabProps) => {
    const [getKpiDetails, { isLoading }] = useGetKpiDetailsMutation();
    const [kpiData, setKpiData] = useState<KpiData[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchKpi = async () => {
            const pdseCode = getPdseCodeSync();
            if (!pdseCode || !customerCode) return;

            const payload = {
                customerCode: customerCode,//"500667-02-RC-101",
                month: new Date().toLocaleString("en-US", { month: "long" }).toLowerCase(),
                year: new Date().getFullYear().toString(),
            };
            console.log("Fetching KPI with payload:", payload);
            try {
                const res = await getKpiDetails(payload).unwrap();
                if (res?.success && Array.isArray(res?.kpiData)) {
                    setKpiData(res.kpiData);
                } else {
                    setKpiData(Array.isArray(res) ? res : (res?.kpiData || []));
                }
            } catch (err: any) {
                console.error("KPI Fetch Error:", err);
                setError("Failed to load KPI details");
            }
        };

        fetchKpi();
    }, [customerCode]);



    if (isLoading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text style={styles.errorText}>{error}</Text>
            </View>
        );
    }

    if (!kpiData || kpiData.length === 0) {
        return (
            <View style={styles.center}>
                <Text style={styles.emptyText}>No KPI details found</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.monthText}>
                    {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                </Text>
            </View>
            <View style={styles.list}>
                {kpiData.map((item, index) => (
                    <KpiCard
                        key={`${item.kpiName}-${index}`}
                        title={item.kpiName || "Unknown KPI"}
                        achieved={Number(item.achievement) || 0}
                        target={Number(item.target) || 0}
                        overAllBgColor={item.overAllBgColor ?? COLORS[index % COLORS.length]}
                        percentage={Number(item.percentage) || 0}
                    />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingBottom: 20,
    },
    center: {
        padding: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    header: {
        marginHorizontal: 20,
        marginTop: 20,
        marginBottom: 20,
    },
    monthText: {
        fontSize: 18,
        color: appTheme.COLORS.color1E1E1E,
        fontWeight: "500",
        fontFamily: "Archivo-VariableFont_wdth-wght",
    },
    list: {

    },
    errorText: {
        color: 'red',
        fontSize: 14,
        fontFamily: "Archivo-VariableFont_wdth-wght",
    },
    emptyText: {
        color: appTheme.COLORS.color545454,
        fontSize: 14,
        fontFamily: "Archivo-VariableFont_wdth-wght",
    }
});

export default React.memo(KpiTab);
