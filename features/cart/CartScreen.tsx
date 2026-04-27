import { EmptyModalComponent } from '@/components/mobile/EmptyModalComponent'; // Adjust path if needed
import appTheme from '@/constants/theme';
import { appEvents, notifyCartChanged } from '@/db/cartEvents';
import { clearCartForCustomer, getCartForCustomer, getCartRemark, getCartTotalAmount, getCartTotalUnits, saveCartRemark } from '@/db/cartRepo';
import { insertOfflineOrder } from '@/db/offlineOrdersRepo';
import { insertOptimisticOrder } from '@/db/optimisticOrdersRepo';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { getHgpdCode, getPdseCodeSync, getUsername } from '@/services/authStorage';
import { usePlaceOrderMutation } from '@/services/order.api';
import { createOrderPayload } from '@/utils/createOrderPayload';
import { Feather, Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, SectionList, StyleSheet, Text, TouchableOpacity, View, ViewToken } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useSelector } from 'react-redux';
import CartItem from './components/CartItem';
import CartTabs, { TabType } from './components/CartTabs';
import OrderSavingOverlay from './components/OrderSavingOverlay';
import PaymentSection from './components/PaymentSection';
import RemarkSection from './components/RemarkSection';
import RetailerCard from './components/RetailerCard';
import SearchHeader from './components/SearchHeader';

export default function CartScreen() {
    const { fromRepeatOrder, fromScan, remark: passedRemark } = useLocalSearchParams();
    const retailer = useSelector(selectCurrentRetailer);
    const customerId = retailer?.customerId;
    const router = useRouter();
    const pdse = getPdseCodeSync() ?? "";
    const sectionListRef = useRef<SectionList>(null);
    const [activeTab, setActiveTab] = useState<TabType>('SKU');
    const [searchQuery, setSearchQuery] = useState('');
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [isSavingOrder, setIsSavingOrder] = useState(false);
    const [orderOverlayStep, setOrderOverlayStep] = useState<'loading' | 'success' | null>(null);
    const [orderOverlayVisible, setOrderOverlayVisible] = useState(false);
    const [remark, setRemark] = useState(passedRemark as string || '');
    const [cartItems, setCartItems] = useState<any[]>([]);
    const [totalAmount, setTotalAmount] = useState(0);
    const [totalUnits, setTotalUnits] = useState(0);


    // Filter Items
    const filteredItems = cartItems.filter(item =>
        (item.productName || item.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.sku_external_id || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    useEffect(() => {
        if (!customerId) return;

        const refreshCart = (changedId?: string) => {
            if (!changedId || changedId === customerId) {
                const items = getCartForCustomer(pdse, customerId);
                setCartItems(items);
                setTotalUnits(getCartTotalUnits(pdse, customerId));
                setTotalAmount(getCartTotalAmount(pdse, customerId));
            }
        };

        // initialize remark on customer change
        const savedRemark = getCartRemark(pdse, customerId);
        if (passedRemark) {
            setRemark(passedRemark as string);
        } else if (savedRemark) {
            setRemark(savedRemark);
        } else {
            setRemark('');
        }

        refreshCart(); // Initial load
        appEvents.on('cart-changed', refreshCart);

        return () => appEvents.off('cart-changed', refreshCart);
    }, [customerId, passedRemark]);

    useEffect(() => {
        if (!customerId) return;
        saveCartRemark(pdse, customerId, remark);
    }, [remark, customerId]);

    const isProgrammaticScroll = useRef(false);

    // ... scroll logic ...
    const handleTabPress = (tab: TabType) => {
        isProgrammaticScroll.current = true;
        setActiveTab(tab);
        let sectionIndex = 0;
        if (tab === 'Remark') sectionIndex = 1;
        if (tab === 'Payment') sectionIndex = 2;

        // Note: viewOffset handles the height of the sticky header so content isn't hidden behind it
        sectionListRef.current?.scrollToLocation({
            sectionIndex,
            itemIndex: 0,
            viewOffset: 120, // Increased offset to account for Header + SearchBar height
            animated: true,
        });

        // Reset the flag after scroll animation (approx 500ms)
        setTimeout(() => {
            isProgrammaticScroll.current = false;
        }, 500);
    };

    const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
        if (isProgrammaticScroll.current) return;

        if (viewableItems.length > 0) {
            // Find the first visible item that is a section header or item
            const firstVisible = viewableItems.find(v => v.index !== null);
            if (firstVisible?.section) {
                const sectionTitle = firstVisible.section.title;
                // Map section title to TabType
                let tab: TabType = 'SKU';
                if (sectionTitle === 'Remark') tab = 'Remark';
                if (sectionTitle === 'Payment') tab = 'Payment';

                setActiveTab(prev => prev == tab ? prev : tab);
            }
        }
    }).current;

    let skuData;

    if (filteredItems.length > 0) {
        skuData = filteredItems;
    } else if (searchQuery) {
        skuData = [];
    } else {
        skuData = [{ id: 'empty-placeholder' }];
    }

    const sections = [
        { title: 'SKU', data: skuData, type: 'items' },
        { title: 'Remark', data: [1], type: 'remark' },
        { title: 'Payment', data: [1], type: 'payment' },
    ];

    const [placeOrderMutation, { isLoading: isPlacingOrder }] = usePlaceOrderMutation();

    const getFormattedDate = () => {
        const now = new Date();
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = now.getFullYear();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        return `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
    };

    const placeOrder = async () => {
        if (!customerId || cartItems.length === 0) {
            alert("No items in cart or no retailer selected.");
            return;
        }

        try {
            setOrderOverlayVisible(true);
            setOrderOverlayStep('loading');

            const hgpd = await getHgpdCode();
            const username = await getUsername();
            const randomId = Date.now() * 1000 + Math.floor(Math.random() * 1000);  //NOSONAR - Not for security, just to generate a unique ID for offline orders

            const payload = createOrderPayload({
                customerCode: customerId,
                orderNumber: `TXN-${randomId}`,
                createByName: username ?? "",
                organizationId: hgpd ?? "",
                orderDate: getFormattedDate(),
                eshopOrderId: randomId,
                remark: remark,
                lineItems: cartItems.map(item => ({
                    partNumber: item.sku_external_id || item.name || "",
                    quantity: item.quantity,
                    mrp: item.price,
                })),
            });

            console.log("Placing Order Payload:", JSON.stringify(payload));

            const netInfo = await NetInfo.fetch();
            if (!netInfo.isConnected) {
                insertOfflineOrder(JSON.stringify(payload));

                // insert offline optimistic order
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
                    orderId: `TXN-${randomId}`, // use the generated tx id
                    customerCode: customerId,                        // from retailer
                    customerName: retailer?.customerName || "Unknown",
                    placedDateTime: formatted,
                    totalValue: totalAmount,
                    totalUnits: totalUnits,
                    totalSkus: cartItems.length,
                    remark,
                    lineItems: cartItems.map(item => ({
                        skuId: item.sku_external_id || item.name || "",
                        skuName: item.name || item.productName || "",
                        quantity: item.quantity,
                        pricePerUnit: item.price || 0,
                        totalValue: item.quantity * (item.price || 0),
                        uom: "Pcs", // adjust if you have real uom
                    })),
                    invoiceNumber: null, // invoiceNumber — will come later from backend
                    orderStatus: 'offline' // explicitly mark as offline
                });

                clearCartForCustomer(pdse || "", customerId);
                notifyCartChanged(customerId);
                setOrderOverlayVisible(false);
                setOrderOverlayStep(null);

                Toast.show({
                    type: 'info',
                    text1: 'No Internet Connection',
                    text2: 'Order saved offline. It will be synced when you have internet.',
                    position: 'bottom',
                    visibilityTime: 4000,
                });

                if (router.canGoBack()) {
                    router.back();
                } else {
                    router.replace('/pdse/(stack)/take-order/take-order-screen');
                }
                return;
            }

            const response = await placeOrderMutation(payload).unwrap();
            console.log("OrderResponse", response);

            if (response?.OrderId) {
                setOrderOverlayStep('success');


                // order id received , saving the order offline to show until the data comes from server with the order in the list (optimistic UI)
                const pdse = getPdseCodeSync() ?? "";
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

                console.log('Formatted Date before adjustment:', formatted);
                formatted = formatted + 'Z';

                insertOptimisticOrder({
                    orderId: response.OrderNumber || response.OrderId,
                    customerCode: customerId,                        // from retailer
                    customerName: retailer?.customerName || "Unknown",
                    placedDateTime: formatted,
                    totalValue: totalAmount,
                    totalUnits: totalUnits,
                    totalSkus: cartItems.length,
                    remark,
                    lineItems: cartItems.map(item => ({
                        skuId: item.sku_external_id || item.name || "",
                        skuName: item.name || item.productName || "",
                        quantity: item.quantity,
                        pricePerUnit: item.price || 0,
                        totalValue: item.quantity * (item.price || 0),
                        uom: "Pcs", // adjust if you have real uom
                    })),
                    invoiceNumber: null // invoiceNumber — will come later from backend
                });
                //optimistic logic ends here

                // Clear cart after success
                setTimeout(() => {
                    clearCartForCustomer(pdse || "", customerId);
                    notifyCartChanged(customerId); // Trigger UI refresh everywhere
                    setOrderOverlayVisible(false);
                    setOrderOverlayStep(null);

                    if (fromScan === 'true') {
                        router.replace('/pdse/(stack)/take-order/take-order-screen');
                    } else if (router.canGoBack()) {
                        router.back();
                    } else {
                        router.replace('/pdse/(stack)/take-order/take-order-screen');
                    }
                }, 3000);
            } else {
                setOrderOverlayVisible(false);
                setOrderOverlayStep(null);
                alert("Failed to place order. No Order ID received.");
            }
        } catch (error) {
            console.error("Failed to place order:", error);
            setOrderOverlayVisible(false);
            setOrderOverlayStep(null);
            alert("Failed to place order. Please try again.");
        }
    };

    const renderNavbar = () => (
        <View style={[styles.header,{ justifyContent:'space-between'}]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity
                onPress={() => {
                    if (fromScan === 'true') {
                        router.replace('/pdse/(stack)/take-order/take-order-screen');
                    } else {
                        router.back();
                    }
                }}
                style={{ padding: 8, marginLeft: -8 }}
            ><Feather name="arrow-left" size={24} color="#000" /></TouchableOpacity>
            <Text style={styles.headerTitle}>Cart/Draft</Text>
            </View>

            <TouchableOpacity onPress={() => clearCartForCustomer(pdse || "", customerId as string)}>
                <Text style={styles.clearAllText}>Clear cart</Text>
            </TouchableOpacity>
        </View>
    );

    const renderSaveModal = () => (
        <EmptyModalComponent
            visible={showSaveModal}
            onClose={() => setShowSaveModal(false)}
            maxHeight="auto"
        >
            <View style={styles.modalContent}>
                <View style={styles.warningIconContainer}>
                    <Feather name="alert-circle" size={32} color="#D92D20" />
                </View>

                <Text style={styles.modalTitle}>Save Order?</Text>
                <Text style={styles.modalDescription}>
                    You will loose your cart by switching to a different retailer.
                </Text>

                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => {
                        // Logic to save order (already saved in DB, so just navigate)
                        setShowSaveModal(false);
                        router.push({
                            pathname: '/pdse/(stack)/take-order/change-retailer-modal',
                            params: {
                                customerId: retailer?.customerId ?? '1',
                                customerName: retailer?.customerName ?? "",
                                returnTo: 'cart',
                                action: 'save', // Save current cart as draft for this retailer and switch to new one
                            },
                        });
                    }}
                >
                    <Text style={styles.primaryButtonText}>Save Order To Draft</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => {
                        setShowSaveModal(false);
                        router.push({
                            pathname: '/pdse/(stack)/take-order/change-retailer-modal',
                            params: {
                                customerId: retailer?.customerId ?? '1',
                                customerName: retailer?.customerName ?? "Nisha's Auto- Motors",
                                returnTo: 'cart',
                                action: 'discard', // Clear cart on actual confirmation
                            },
                        });
                    }}
                >
                    <Text style={styles.secondaryButtonText}>Continue Without Saving</Text>
                </TouchableOpacity>
            </View>
        </EmptyModalComponent>
    );

    const orderAction = fromRepeatOrder ? 'Repeating' : 'Placing';
    const orderActionLower = fromRepeatOrder ? 'repeat' : 'place';

    return (
        <SafeAreaView style={styles.container}>
            {renderNavbar()}
            {cartItems.length > 0 ? (
                <>
                    <RetailerCard
                        retailerName={retailer?.customerName ?? "Select Retailer"}
                        onEditPress={() => setShowSaveModal(true)}
                    />
                    <CartTabs
                        activeTab={activeTab}
                        onTabPress={handleTabPress}
                        skuCount={cartItems.length}
                    />

                    <SectionList
                        ref={sectionListRef}
                        sections={sections}
                        keyExtractor={(item, index) => {
                            // Use unique ID for items, fallback to index for headers/system sections
                            if (item.sku_external_id) return item.sku_external_id;
                            if (item.id) return item.id;
                            return `section-item-${index}`;
                        }}
                        ListHeaderComponent={
                            <SearchHeader
                                skuCount={cartItems.length}
                                searchQuery={searchQuery}
                                onSearchChange={setSearchQuery}
                            />
                        }
                        renderItem={({ item, section }) => {
                            if (section.title === 'SKU') {
                                if (item.id === 'empty-placeholder') return <View style={{ padding: 20, alignItems: 'center' }}><Text>No items found</Text></View>;
                                // Pass unique ID to component if needed, but key is handled by SectionList
                                return <CartItem item={item} />;
                            }
                            if (section.title === 'Remark') return <RemarkSection remark={remark} setRemark={setRemark} />;
                            if (section.title === 'Payment') return <PaymentSection totalAmount={totalAmount} />;
                            return null;
                        }}
                        stickySectionHeadersEnabled={false}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 120 }} // Kept padding back so PaymentSection doesn't hide behind absolute bottomBar
                        onViewableItemsChanged={onViewableItemsChanged}
                        viewabilityConfig={{
                            itemVisiblePercentThreshold: 10,
                            minimumViewTime: 50
                        }}
                    />

                    <View style={styles.bottomBar}>
                        <TouchableOpacity onPress={() => placeOrder()} style={[styles.placeOrderButton, isPlacingOrder && { opacity: 0.7 }]} disabled={isPlacingOrder}>
                            <Text style={styles.placeOrderText}>
                                {isPlacingOrder ? `${orderAction} Order...` : `${orderActionLower} Order For ₹${totalAmount.toLocaleString('en-IN')}`}
                            </Text>
                        </TouchableOpacity>

                        {/* <TouchableOpacity
                            style={styles.draftButton}
                            onPress={() => { }}
                        >
                            <Text style={styles.draftText}>Save To Draft</Text>
                        </TouchableOpacity> */}
                    </View>
                </>
            ) : (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="folder-outline" size={64} color="#D1D5DB" />
                    <Text style={{ fontSize: 16, color: '#6B7280', fontWeight: '500' }}>Cart is Empty</Text>
                </View>
            )}

            {renderSaveModal()}
            <OrderSavingOverlay
                visible={isSavingOrder}
                onClose={() => {
                    setIsSavingOrder(false);
                    // Navigate back to Take Order (or pop)
                    if (fromScan === 'true') {
                        router.replace('/pdse/(stack)/take-order/take-order-screen');
                    } else if (router.canGoBack()) {
                        router.back();
                    } else {
                        router.replace('/pdse/(stack)/take-order/take-order-screen');
                    }
                }}
                retailerName={retailer?.customerName}
            />
            {/* Overlay Only for Placing Order (Controlled) */}
            <OrderSavingOverlay
                visible={orderOverlayVisible}
                manualStep={orderOverlayStep}
                loadingTitle="Placing your Order.."
                loadingSubtitle="Please wait while we process your request.."
                successTitle="Order Confirmed"
                successSubtitle="Order will be shipped and billed to"
                retailerName={retailer?.customerName}
                onClose={() => { }} // Controlled by logic in placeOrder
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F6F8FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        zIndex: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginLeft: 8,
    },
    bottomBar: {
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? 0 : 10,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        paddingBottom: 32, // iOS safe area
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: -4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 10,
    },
    placeOrderButton: {
        backgroundColor: '#1C1C1E',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    placeOrderText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 16,
    },
    draftButton: {
        backgroundColor: '#fff',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#1C1C1E',
    },
    draftText: {
        color: '#1C1C1E',
        fontWeight: '700',
        fontSize: 16,
    },
    modalContent: {
        padding: 24,
        alignItems: 'center',
        paddingBottom: 40,
    },
    warningIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#FEE4E2', // Light red bg
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 8,
    },
    modalDescription: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    primaryButton: {
        width: '100%',
        backgroundColor: '#1C1C1E',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    primaryButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    secondaryButton: {
        width: '100%',
        backgroundColor: '#fff',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#D1D5DB',
    },
    secondaryButtonText: {
        color: '#374151',
        fontWeight: '600',
        fontSize: 16,
    },
    clearAllText: {
        fontSize: 14,
        borderBottomWidth: 1,
        borderBottomColor: appTheme.COLORS.color1E1E1E,
        marginBottom: 12,
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular
    }
});
