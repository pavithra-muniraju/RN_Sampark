import { selectCurrentRetailer, setRetailer } from '@/redux/slices/retailerSlice';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import CartSummaryBar from './components/CartSummaryBar';
import HeaderSection from './components/header/HeaderSection';
import ProductCard from './components/products/ProductCard';
import ProductsStickyHeader from './components/products/ProductsStickyHeader';
import ProposedOrderCard from './components/ProposedOrderCard';
import RecommendationsSection from './components/recommendations/RecommendationsSection';

import FiltersModal from './components/filters/FiltersModal';
import SortModal from './components/filters/SortModal';

import { appEvents } from '@/db/cartEvents';
import { getCartForCustomer, getCartItemCount, getCartTotalAmount, getCartTotalUnits } from '@/db/cartRepo';
import { getCustomerByCode } from '@/db/customersRepo';
import {
    getFilteredParts,
    getParts,
    getPartsByFlagPaginated,
    getPartsBySkus,
    Part,
} from '@/db/partsRepo';
import { useAddWishListMutation } from '@/services/addWishListApi';
import { getPdseCodeSync } from '@/services/authStorage';
import { useGetBrCrossSellOrderDetailMutation } from '@/services/getBrCrossSellOrderDetail.api';
import { useGetBrOrderDetailsMutation } from '@/services/getBrOrderDetails.api';
import { useLazyGetProductListQuery } from '@/services/getPartsFile.api';
import { importPartsCatalog } from '@/services/partsCatalogImport.service';
import { getTodayDateString, setLastSyncDate } from '@/services/partsSyncState';
import { useGetProposedOrderDetailsMutation } from '@/services/proposedOrder.api';
import { useGetWishlistQuery } from '@/services/wishlist.api';
import { showSuccess } from '@/utils/toast';
import CartBottomSheet from './components/CartBottomSheet';
import { SellType } from './types';


type ListItem =
    | { type: 'STICKY' }
    | { type: 'FILLER' }
    | { type: 'PRODUCT'; id: string }
    | { type: 'NO_DATA' }
    | { type: 'SYNCING' };

export default function TakeOrderScreen() {
    const { customerId, customerName } = useLocalSearchParams<{ customerId: string; customerName: string }>();
    const dispatch = useDispatch();
    const retailer = useSelector(selectCurrentRetailer);

    const [activeTab, setActiveTab] = useState<SellType>('ALL');
    const [filters, setFilters] = useState<Record<string, string[]>>({});
    const [sortBy, setSortBy] = useState<string>('NAME_ASC');

    const currentCustomerId = retailer?.customerId ?? (customerId);

    const [cartCount, setCartCount] = useState(0);
    const [cartItems, setCartItems] = useState<any[]>([]);
    const [totalUnits, setTotalUnits] = useState(0);
    const [totalAmount, setTotalAmount] = useState(0);



    const { data: wishlistItems = [] } = useGetWishlistQuery();
    const [addWishList] = useAddWishListMutation();
    const isSyncingRef = useRef(false);

    const [getCrossSell] = useGetBrCrossSellOrderDetailMutation();
    const [getProposedOrder, { data: proposedOrderData, isLoading: isProposedOrderLoading }] =
        useGetProposedOrderDetailsMutation();

    const [getProductList] = useLazyGetProductListQuery();

    const [isInitialSyncing, setIsInitialSyncing] = useState(false);
    const [syncTrigger, setSyncTrigger] = useState(0);

    // ───────────────────────────────────────────────
    //  Tab-specific data & pagination
    // ───────────────────────────────────────────────

    // ALL tab
    const [allParts, setAllParts] = useState<Part[]>([]);
    const [allOffset, setAllOffset] = useState(0);
    const [allHasMore, setAllHasMore] = useState(true);
    const [loadingAll, setLoadingAll] = useState(false);

    // MUST tab
    const [mustParts, setMustParts] = useState<Part[]>([]);
    const [mustOffset, setMustOffset] = useState(0);
    const [mustHasMore, setMustHasMore] = useState(true);
    const [loadingMust, setLoadingMust] = useState(false);

    // FOCUS tab
    const [focusParts, setFocusParts] = useState<Part[]>([]);
    const [focusOffset, setFocusOffset] = useState(0);
    const [focusHasMore, setFocusHasMore] = useState(true);
    const [loadingFocus, setLoadingFocus] = useState(false);

    // CROSS tab (no pagination)
    const [crossParts, setCrossParts] = useState<Part[]>([]);
    const [loadingCross, setLoadingCross] = useState(false);
    const [isCartSheetVisible, setIsCartSheetVisible] = useState(false);
    const [orderedSkus, setOrderedSkus] = useState<Set<string>>(new Set());

    // ✅ ADDED: hasLoaded states
    const [hasLoadedMust, setHasLoadedMust] = useState(false);
    const [hasLoadedFocus, setHasLoadedFocus] = useState(false);
    const [hasLoadedCross, setHasLoadedCross] = useState(false);

    const LIMIT = 50;

    // ───────────────────────────────────────────────
    //  Sync params → redux
    // ───────────────────────────────────────────────

    // Store the last synchronized customer ID from params to avoid overwriting on router.back()
    const lastParamCustomerId = useRef<string | null>(null);

    useEffect(() => {
        if (customerId && customerName) {
            if (customerId !== lastParamCustomerId.current) {
                if (!retailer || retailer?.customerId !== customerId) {
                    const dbCustomer = getCustomerByCode(customerId);
                    dispatch(
                        setRetailer({
                            customerId: customerId,
                            customerName: customerName,
                            retailerImagePath: dbCustomer?.retailerImagePath || undefined,
                        })
                    );
                }
                lastParamCustomerId.current = customerId;
            }
        }
    }, [customerId, customerName, retailer, dispatch]);

    useEffect(() => {
        if (!currentCustomerId) return;

        const pdseCode = getPdseCodeSync() ?? "";

        const refreshCart = () => {
            const count = getCartItemCount(pdseCode, currentCustomerId);

            setCartCount(count);

            if (count === 0) {
                setCartItems([]);
                setTotalUnits(0);
                setTotalAmount(0);
                setIsCartSheetVisible(false);
                return;
            }

            setCartItems(getCartForCustomer(pdseCode, currentCustomerId));
            setTotalUnits(getCartTotalUnits(pdseCode, currentCustomerId));
            setTotalAmount(getCartTotalAmount(pdseCode, currentCustomerId));
        };

        refreshCart(); // initial load

        appEvents.on("cart-changed", refreshCart);

        return () => {
            const count = getCartItemCount(pdseCode, currentCustomerId);
            if (count) {
                showSuccess({ message: 'Your order is saved to draft' });
            }
            appEvents.off("cart-changed", refreshCart);
        };
    }, [currentCustomerId]);

    // ───────────────────────────────────────────────
    //  Initial DB sync if empty
    // ───────────────────────────────────────────────

    useEffect(() => {
        const syncIfNeeded = async () => {
            const existing = getParts(1, 0);
            if (existing.length > 0) return;

            console.log('Parts DB empty → starting sync...');
            setIsInitialSyncing(true);

            try {
                const today = getTodayDateString();
                const productListResponse = await getProductList().unwrap();
                let fileUrl: string | null = null;

                if (typeof productListResponse === 'string') {
                    const regex = /productMasterFileUrl=(https?:\/\/[^,)]+)/;
                    const match = regex.exec(productListResponse);
                    fileUrl = match ? match[1] : null;
                } else if (productListResponse?.data?.productMasterFileUrl) {
                    fileUrl = productListResponse.data.productMasterFileUrl;
                }

                if (fileUrl) {
                    await importPartsCatalog(fileUrl);
                    await setLastSyncDate(today);
                    console.log('Sync completed successfully');
                }
            } catch (err) {
                console.error('Initial sync failed:', err);
            } finally {
                setIsInitialSyncing(false);
                setSyncTrigger((prev) => prev + 1);
            }
        };

        syncIfNeeded();
    }, [getProductList]);

    // ───────────────────────────────────────────────
    //  Proposed Order (fixed hardcoded values)
    // ───────────────────────────────────────────────

    useEffect(() => {
        if (!currentCustomerId) return;

        const now = new Date();
        const formattedMonth = `${now.toLocaleString('default', { month: 'short' })} ${now.getFullYear()}`;

        getProposedOrder({
            retailerCode: currentCustomerId,
            month: formattedMonth,
        });
    }, [currentCustomerId, getProposedOrder]);

    const [getBrOrderDetails] = useGetBrOrderDetailsMutation();

    const extractDispatchedSkus = (orders: any[]) => {
        return new Set(
            orders.flatMap(order =>
                Array.isArray(order?.itemsDispatched) ? order?.itemsDispatched : []
            ).map(item => item.skuId || item.sku_external_id || item.sku)
                .filter(Boolean)
        );
    };

    useFocusEffect(
        useCallback(() => {
            if (!currentCustomerId) return;

            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');

            const startDate = `${year}-${month}-01`;
            const endDate = `${year}-${month}-${day}`;

            getBrOrderDetails({
                code: currentCustomerId,
                type: 'Customer',
                startDate,
                endDate,
                flag: 'Creation',
            })
                .unwrap()
                .then((res) => {
                    const orders = Array.isArray(res?.data) ? res.data : [];
                    setOrderedSkus(extractDispatchedSkus(orders));
                })
                .catch((e) => {
                    console.log('Error fetching dispatched skus:', e);
                    setOrderedSkus(new Set()); // reset on error — keep orange
                });
        }, [currentCustomerId, getBrOrderDetails])
    );

    // ───────────────────────────────────────────────
    //  Tab-specific data loaders
    // ───────────────────────────────────────────────

    const loadAll = useCallback(
        (reset = false) => {
            if (loadingAll) return;
            if (reset) {
                setAllParts([]);
                setAllOffset(0);
                setAllHasMore(true);
            }

            setLoadingAll(true);

            const offsetVal = reset ? 0 : allOffset;
            const newParts = getFilteredParts(filters, LIMIT, offsetVal, sortBy);

            setAllParts((prev) => (reset ? newParts : [...prev, ...newParts]));
            setAllOffset(offsetVal + newParts.length);
            setAllHasMore(newParts.length >= LIMIT);
            setLoadingAll(false);
        },
        [filters, allOffset, loadingAll, sortBy]
    );

    // In TakeOrderScreen.tsx

    const loadMust = useCallback(
        (reset = false) => {
            if (loadingMust) return;

            if (reset) {
                setMustParts([]);
                setMustOffset(0);
                setMustHasMore(true);
                setHasLoadedMust(false); // ✅ added
            }

            setLoadingMust(true);

            const offsetVal = reset ? 0 : mustOffset;
            const newParts = getPartsByFlagPaginated('msl', LIMIT, offsetVal, sortBy, filters);

            setMustParts((prev) => (reset ? newParts : [...prev, ...newParts]));
            setMustOffset(offsetVal + newParts.length);
            setMustHasMore(newParts.length >= LIMIT);

            setLoadingMust(false);
            setHasLoadedMust(true); // ✅ added
        },
        [mustOffset, loadingMust, sortBy, filters]
    );

    const loadFocus = useCallback(
        (reset = false) => {
            if (loadingFocus) return;

            if (reset) {
                setFocusParts([]);
                setFocusOffset(0);
                setFocusHasMore(true);
                setHasLoadedFocus(false); // ✅ added
            }

            setLoadingFocus(true);

            const offsetVal = reset ? 0 : focusOffset;
            const newParts = getPartsByFlagPaginated('fsl', LIMIT, offsetVal, sortBy, filters);

            setFocusParts((prev) => (reset ? newParts : [...prev, ...newParts]));
            setFocusOffset(offsetVal + newParts.length);
            setFocusHasMore(newParts.length >= LIMIT);

            setLoadingFocus(false);
            setHasLoadedFocus(true); // ✅ added
        },
        [focusOffset, loadingFocus, sortBy, filters]
    );

    const loadCross = useCallback(async () => {
        if (loadingCross || !customerId) return;
        setLoadingCross(true);

        try {
            const now = new Date();
            const year = now.getFullYear();
            const month = now.toLocaleString('default', { month: 'short' });
            const formattedMonth = `${month} ${year}`;

            const res = await getCrossSell({
                retailerCode: customerId,
                month: formattedMonth,
            });

            const items = Array.isArray(res?.data) ? res.data : [];
            const skus = items.map((i: any) => i.skuCode).filter(Boolean);

            if (skus.length === 0) {
                setCrossParts([]);
                return;
            }

            const parts = getPartsBySkus(skus);
            setCrossParts(parts);
        } catch (err) {
            console.error('Cross-sell failed:', err);
            setCrossParts([]);
        } finally {
            setLoadingCross(false);
            setHasLoadedCross(true); // ✅ added
        }
    }, [customerId, getCrossSell, loadingCross]);

    // ───────────────────────────────────────────────
    //  Load data when tab or filters change
    // ───────────────────────────────────────────────

    useEffect(() => {
        if (activeTab === 'ALL') {
            loadAll(true);
        } else if (activeTab === 'MUST') {
            loadMust(true);
        } else if (activeTab === 'FOCUS') {
            loadFocus(true);
        }
    }, [activeTab, filters, sortBy, syncTrigger]);

    useEffect(() => {
        loadCross();
    }, [])

    // ───────────────────────────────────────────────
    //  Current tab data & loading state
    // ───────────────────────────────────────────────
    const applyArrayFilter = (
        data: Part[],
        filterValues: string[] | undefined,
        accessor: (p: Part) => string | undefined
    ) => {
        if (!filterValues?.length) return data;

        return data.filter(p => {
            const values = (accessor(p) || '').split(',').map(s => s.trim());
            return values.some(v => filterValues.includes(v));
        });
    };

    const sortParts = (data: Part[], sortBy: string) => {
        if (sortBy === 'HIGH') return [...data].sort((a, b) => b.price - a.price);
        if (sortBy === 'LOW') return [...data].sort((a, b) => a.price - b.price);
        return [...data].sort((a, b) => a.name.localeCompare(b.name));
    };

    const getPartsByTab = (): Part[] => {
        switch (activeTab) {
            case 'ALL': return allParts;
            case 'MUST': return mustParts;
            case 'FOCUS': return focusParts;
            case 'CROSS': return crossParts;
            default: return [];
        }
    };

    const currentParts = useMemo<Part[]>(() => {
        const parts = getPartsByTab();

        if (activeTab !== 'CROSS') return parts;

        let filtered = [...parts];

        filtered = applyArrayFilter(filtered, filters.category_name, p => p.category_name);
        filtered = applyArrayFilter(filtered, filters.brand, p => p.brand);
        filtered = applyArrayFilter(filtered, filters.vehicle_model, p => p.vehicle_model);
        filtered = applyArrayFilter(filtered, filters.modelCC, p => p.modelCc);
        filtered = applyArrayFilter(filtered, filters.modelYear, p => p.modelYear);
        filtered = applyArrayFilter(filtered, filters.alias, p => p.alias);
        filtered = applyArrayFilter(filtered, filters.bs6, p => p.bs6 ?? undefined);

        return sortParts(filtered, sortBy);
    }, [activeTab, allParts, mustParts, focusParts, crossParts, sortBy, filters]);

    const isLoadingCurrent = useMemo(() => {
        switch (activeTab) {
            case 'ALL':
                return loadingAll;
            case 'MUST':
                return loadingMust;
            case 'FOCUS':
                return loadingFocus;
            case 'CROSS':
                return loadingCross;
            default:
                return false;
        }
    }, [activeTab, loadingAll, loadingMust, loadingFocus, loadingCross]);

    const hasMoreCurrent = useMemo(() => {
        switch (activeTab) {
            case 'ALL':
                return allHasMore;
            case 'MUST':
                return mustHasMore;
            case 'FOCUS':
                return focusHasMore;
            default:
                return false;
        }
    }, [activeTab, allHasMore, mustHasMore, focusHasMore]);

    // ───────────────────────────────────────────────
    //  FlatList data
    // ───────────────────────────────────────────────

    const hasLoadedCurrent = useMemo(() => {
        switch (activeTab) {
            case 'ALL':
                return true;
            case 'MUST':
                return hasLoadedMust;
            case 'FOCUS':
                return hasLoadedFocus;
            case 'CROSS':
                return hasLoadedCross;
            default:
                return true;
        }
    }, [activeTab, hasLoadedMust, hasLoadedFocus, hasLoadedCross]);


    const listData: ListItem[] = useMemo(() => {
        const items: ListItem[] = [{ type: 'STICKY' }, { type: 'FILLER' }];

        if (isInitialSyncing) {
            items.push({ type: 'SYNCING' });
        } else if (
            hasLoadedCurrent && // ✅ prevents flicker
            currentParts.length === 0 &&
            !isLoadingCurrent
        ) {
            items.push({ type: 'NO_DATA' });
        } else {
            items.push(
                ...currentParts.map(
                    (p): ListItem => ({
                        type: 'PRODUCT',
                        id: p.id,
                    })
                )
            );
        }

        return items;
    }, [currentParts, isLoadingCurrent, isInitialSyncing]);

    // ───────────────────────────────────────────────
    //  Infinite scroll
    // ───────────────────────────────────────────────

    const onEndReached = useCallback(() => {
        if (isLoadingCurrent || !hasMoreCurrent) return;

        if (activeTab === 'ALL') loadAll();
        else if (activeTab === 'MUST') loadMust();
        else if (activeTab === 'FOCUS') loadFocus();
        // CROSS → no more loading
    }, [activeTab, isLoadingCurrent, hasMoreCurrent, loadAll, loadMust, loadFocus]);

    // ───────────────────────────────────────────────
    //  Wishlist periodic sync
    // ───────────────────────────────────────────────

    const syncWishlistToBackend = useCallback(async () => {
        if (isSyncingRef.current || wishlistItems.length === 0 || !retailer?.customerId) return;

        isSyncingRef.current = true;
        try {
            const pdseCode = getPdseCodeSync();
            const payload = {
                pdseCode,
                customerCode: customerId,
                action: 'ADD_ITEMS',
                skuIds: wishlistItems.map((item) => item.id),
            };

            await addWishList(payload).unwrap();
        } catch (err) {
            console.error('Wishlist sync failed', err);
        } finally {
            isSyncingRef.current = false;
        }
    }, [wishlistItems, retailer, customerId, addWishList]);

    useEffect(() => {
        const id = setInterval(syncWishlistToBackend, 30 * 60 * 1000);
        return () => clearInterval(id);
    }, [syncWishlistToBackend]);

    // ───────────────────────────────────────────────
    //  UI
    // ───────────────────────────────────────────────

    const [sortModalOpen, setSortModalOpen] = useState(false);
    const [filtersModalOpen, setFiltersModalOpen] = useState(false);

    const handleRemoveFilter = useCallback((key: string, value: string) => {
        setFilters((prev) => {
            const existing = prev[key] || [];
            const updated = existing.filter((v) => v !== value);
            const newFilters = { ...prev };
            if (updated.length === 0) {
                delete newFilters[key];
            } else {
                newFilters[key] = updated;
            }
            return newFilters;
        });
    }, []);

    const listHeader = useMemo(
        () => (
            <View style={{ width: '100%' }}>
                <HeaderSection
                    onFocus={() =>
                        router.push({
                            pathname: '/pdse/(stack)/take-order/search-products/search-products-screen',
                            params: {},
                        })
                    }
                />
                {proposedOrderData && (
                    <ProposedOrderCard data={proposedOrderData} isLoading={isProposedOrderLoading} />
                )}
                <RecommendationsSection />
            </View>
        ),
        [proposedOrderData, isProposedOrderLoading]
    );

    const renderFooter = useMemo(() => {
        return (
            isLoadingCurrent ? (
                <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#000" />
                </View>
            ) : (
                <View style={{ paddingBottom: cartCount > 0 ? 80 : 40 }} />
            )
        );
    }, [isLoadingCurrent, cartCount]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F6F8FA' }}>
            <FlatList
                data={listData}
                numColumns={2}
                stickyHeaderIndices={[1]}
                keyExtractor={(item, index) =>
                    item.type === 'PRODUCT' ? item.id : `${item.type}-${index}`
                }
                onEndReached={onEndReached}
                onEndReachedThreshold={0.5}
                ListHeaderComponent={listHeader}
                ListFooterComponent={renderFooter}
                renderItem={({ item }) => {
                    if (item.type === 'STICKY') {
                        return (
                            <View style={{ backgroundColor: '#F6F8FA', width: '100%' }}>
                                <ProductsStickyHeader
                                    activeTab={activeTab}
                                    onTabChange={setActiveTab}
                                    onSortPress={() => setSortModalOpen(true)}
                                    onFilterPress={() => setFiltersModalOpen(true)}
                                    filters={filters}
                                    onRemoveFilter={handleRemoveFilter}
                                />
                            </View>
                        );
                    }

                    if (item.type === 'FILLER') return <View />;

                    if (item.type === 'NO_DATA') {
                        return (
                            <View
                                style={{
                                    width: '100%',
                                    alignItems: 'center',
                                    marginTop: 60,
                                    paddingBottom: 40,
                                }}
                            >
                                <Text style={{ fontSize: 16, color: '#6B7280', fontWeight: '500' }}>
                                    No products found
                                </Text>
                            </View>
                        );
                    }

                    if (item.type === 'SYNCING') {
                        return (
                            <View
                                style={{
                                    width: '100%',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginTop: 60,
                                    paddingBottom: 40,
                                }}
                            >
                                <ActivityIndicator size="large" color="#000" />
                                <Text style={{ fontSize: 16, color: '#6B7280', fontWeight: '500', marginTop: 12 }}>
                                    Syncing products...
                                </Text>
                            </View>
                        );
                    }

                    const product = currentParts.find((p) => p.id === item.id);
                    if (!product) return null;

                    return (
                        <View style={{ flex: 1, maxWidth: '50%', padding: 6 }}>
                            <ProductCard item={product} isOrdered={orderedSkus.has(product.sku_external_id)} />
                        </View>
                    );
                }}
                contentContainerStyle={{ paddingBottom: cartCount > 0 ? 80 : 40 }}
            />

            <SortModal
                visible={sortModalOpen}
                selected={sortBy as any}
                onClose={() => setSortModalOpen(false)}
                onApply={(val) => {
                    setSortBy(val);
                    setSortModalOpen(false);
                }}
            />

            <FiltersModal
                visible={filtersModalOpen}
                initialFilters={filters}
                optionsMap={{ category_name: [], brand: [], vehicle_model: [], modelCC: [], modelYear: [], alias: [], bs6: [] }}
                onClose={() => setFiltersModalOpen(false)}
                onApply={(applied) => {
                    setFilters(applied);
                    setFiltersModalOpen(false);
                }}
            />

            <CartBottomSheet
                isVisible={isCartSheetVisible}
                onClose={() => setIsCartSheetVisible(false)}
                cartItems={cartItems}
                totalAmount={totalAmount}
                totalUnits={totalUnits}
            />

            <CartSummaryBar
                onOpenSheet={() => setIsCartSheetVisible(true)}
                cartCount={cartCount}
                totalUnits={totalUnits}
                totalAmount={totalAmount}
            />
        </SafeAreaView>
    );
}