import { appEvents } from '@/db/cartEvents';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { useFetchOrdersMutation } from '@/services/fetchOrdersApi';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import RepeatOrderCard from './RepeatOrderCard';

export default function RepeatOrders() {
    const [orders, setOrders] = useState<any[]>([]);
    const [fetchOrders, { isLoading }] = useFetchOrdersMutation();

    const retailer = useSelector(selectCurrentRetailer);
    console.log(retailer, "retailer>>");


    const fetchRepeatedOrders = useCallback(async () => {
        if (!retailer?.customerId) return;
        try {
            const today = new Date();
            const last90Days = new Date();
            last90Days.setDate(today.getDate() - 90);

            const formatDate = (date: Date) => date.toISOString().split('T')[0];
            const pdseCode = getPdseCodeSync();

            const payload = {
                fromDate: formatDate(last90Days),
                toDate: formatDate(today),
                pdseCode: pdseCode,
                customerCode: retailer.customerId
            };

            const res = await fetchOrders(payload).unwrap();
            if (res?.success && res?.orderDetails) {
                // console.log(JSON.stringify(res.orderDetails, null, 2), "res>>");

                const mappedOrders = res.orderDetails.map((order: any) => {
                    const dateObj = new Date(order.orderDate);
                    const formattedDate = dateObj.toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                    });

                    return {
                        id: order.orderId,
                        date: formattedDate,
                        skus: order.countOfSkus || order.items?.length || order.orderItems?.length || 0,
                        lineItems: order.lineItems || order.orderItems || [],
                        remarks: order.remark || order.remarks || "",
                    };
                });
                setOrders(mappedOrders);
            }
        } catch (error) {
            console.error("Failed to fetch repeat orders:", error);
        }
    }, [retailer?.customerId, fetchOrders]);

    useFocusEffect(
        useCallback(() => {
            fetchRepeatedOrders();
        }, [fetchRepeatedOrders])
    );

    useEffect(() => {
        appEvents.on('offline-orders-synced', fetchRepeatedOrders);
        return () => appEvents.off('offline-orders-synced', fetchRepeatedOrders);
    }, [fetchRepeatedOrders]);

    if (isLoading) {
        return (
            <View style={{ marginTop: 24, height: 100, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="small" color="#000" />
            </View>
        );
    }

    if (!orders || orders.length === 0) {
        return null;
    }

    return (
        <View style={{ marginTop: 24 }}>
            <Text
                style={{
                    marginLeft: 16,
                    fontSize: 18,
                    fontWeight: '600',
                    marginBottom: 8,
                }}
            >
                Repeat Previous Orders
            </Text>

            <FlatList
                data={orders}
                horizontal
                keyExtractor={(item) => item.id}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                    <RepeatOrderCard
                        date={item.date}
                        skus={item.skus}
                        lineItems={item.lineItems}
                        customerId={retailer?.customerId || "500570-02-RC-33"}
                        customerName={retailer?.customerName || "Unknown Customer"}
                        remarks={item.remarks}
                    />
                )}
                contentContainerStyle={{ paddingRight: 16 }}
            />
        </View>
    );
}
