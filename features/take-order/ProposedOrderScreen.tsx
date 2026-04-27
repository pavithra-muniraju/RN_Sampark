import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { addToCart, clearCartForCustomer, getCartItem } from '@/db/cartRepo';
import { getPartsBySkus, Part } from '@/db/partsRepo';
// import { addToCart } from '@/redux/slices/cartSlice'; // Removing slice import in favor of direct repo usage as per plan
import { appEvents } from '@/db/cartEvents';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import ProductCard from './components/products/ProductCard';

// Interface for the proposed item passed via params
interface ProposedItem {
    skuCode: string;
    proposedQuantity: number;
}

export default function ProposedOrderScreen() {
    const params = useLocalSearchParams();
    const dispatch = useDispatch();
    const retailer = useSelector(selectCurrentRetailer);
    // const [addToCartApi, { isLoading: isAddingToCart }] = useAddToCartMutation();

    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState<Part[]>([]);
    const [proposedMap, setProposedMap] = useState<Record<string, number>>({});

    useEffect(() => {
        if (params.data) {
            try {
                const parsedData: ProposedItem[] = JSON.parse(params.data as string);

                // Create a map for easy lookup of proposed quantities
                const map: Record<string, number> = {};
                const skus: string[] = [];

                parsedData.forEach(item => {
                    map[item.skuCode] = item.proposedQuantity;
                    skus.push(item.skuCode);
                });

                setProposedMap(map);

                // Fetch parts details
                const fetchedparts = getPartsBySkus(skus);
                setProducts(fetchedparts);
            } catch (e) {
                console.error("Failed to parse proposed order params", e);
            } finally {
                setLoading(false);
            }
        } else {
            setLoading(false);
        }
    }, [params.data]);

    const handleCreateCart = async () => {
        if (!retailer?.customerId) {
            Alert.alert("Error", "No customer selected");
            return;
        }

        const pdse = getPdseCodeSync() || "";
        clearCartForCustomer(pdse, retailer.customerId); // Clear existing cart before adding new items

        let addedCount = 0;
        products.forEach(product => {
            const qty = proposedMap[product.sku_external_id] || 0;
            if (qty > 0) {
                // First check if already in cart to decide update or add?
                // Simpler: Just try to add/update. 
                // `addToCart` handles insertion. 
                // But better: use `addToCart` which might perform check internally or just do direct insert logic. 
                // Since we are "creating cart" from scratch mostly in this flow, explicit add is fine.
                // However, if item exists, `addToCart` typically errors or duplicates depending on implementation?
                // Checking `cartRepo.ts` usage: usually we check existence.

                // Let's use `addToCart` from repo but we need to check if existing first to be safe, 
                // or if `addToCart` handles upsert. 
                // The `ProductCard` logic was: if 0->1 add, else update.

                const existing = getCartItem(pdse, retailer.customerId, product.sku_external_id);
                // if (existing) {
                //     updateCartQuantity(pdse, retailer.customerId, product.sku_external_id, qty);
                // } else {
                    addToCart(pdse, retailer.customerId, product.sku_external_id, qty, product.price);
                // }
                addedCount++;
            }
        });

        if (addedCount > 0) {
            // Notify system of cart change so other screens update
            appEvents.emit('cart-changed', retailer.customerId);

            router.back();
        } else {
            Alert.alert("Info", "No items with quantity > 0 to add.");
        }
    };

    const handleQuantityChange = (sku: string, newQty: number) => {
        setProposedMap(prev => ({
            ...prev,
            [sku]: newQty
        }));
    };

    const totalProposedPrice = products.reduce((sum, p) => {
        const qty = proposedMap[p.sku_external_id] || 0;
        return sum + (p.price * qty);
    }, 0);

    const totalSkus = products.length;
    const totalUnits = Object.values(proposedMap).reduce((a, b) => a + b, 0);

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16 }}>
                    <Ionicons name="arrow-back" size={24} color="#111" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Proposed Order</Text>
            </View>

            {/* Content */}
            {loading ? (
                <View style={[styles.center, { flex: 1 }]}>
                    <ActivityIndicator size="large" color="#000" />
                </View>
            ) : products.length === 0 ? (
                <View style={[styles.center, { flex: 1 }]}>
                    <Text style={{ color: '#6B7280' }}>No product details found for proposed items.</Text>
                </View>
            ) : (
                <>
                    <FlatList
                        data={products}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                        numColumns={2}
                        columnWrapperStyle={{ justifyContent: 'space-between' }}
                        renderItem={({ item }) => (
                            <View style={styles.itemContainer}>
                                <View style={styles.recQtyTag}>
                                    <Text style={styles.recQtyText}>Rec. qty - {item.sku_external_id in proposedMap ? proposedMap[item.sku_external_id] : 0} pcs</Text>
                                </View>
                                <ProductCard
                                    item={item}
                                    proposedQuantity={proposedMap[item.sku_external_id]}
                                    disableAutoSync={true}
                                    onQuantityChange={(qty) => handleQuantityChange(item.sku_external_id, qty)}
                                />
                            </View>
                        )}
                        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
                    />

                    {/* Bottom Floating Bar */}
                    <View style={styles.bottomBar}>
                        <View>
                            <Text style={styles.totalPrice}>₹{totalProposedPrice.toLocaleString('en-IN')}</Text>
                            <Text style={styles.totalMeta}>{totalSkus} SKUs, {totalUnits} units</Text>
                        </View>

                        <TouchableOpacity style={styles.createCartButton} onPress={handleCreateCart}>
                            <Text style={styles.createCartText}>Create Cart</Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6'
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB'
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111',
        fontFamily: 'Archivo'
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    itemContainer: {
        backgroundColor: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        width: '48%', // Adjusted for 2 column
        marginBottom: 16 // Vertical spacing
    },
    recQtyTag: {
        position: 'absolute',
        top: 10,
        left: 10,
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        zIndex: 10
    },
    recQtyText: {
        fontSize: 10,
        color: '#6B7280',
        fontWeight: '600'
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: Platform.OS === 'ios' ? 90 : 110,
        paddingHorizontal: 30,
        backgroundColor: '#FFF',
        flexDirection: 'row',
        justifyContent: 'space-between',
        // alignItems: 'center',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4
    },
    totalPrice: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111'
    },
    totalMeta: {
        fontSize: 12,
        color: '#6B7280'
    },
    createCartButton: {
        backgroundColor: '#1F2937',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        height: 40
    },
    createCartText: {
        color: '#FFF',
        fontWeight: '600',
        fontSize: 14
    }
});
