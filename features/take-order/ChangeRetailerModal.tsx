import { clearCartForCustomer } from '@/db/cartRepo';
import { clearCart } from '@/redux/slices/cartSlice';
import { selectCurrentRetailer, setRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
    FlatList,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

// NEW: Load from local DB
import { getAllCustomers } from '@/db/customersRepo'; // adjust path if needed

type RetailerItem = {
    customerCode: string;
    name: string;
    contact?: string | null;
    subType?: string | null;
    retailerImagePath?: string | null;
};

export default function ChangeRetailerModal() {
    const params = useLocalSearchParams();
    const customerId = Array.isArray(params.customerId)
        ? params.customerId[0]
        : params.customerId;

    const returnTo = Array.isArray(params.returnTo)
        ? params.returnTo[0]
        : params.returnTo;

    const dispatch = useDispatch();
    const currentRetailer = useSelector(selectCurrentRetailer);
    const [selected, setSelected] = useState<string | undefined>(customerId);
    const [search, setSearch] = useState('');
    const [retailers, setRetailers] = useState<RetailerItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load all customers from local DB (once on mount)
    useEffect(() => {
        const loadRetailers = () => {
            try {
                setIsLoading(true);
                const allCustomers = getAllCustomers(); // your DB function

                // Optional: filter only Retailers if needed
                const filtered = allCustomers.filter(c =>
                    c.subType?.toLowerCase() === 'retailer' || !c.subType // or show all
                );

                setRetailers(filtered);
            } catch (err) {
                console.error("Failed to load retailers from DB:", err);
            } finally {
                setIsLoading(false);
            }
        };

        loadRetailers();
    }, []);

    const selectedRetailer = useMemo(
        () => retailers.find(item => item.customerCode === selected),
        [retailers, selected]
    );

    const isChanged = selected !== customerId;

    const filteredRetailers = useMemo(() => {
        if (!search.trim()) return retailers;

        const lowerSearch = search.toLowerCase();
        return retailers.filter(item =>
            item.name?.toLowerCase().includes(lowerSearch) ||
            item.customerCode?.toLowerCase().includes(lowerSearch) ||
            item.contact?.toLowerCase().includes(lowerSearch)
        );
    }, [retailers, search]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }}>
            <View
                style={{
                    marginTop: 90,
                    backgroundColor: '#fff',
                    borderTopLeftRadius: 24,
                    borderTopRightRadius: 24,
                    paddingHorizontal: 16,
                    paddingTop: 16,
                    flex: 1,
                }}
            >
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <Text style={{ fontSize: 22, fontWeight: '700' }}>Change Customer</Text>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Feather name="x" size={22} />
                    </TouchableOpacity>
                </View>

                {/* Search */}
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        borderWidth: 1,
                        borderRadius: 12,
                        paddingHorizontal: 12,
                        height: 44,
                        borderColor: '#E5E7EB',
                        marginBottom: 16,
                    }}
                >
                    <Feather name="search" size={16} color="#9CA3AF" />
                    <TextInput
                        placeholder="Search by customer name, ID or no."
                        value={search}
                        onChangeText={setSearch}
                        style={{ marginLeft: 8, flex: 1 }}
                    />
                </View>

                {/* Loading / List */}
                {isLoading ? (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Text>Loading customers...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredRetailers}
                        keyExtractor={item => item.customerCode}
                        contentContainerStyle={{ paddingBottom: 90 }}
                        renderItem={({ item }) => {
                            const isSelected = item.customerCode === selected;

                            return (
                                <TouchableOpacity
                                    onPress={() => setSelected(item.customerCode)}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        padding: 14,
                                        borderRadius: 14,
                                        borderWidth: 1,
                                        borderColor: isSelected ? '#111' : '#E5E7EB',
                                        backgroundColor: '#fff',
                                        marginBottom: 12,
                                    }}
                                >
                                    <View style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: '#E5E7EB', marginRight: 12, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }}>
                                        {item.retailerImagePath ? (
                                            <Image
                                                source={{ uri: item.retailerImagePath.startsWith('file://') || item.retailerImagePath.startsWith('http') ? item.retailerImagePath : `https://uat-apim.heromotocorp.com/sampark/${item.retailerImagePath}` }}
                                                style={{ width: '100%', height: '100%' }}
                                                contentFit="cover"
                                            />
                                        ) : (
                                            <Feather name="user" size={24} color="#9CA3AF" />
                                        )}
                                    </View>

                                    <View style={{ flex: 1 }}>
                                        <Text style={{ fontSize: 16, fontWeight: '600' }}>{item.name}</Text>
                                        <Text style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>
                                            {item.customerCode}
                                        </Text>
                                        <Text style={{ fontSize: 13, color: '#6B7280' }}>
                                            {item.contact || 'No phone'}
                                        </Text>
                                    </View>

                                    {isSelected ? (
                                        <MaterialIcons name="radio-button-checked" size={24} color="black" />
                                    ) : (
                                        <MaterialIcons name="radio-button-unchecked" size={24} color="black" />
                                    )}
                                </TouchableOpacity>
                            );
                        }}
                        ListEmptyComponent={
                            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 }}>
                                <Text style={{ color: '#666', fontSize: 16 }}>
                                    {search ? 'No matching customers' : 'No customers found'}
                                </Text>
                            </View>
                        }
                    />
                )}

                {/* Bottom Button */}
                <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#E5E7EB' }}>
                    <TouchableOpacity
                        disabled={!isChanged}
                        onPress={() => {
                            if (selectedRetailer) {
                                if (currentRetailer?.customerId) {
                                    const pdse = getPdseCodeSync() || "";

                                    if (params.action === 'discard') {
                                        clearCartForCustomer(pdse, currentRetailer.customerId);
                                    }
                                    dispatch(clearCart());
                                }
                                dispatch(setRetailer({
                                    customerId: selectedRetailer.customerCode,
                                    customerName: selectedRetailer.name,
                                    retailerImagePath: selectedRetailer.retailerImagePath || undefined,
                                }));
                            }

                            if (router.canGoBack()) {
                                router.back();
                            } else {
                                const targetPath = returnTo === 'cart'
                                    ? '/pdse/(stack)/cart/cart-screen'
                                    : '/pdse/(stack)/take-order/take-order-screen';
                                router.replace(targetPath);
                            }
                        }}
                        style={{
                            backgroundColor: isChanged ? '#111' : '#D1D5DB',
                            height: 52,
                            borderRadius: 14,
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <Text style={{ color: isChanged ? '#fff' : '#9CA3AF', fontSize: 16, fontWeight: '600' }}>
                            Change Retailer
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}