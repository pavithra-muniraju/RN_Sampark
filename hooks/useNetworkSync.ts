import { notifyOfflineOrdersSynced } from '@/db/cartEvents';
import { getCustomerByCode } from '@/db/customersRepo';
import { deleteOfflineOrder, getPendingOfflineOrders } from '@/db/offlineOrdersRepo';
import { deleteOptimisticOrder, insertOptimisticOrder } from '@/db/optimisticOrdersRepo';
import { usePlaceOrderMutation } from '@/services/order.api';
import NetInfo from '@react-native-community/netinfo';
import { useEffect } from 'react';
import Toast from 'react-native-toast-message';

export const useNetworkSync = () => {
    const [placeOrderMutation] = usePlaceOrderMutation();

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            if (state.isConnected) {
                syncOfflineOrders();
            }
        });

        return () => {
            unsubscribe();
        };
    }, []);

    const syncOfflineOrders = async () => {
        try {
            const pendingOrders = getPendingOfflineOrders();
            if (pendingOrders.length === 0) return;

            console.log(`Found ${pendingOrders.length} offline orders to sync.`);

            for (const order of pendingOrders) {
                if (!order.payload) continue;

                try {
                    const payloadStr = order.payload;
                    const payload = JSON.parse(payloadStr);

                    const response = await placeOrderMutation(payload).unwrap();

                    if (response?.OrderId) {
                        deleteOfflineOrder(order.id!);

                        try {
                            const siebelMessage = payload?.body?.SiebelMessage?.["ListOfHMCL Order Entry Clone LW IO For HGPM"]?.["HHML Order Entry - Orders Job Card"];
                            if (siebelMessage) {
                                const customerCode = siebelMessage["Account Number"];
                                const remark = siebelMessage["HHML Remarks"];
                                const lineItemsLevel1 = siebelMessage["ListOfOrder Entry - Line Items - Lightweight Clone"];
                                const lineItems = lineItemsLevel1 ? lineItemsLevel1["Order Entry - Line Items - Lightweight Clone"] : [];

                                const oldOrderNumber = siebelMessage["Order Number"];
                                if (oldOrderNumber) {
                                    deleteOptimisticOrder(oldOrderNumber);
                                }

                                const dbCustomer = getCustomerByCode(customerCode);
                                const customerName = dbCustomer?.name || "Unknown";

                                let totalAmount = 0;
                                let totalUnits = 0;

                                const itemsArray = Array.isArray(lineItems) ? lineItems : [lineItems];
                                const parsedItems = itemsArray.map((item: any) => {
                                    const qty = parseFloat(item["Quantity Requested"]) || 0;
                                    const price = parseFloat(item["HHML MRP"]) || 0;
                                    totalAmount += qty * price;
                                    totalUnits += qty;

                                    return {
                                        skuId: item["Part Number"],
                                        skuName: item["Part Number"], // Name not explicitly available in payload
                                        quantity: qty,
                                        pricePerUnit: price,
                                        totalValue: qty * price,
                                        uom: "Pcs"
                                    };
                                });

                                const now = new Date();
                                // Convert to IST string
                                const istString = now.toLocaleString('sv-SE', {
                                    timeZone: 'Asia/Kolkata',
                                    hour12: false
                                });
                                let formatted =
                                    istString.replace(' ', 'T') +
                                    '.' +
                                    String(now.getMilliseconds()).padStart(3, '0');
                                formatted = formatted + 'Z';
                                insertOptimisticOrder({
                                    orderId: response.OrderNumber || response.OrderId,
                                    customerCode: customerCode,
                                    customerName: customerName,
                                    placedDateTime: formatted,
                                    totalValue: totalAmount,
                                    totalUnits: totalUnits,
                                    totalSkus: parsedItems.length,
                                    remark: remark,
                                    lineItems: parsedItems,
                                    invoiceNumber: null
                                });
                            }
                        } catch (e) {
                            console.error("Error inserting optimistic order from offline sync", e);
                        }

                        notifyOfflineOrdersSynced();

                        console.log(`Successfully synced offline order ${order.id}`);
                        Toast.show({
                            type: 'success',
                            text1: 'Offline Order Synced',
                            text2: `Pending order placed successfully (ID: ${response.OrderId}).`,
                            position: 'bottom',
                            visibilityTime: 4000,
                        });
                    }
                } catch (error) {
                    console.error(`Failed to sync offline order ${order.id}:`, error);
                }
            }
        } catch (error) {
            console.error("Error in syncOfflineOrders:", error);
        }
    };
};
