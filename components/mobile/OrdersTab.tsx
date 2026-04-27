import appTheme from '@/constants/theme';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CustomDateBottomSheet from './BottomSheetComponent/CustomDateBottomSheet';
import DateRangeBottomSheet from './BottomSheetComponent/DateRangeBottomSheet';
import OrderStatusBottomSheet, { OrderStatus } from './BottomSheetComponent/OrderStatusBottomSheet';
import FilterChip from './FilterChip';
import OrderCard from './OrderCard';

type DateRange =
    | string
    | {
        startDate: Date;
        endDate: Date;
    }
    | null;

interface AppliedFilters {
    dateRange: DateRange;
    orderStatus: OrderStatus[];
}

interface OrdersTabProps {
    orders: any[];
    onDateRangeChange: (range: any) => void;
    onStatusChange: (status: OrderStatus[]) => void;
}

const formatDate = (dateStr: string) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
    });
};

const formatTime = (dateStr: string) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "numeric",
        hour12: true,
    });
}

const OrdersTab = ({ orders, onDateRangeChange, onStatusChange }: OrdersTabProps) => {
    const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
        dateRange: null,
        orderStatus: [],
    });
    const [showOrderStatusSheet, setShowOrderStatusSheet] = useState(false);
    // actually, I should remove orderStatus from interface first or simultaneously.
    // The user diff showed they changed `orderStatus` to `string[]`.
    // I will remove `orderStatus` from `AppliedFilters` interface and state.

    // ...
    const [showDateRangeSheet, setShowDateRangeSheet] = useState(false);
    const [showCustomDateSheet, setShowCustomDateSheet] = useState(false);

    const handleViewOrder = (order: any) => {
        router.push({
            pathname: '/pdse/(stack)/order/order-details-screen',
            params: { orderData: JSON.stringify(order), draft: 'false' }
        });
    };

    return (
        <>

            <View style={styles.orderHeader}>
                <Text style={styles.schemeMonth}>Order History</Text>

                {/* 🔹 APPLIED FILTER CHIPS (PLACE HERE) */}
                {(appliedFilters.dateRange || (appliedFilters.orderStatus.length > 0 && !appliedFilters.orderStatus.includes("All Orders"))) && (
                    <View style={styles.appliedFiltersContainer}>
                        {appliedFilters.dateRange && (
                            <FilterChip
                                label={
                                    typeof appliedFilters.dateRange === "string"
                                        ? appliedFilters.dateRange
                                        : "Custom Date"
                                }
                                onRemove={() => {
                                    setAppliedFilters((prev) => ({ ...prev, dateRange: null }));
                                    onDateRangeChange(null);
                                }}
                            />
                        )}

                        {appliedFilters.orderStatus.filter(status => status !== "All Orders").map((status) => (
                            <FilterChip
                                key={status}
                                label={status}
                                onRemove={() => {
                                    const newStatus = appliedFilters.orderStatus.filter((s) => s !== status);
                                    // If removing leads to empty, consider resetting to "All Orders" or just empty
                                    // If empty, button will show.
                                    // If we want to default to "All Orders" when empty, we can do that in setAppliedFilters or onStatusChange.
                                    // Let's just set it.
                                    const finalStatus = newStatus.length === 0 ? ["All Orders"] as OrderStatus[] : newStatus;
                                    setAppliedFilters((prev) => ({
                                        ...prev,
                                        orderStatus: finalStatus,
                                    }));
                                    onStatusChange(finalStatus);
                                }}
                            />
                        ))}
                    </View>
                )}

                {/* 🔹 FILTER BUTTONS */}

                <View style={styles.orderFiltersRow}>
                    {(!appliedFilters.dateRange) && (
                        <TouchableOpacity
                            style={styles.orderFilterButton}
                            onPress={() => setShowDateRangeSheet(true)}
                        >
                            <Text style={styles.orderFilterText}>Date Range</Text>
                            <Image
                                source={require('../../assets/images/calendar.png')}
                                style={styles.orderFilterIcon}
                            />
                        </TouchableOpacity>
                    )}

                    {(appliedFilters.orderStatus.length === 0 || appliedFilters.orderStatus.includes("All Orders")) && (
                        <TouchableOpacity
                            style={styles.orderStatusFilterButton}
                            onPress={() => setShowOrderStatusSheet(true)}
                        >
                            <Text style={styles.orderFilterText}>Order Status</Text>
                            <Image
                                source={require('../../assets/images/arrow-down2.png')}
                                style={styles.orderFilterIcon}
                            />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* <View style={styles.orderCards}>
                {orders.map((item, index) => (
                    <OrderCard
                        // key={index}
                        // orderId={item.orderId || "N/A"}
                        // amount={`₹${Number(item.orderValue || 0).toFixed(2)}`}
                        // date={formatDate(item.placedDateTime)}
                        // time={formatTime(item.placedDateTime)}
                        // orderStatus={{ label: item.orderStatus || "Unknown", type: "partial" }}
                        // onViewOrder={() => handleViewOrder(item)}
                        order={item}
                        onViewOrder={() => handleViewOrder(item)}
                    />
                ))}
                {orders.length === 0 && <Text style={{ textAlign: 'center', marginTop: 20, color: appTheme.COLORS.color545454 }}>No Orders Found</Text>}
            </View> */}

            <View style={styles.orderCards}>
                {orders.map((item) => (
                    <OrderCard
                        key={item.orderId}
                        order={item}
                        onViewOrder={() => handleViewOrder(item)}
                    />
                ))}

                {orders.length === 0 && (
                    <Text style={{ textAlign: 'center', marginTop: 20, color: appTheme.COLORS.color545454 }}>
                        No Orders Found
                    </Text>
                )}
            </View>

            {showOrderStatusSheet && (
                <OrderStatusBottomSheet
                    visible={showOrderStatusSheet}
                    onClose={() => setShowOrderStatusSheet(false)}
                    onApply={(values) => {
                        setAppliedFilters((prev) => ({
                            ...prev,
                            orderStatus: values.filter(v => v !== "All Orders"),
                        }));
                        onStatusChange(values);
                        setShowOrderStatusSheet(false);
                    }}
                    defaultSelected={appliedFilters.orderStatus.length > 0 ? appliedFilters.orderStatus : ["All Orders"] as OrderStatus[]}
                />
            )}

            {showDateRangeSheet && (
                <DateRangeBottomSheet
                    visible={showDateRangeSheet}
                    onClose={() => setShowDateRangeSheet(false)}
                    onApply={(value) => {
                        if (value === "Custom") {
                            setShowDateRangeSheet(false);
                            setShowCustomDateSheet(true);
                        } else {
                            setAppliedFilters((prev) => ({
                                ...prev,
                                dateRange: value,
                            }));
                            onDateRangeChange(value);
                            setShowDateRangeSheet(false);
                        }
                    }}

                />
            )}

            {showCustomDateSheet && (
                <CustomDateBottomSheet
                    visible={showCustomDateSheet}
                    onClose={() => setShowCustomDateSheet(false)}
                    onDone={(value) => {
                        setAppliedFilters((prev: any) => ({
                            ...prev,
                            dateRange: value,
                        }));
                        onDateRangeChange(value);
                        setShowCustomDateSheet(false);
                    }}
                />
            )}

        </>
    )
}

export default OrdersTab;

const styles = StyleSheet.create({
    orderHeader: {
        width: '100%',
        marginHorizontal: 20,
        marginTop: 20,
    },
    orderFiltersRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
    },
    orderFilterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    orderStatusFilterButton: {
        marginLeft: 10,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    orderFilterText: {
        fontSize: 14,
        color: appTheme.COLORS.color1E1E1E,
        fontWeight: '400',
        fontFamily: "Archivo-VariableFont_wdth-wght",
    },
    orderFilterIcon: {
        height: 16,
        width: 16,
        marginLeft: 7,
    },
    orderMonth: {
        fontSize: 14,
        color: appTheme.COLORS.color545454,
        fontWeight: '700',
        fontFamily: "Archivo-VariableFont_wdth-wght",
        marginTop: 15,
    },
    orderCards: {
        marginTop: 10,
    },

    appliedFiltersContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        marginTop: 10,
        marginBottom: 10,
    },
    schemeMonth: {
        fontSize: 18,
        color: appTheme.COLORS.color1E1E1E,
        fontWeight: '500',
        fontFamily: "Archivo-VariableFont_wdth-wght",
    },
})