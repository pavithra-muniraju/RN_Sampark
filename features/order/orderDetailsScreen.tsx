import { OrderStatusType, StatusPill } from '@/components/mobile/OrderCard';
import appTheme from '@/constants/theme';
import { addToCart, clearCartForCustomer } from '@/db/cartRepo';
import { setRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import {
    Image,
    NativeScrollEvent,
    NativeSyntheticEvent,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useDispatch } from 'react-redux';
import RetailerCard from '../cart/components/RetailerCard';
import AllSkusInOrder from './components/AllSkusInOrder';

const DetailRow = ({ label, value, bold = false, style, valueComponent }: any) => (
    <View style={[styles.detailRow, style]}>
        <Text style={styles.detailKey}>{label}</Text>
        {valueComponent ?? (
            <Text style={[styles.detailValue, bold && styles.boldValue]}>
                {value}
            </Text>
        )}
    </View>
);


const TABS = [
    { key: 'details', label: 'Order Details' },
    { key: 'shipments', label: 'Shipments' },
    { key: 'skus', label: 'SKUs' },
];

export const OrderHeader = ({ draft, order, title }: { draft?: string; order?: any, title?: string }) => {
    return (
        <View style={{ paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={20} color="#1E1E1E" />
                </TouchableOpacity>
                <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '500', fontSize: 16, color: '#1E1E1E', marginTop: 4 }}>{draft === 'true' ? 'Draft Order' : `Order #${title || order?.orderNumber || order?.orderId || order?.order_id || '-'}`}</Text>
            </View>
            {/* <Ionicons name="share-social-outline" size={20} color="#1E1E1E" style={{ marginLeft: 'auto' }} /> */}
        </View>
    )
}


const OrderDetailsScreen = () => {
    const scrollRef = useRef<ScrollView>(null);
    const sectionPositions = useRef<Record<string, number>>({});
    const [activeTab, setActiveTab] = useState('details');
    const [isDispatchedExpanded, setIsDispatchedExpanded] = useState(true);
    const isManualScrolling = useRef(true);
    const params = useLocalSearchParams<{ draft?: string; orderData?: string; isSyncItem?: any }>();
    const { draft } = params;

    let order: any = null;
    try {
        if (params.orderData) {
            order = JSON.parse(params.orderData);
        }
    } catch (e) {
        console.error("Failed to parse order data", e);
    }

    const dispatch = useDispatch();
    const visibleTabs = draft === 'true'
        ? TABS.filter(tab => tab.key !== 'shipments')
        : TABS;

    const handleRepeatOrder = () => {
        if (!order) return;
        const customerId = order.customerCode || 'Unknown';

        // 1. Update Customer/Retailer Context
        dispatch(setRetailer({
            customerId: customerId,
            customerName: customerName,
        }));

        // 2. Add items to Cart
        const pdse = getPdseCodeSync();
        if (pdse && order?.orderItems && order.orderItems.length > 0) {
            clearCartForCustomer(pdse, customerId);
            order.orderItems.forEach((item: any) => {
                const sku = item.partNumber || item.sku || item.sku_external_id || item.skuId;
                const qty = item.requestedQuantity || item.qty || item.quantity || item.dispatchedQuantity || 1;
                const price = item.mrp || item.price || item.skuPricePerUnit || item.pricePerUnit || 0;

                if (sku) {
                    addToCart(pdse, customerId, sku, qty, price);
                }
            });
        }

        // 3. Navigate to Cart
        router.push({
            pathname: "/pdse/(stack)/cart/cart-screen",
            params: { fromRepeatOrder: "true" },
        });
    };

    const onTabPress = (key: string) => {
        isManualScrolling.current = false;
        setActiveTab(key);
        scrollRef.current?.scrollTo({
            y: sectionPositions.current[key],
            animated: true,
        });

        // Re-enable scroll listener after animation
        setTimeout(() => {
            isManualScrolling.current = true;
        }, 600);
    };
    const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!isManualScrolling.current) return;

        const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
        const scrollY = contentOffset.y;
        const viewportHeight = layoutMeasurement.height;
        const maxScroll = contentSize.height - viewportHeight;

        // Force last tab only at the extreme bottom of a scrollable page
        if (maxScroll > 100 && scrollY >= maxScroll - 10) {
            const lastTabKey = visibleTabs[visibleTabs.length - 1].key;
            if (activeTab !== lastTabKey) setActiveTab(lastTabKey);
            return;
        }

        let bestKey = '';
        let bestDistance = Infinity;
        const trigger = scrollY + Math.min(120, viewportHeight * 0.4);

        visibleTabs.forEach(tab => {
            const y = sectionPositions.current[tab.key];
            if (y === undefined) return;

            const distance = Math.abs(y - trigger);
            if (distance < bestDistance) {
                bestDistance = distance;
                bestKey = tab.key;
            }
        });

        if (bestKey && bestKey !== activeTab) {
            setActiveTab(bestKey);
        }
    };

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return "—";

        const datePart = dateStr.split("T")[0]; // 2026-03-03
        if (!datePart) return "—";

        const [, month, day] = datePart.split("-");

        const monthNames = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];

        return `${day} ${monthNames[Number(month) - 1]}`;
    };

    const formatTime = (dateStr?: string) => {
        if (!dateStr) return "—";

        const timePart = dateStr.split("T")[1]; // 15:55:27.001Z
        if (!timePart) return "—";

        const cleanTime = timePart.replace("Z", "");
        const [hourStr, minuteStr] = cleanTime.split(":");

        let hour = Number.parseInt(hourStr, 10);
        const minute = minuteStr;

        const ampm = hour >= 12 ? "PM" : "AM";
        hour = hour % 12 || 12;
        return `${hour}:${minute} ${ampm}`;
    };

    // Derived Data
    const orderId = order?.orderId || 'N/A';
    const orderDate = `${formatDate(order?.placedDateTime)} ${formatTime(order?.placedDateTime)}`;
    const orderDateOnly = formatDate(order?.placedDateTime);
    const totalSkus = Number(order?.totalSkus || 0);
    const totalUnits = Number(order?.unitsPlaced || 0);
    const orderValue = Number(order?.orderValue).toFixed(2) ? `₹${Number(order?.orderValue).toFixed(2)}` : 'N/A';
    const customerName = order?.customerName || 'N/A'; // Assuming customerName is available, else fallback

    // Map Order Items to SKU format
    // Map Order Items to SKU format (works for both real API and optimistic orders)
    const skus = (order?.orderItems || []).map((item: any) => {

        // Unified field access with safe defaults
        const skuId = item.skuId || item.sku_external_id || 'N/A';
        const skuName = item.skuName || item.name || 'Unknown SKU';

        // Find the requested quantity (optimistic or API)
        const quantity = Number(item.requestedQuantity) || Number(item.qty) || Number(item.quantity) || Number(item.dispatchedQuantity) || 0;
        const dispatchedQuantity = item?.itemsDispatched?.length || 0;

        const uom = item.uom || 'Pcs';
        const pricePerUnit = Number(item.skuPricePerUnit ?? item.pricePerUnit ?? item.skuPrice ?? 0).toFixed(2);
        const totalValue = Number(item.skuTotalValue ?? item.totalValue ?? (pricePerUnit * quantity)).toFixed(2);

        return {
            title: skuName,
            sku: skuId,
            quantityText: `${quantity} ${uom}`,
            dispatchedQuantity: dispatchedQuantity,
            pricePerUnit,
            totalValue,
            unitPrice: pricePerUnit > 0 ? `₹${pricePerUnit.toLocaleString('en-IN')}` : 'N/A',
            image: require('../../assets/images/eye.png'), // keep placeholder or map real images later
            msl: item.msl,
            fsl: item.fsl,
        };
    });

    const isOptimistic =
        order.orderStatus === "Processing" ||
        order.rawStatus === "Processing" ||
        order.isOptimistic === true;

    let statusLabel = "Pending";
    let statusType: OrderStatusType = "pending";

    if (isOptimistic) {
        if (order.orderStatus === "Processing" || order.rawStatus === "Processing") {
            statusLabel = "Synced";
            statusType = "synced";
        } else if (order.orderStatus === "Offline" || order.rawStatus === "Offline") {
            statusLabel = "Not Synced";
            statusType = "Not Synced" as OrderStatusType; // This will not match any defined type, but we can handle it in the pill component
        }
    } else if (order.orderStatus) {
        const lowerStatus = order.orderStatus.toLowerCase();
        if (lowerStatus === "completed") {
            statusLabel = "Completed";
            statusType = "completed";
        } else if (lowerStatus.includes("partial") || lowerStatus === "partially completed") {
            statusLabel = "Partially Completed";
            statusType = "partial";
        } else if (lowerStatus === "open" || lowerStatus === "pending") {
            statusLabel = "Pending";
            statusType = "pending";
        } else if (lowerStatus == 'closed') {
            statusLabel = "Closed";
            statusType = 'completed'
        } else {
            statusLabel = order.orderStatus;
            statusType = "pending";
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <OrderHeader draft={draft} title={`${orderId}`} />
            {draft == 'true' && <RetailerCard retailerName={customerName} onEditPress={() => { }} />}
            {/* Tabs */}
            <View style={styles.tabsWrapper}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsRow}>
                    {visibleTabs.map(tab => (
                        <TouchableOpacity
                            key={tab.key}
                            onPress={() => onTabPress(tab.key)}
                            style={[
                                styles.tab,
                                activeTab === tab.key && styles.activeTab,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    activeTab === tab.key && styles.activeTabText,
                                ]}
                            >
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Scroll Content */}
            <ScrollView
                ref={scrollRef}
                onScroll={onScroll}
                onScrollBeginDrag={() => { isManualScrolling.current = true; }}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
            >
                {/* Order Details */}
                <View
                    onLayout={e =>
                        (sectionPositions.current.details = e.nativeEvent.layout.y)
                    }
                >
                    <Text style={styles.sectionHeading}>Order Details</Text>

                    <View style={styles.detailsCard}>
                        <DetailRow label="Order ID" valueComponent={
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text style={styles.detailValue}>{orderId}</Text>
                                <TouchableOpacity onPress={async () => {
                                    await Clipboard.setStringAsync(orderId);
                                    Toast.show({
                                        type: 'success',
                                        text1: 'Copied',
                                        text2: 'Order ID copied to clipboard',
                                    });
                                }}>
                                    <Ionicons name="copy-outline" size={16} color="#1E1E1E" style={{ marginLeft: 6 }} />
                                </TouchableOpacity>
                            </View>
                        } />
                        <DetailRow label="Placed on" value={orderDate} />
                        <DetailRow label="Total SKUs" valueComponent={
                            <Text style={styles.detailValue}>{totalSkus} <Text style={{ color: '#8A8A8A', fontWeight: '400' }}>({totalUnits.toFixed()} units)</Text></Text>
                        } />
                        <DetailRow label="Order Status" valueComponent={
                            // <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F5FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                            //     <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#4A72FF', marginRight: 6 }} />
                            //     <Text style={{ color: '#4A72FF', fontSize: 12, fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '500' }}>{orderStatus === 'N/A' ? 'Partially Dispatched' : orderStatus}</Text>
                            // </View>
                            <StatusPill label={statusLabel} type={statusType} />
                        } />
                        <DetailRow label="Ordered For" valueComponent={
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Text style={styles.detailValue}>{customerName}</Text>
                                {/* <Ionicons name="arrow-forward" size={16} color="#545454" style={{ marginLeft: 6 }} /> */}
                            </View>
                        } />
                        {draft !== 'true' && order?.pdseName && (
                            <DetailRow label="Order Taken by" value={order.pdseName} />
                        )}
                        <View style={styles.amountBox}>
                            <DetailRow label="Order Amount" value={orderValue} bold style={{ marginBottom: 0 }} />
                        </View>
                    </View>

                </View>

                {/* Shipments */}
                {draft == 'false' && <View
                    onLayout={e =>
                        (sectionPositions.current.shipments = e.nativeEvent.layout.y)
                    }
                >
                    <Text style={styles.sectionHeading}>Order Dispatches</Text>

                    <View style={[styles.detailsCard, { padding: 0 }]}>
                        {order?.itemsDispatched?.length > 0 ? (
                            <View style={{ padding: 16 }}>
                                <TouchableOpacity
                                    style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: isDispatchedExpanded ? 12 : 0 }}
                                    onPress={() => setIsDispatchedExpanded(!isDispatchedExpanded)}
                                    activeOpacity={0.7}
                                >
                                    <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '600', fontSize: 14, color: '#545454' }}>Dispatched {order?.itemsDispatched?.length} of {skus.length}</Text>
                                    <Ionicons name={isDispatchedExpanded ? "chevron-up" : "chevron-down"} size={18} color="#1E1E1E" />
                                </TouchableOpacity>

                                <View style={{ backgroundColor: "#EBF1F6", padding: 12, borderRadius: 12 }}>
                                    <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontSize: 14, color: '#545454', fontWeight: '800' }}>{order.orderStatus} <Text style={{ fontWeight: '600', color: '#1E1E1E' }}>{orderDateOnly}</Text></Text>

                                    <View style={{ flexDirection: 'row', marginTop: 8, marginBottom: 4 }}>
                                        <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontSize: 14, color: '#545454', marginRight: 6 }}>
                                            <Text style={{ fontWeight: '600', color: '#1E1E1E' }}>{order?.itemsDispatched?.length} SKUs</Text>
                                        </Text>
                                        <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontSize: 14, color: '#545454' }}>
                                            <Text style={{ fontWeight: '600', color: '#1E1E1E' }}>
                                                ₹{order?.itemsDispatched?.reduce((acc: number, item: any) => acc + (Number(item.totalPrice) || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </Text>
                                        </Text>
                                    </View>

                                    {order?.invoiceNumber && (
                                        <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontSize: 14, color: '#545454' }}>
                                            Invoice No: <Text style={{ fontWeight: '600', color: '#1E1E1E' }}>{order.invoiceNumber}</Text>
                                        </Text>
                                    )}
                                </View>

                                {isDispatchedExpanded && order?.itemsDispatched?.map((sku: any, index: number, arr: any[]) => (
                                    <View key={sku.sku} style={{ flexDirection: 'row', paddingVertical: 12, borderBottomWidth: index !== arr.length - 1 ? 1 : 0, borderBottomColor: '#EEE' }}>
                                        <Image source={sku.image} style={{ width: 44, height: 44, marginRight: 12 }} resizeMode="contain" />
                                        <View style={{ flex: 1, justifyContent: 'center' }}>
                                            <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '600', fontSize: 14, color: '#1E1E1E', marginBottom: 4 }} numberOfLines={1}>{sku.skuName}</Text>
                                            <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '400', fontSize: 12, color: '#545454', marginBottom: 4 }}>SKU {sku.skuId}</Text>
                                            <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '400', fontSize: 12, color: '#545454' }}>{sku.skuQuantity} {sku.uom}</Text>
                                        </View>
                                        <View style={{ alignItems: 'flex-end', justifyContent: 'center', marginLeft: 8 }}>
                                            <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '600', fontSize: 14, color: '#1E1E1E', marginBottom: 4 }}>{sku.totalPrice}</Text>
                                            <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '400', fontSize: 12, color: '#545454' }}>{sku.skuPrice}</Text>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <View style={{ padding: 16 }}>
                                <Text style={{ color: '#545454', fontSize: 14, fontStyle: 'italic' }}>No dispatched items available yet</Text>
                            </View>
                        )}
                    </View>
                </View>}

                {/* Schemes */}
                {/* <View
                    onLayout={e =>
                        (sectionPositions.current.schemes = e.nativeEvent.layout.y)
                    }
                >
                    <Text style={styles.sectionHeading}>Schemes Covered</Text>

                    <SchemesCard
                        schemes={[
                            {
                                title: 'Basket 1',
                                onPress: () => console.log('Basket 1'),
                            },
                            {
                                title: 'Basket 2',
                                onPress: () => console.log('Basket 2'),
                            },
                        ]}
                    />

                </View> */}

                {/* SKUs */}
                <View
                    onLayout={e =>
                        (sectionPositions.current.skus = e.nativeEvent.layout.y)
                    }
                >
                    <AllSkusInOrder
                        totalCount={totalSkus}
                        skus={skus}
                    />
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
            <View style={{ backgroundColor: '#FFF', paddingTop: 16, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: '#F4F8FC' }}>
                <TouchableOpacity onPress={handleRepeatOrder} style={{ marginBottom: 20, backgroundColor: appTheme.COLORS.colorFFFFFF, borderWidth: 1, borderColor: '#1E1E1E', borderRadius: 8, alignItems: 'center', paddingVertical: 12 }}>
                    <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '600' }}>Repeat Order</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default OrderDetailsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F4F8FC',
    },

    /* Tabs */
    tabsWrapper: {
        backgroundColor: '#FFF',
    },
    tabsRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
    },
    tab: {
        marginRight: 20,
        paddingVertical: 12,
        borderBottomWidth: 3,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#1E1E1E',
    },
    tabText: {
        fontFamily: 'Archivo-VariableFont_wdth-wght',
        fontSize: 14,
        color: '#8A8A8A',
        fontWeight: '500',
    },
    activeTabText: {
        fontWeight: '700',
        color: '#1E1E1E',
    },

    /* Section */
    sectionHeading: {
        marginTop: 24,
        marginBottom: 12,
        marginHorizontal: 16,
        fontFamily: 'Archivo-VariableFont_wdth-wght',
        fontWeight: '700',
        fontSize: 18,
        color: '#1E1E1E',
    },

    /* Details Table */
    detailsCard: {
        marginHorizontal: 16,
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 16,
        borderWidth: 0,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    detailKey: {
        fontFamily: 'Archivo-VariableFont_wdth-wght',
        fontWeight: '400',
        fontSize: 14,
        color: '#545454',
    },
    detailValue: {
        fontFamily: 'Archivo-VariableFont_wdth-wght',
        fontWeight: '700',
        fontSize: 14,
        color: '#1E1E1E',
    },
    boldValue: {
        fontSize: 16,
    },

    /* Order Amount */
    amountBox: {
        marginTop: 6,
        backgroundColor: '#F4F8FC',
        borderRadius: 8,
        padding: 12,
    },
});
