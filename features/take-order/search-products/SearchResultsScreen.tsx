import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGetCartQuery } from '@/services/cart.api';
import CartSummaryBar from '../components/CartSummaryBar';
import SortModal from '../components/filters/SortModal';
import { useProductFilters } from '../components/filters/useProductFilters';
import ProductCard from '../components/products/ProductCard';

import { appEvents } from '@/db/cartEvents';
import { getCartForCustomer, getCartItemCount, getCartTotalAmount, getCartTotalUnits } from '@/db/cartRepo';
import { getParts, getPartsByCategoryPaginated, Part, searchPartsPaginated } from '@/db/partsRepo';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { useSelector } from 'react-redux';
import CartBottomSheet from '../components/CartBottomSheet';
import FiltersModal from '../components/filters/FiltersModal';
import { PRODUCTS } from '../data';
import { SellType } from '../types';
import NoProductFound from './components/NoProductFound';
import SearchProductsStickyHeader from './SearchProductsStickyHeader';

type ListItem =
  | { type: 'STICKY' }
  | { type: 'FILLER' }
  | { type: 'PRODUCT'; id: string };

export default function SearchResultsScreen() {
  const params = useLocalSearchParams();
  const { data: cartData } = useGetCartQuery();
  const [activeTab, setActiveTab] = useState<SellType>('ALL');
  const [sortModalOpen, setSortModalOpen] = useState(false);
  const [filtersModalOpen, setFiltersModalOpen] = useState(false);
  const {
    visibleProducts,
    sortBy,
    setSortBy,
    filters,
    setFilters,
  } = useProductFilters(tabFilteredProducts);

  const PAGE_SIZE = 20;

  const [products, setProducts] = useState<Part[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const loadingRef = useRef(false);

  const retailer = useSelector(selectCurrentRetailer);
  const currentCustomerId = retailer?.customerId;

  const [cartCount, setCartCount] = useState(0);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [totalUnits, setTotalUnits] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [isCartSheetVisible, setIsCartSheetVisible] = useState(false);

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

    refreshCart();
    appEvents.on("cart-changed", refreshCart);
    return () => {
      appEvents.off("cart-changed", refreshCart);
    };
  }, [currentCustomerId]);

  const searchText =
    typeof params.q === 'string' ? params.q : '';

  // We treat categoryId as the category name (string)
  const category =
    typeof params.categoryId === 'string' ? params.categoryId : null;

  const categoryName =
    typeof params.categoryName === 'string'
      ? params.categoryName
      : category || ''; // fallback


  const loadProducts = () => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;

    let data: Part[] = [];

    if (category) {
      data = getPartsByCategoryPaginated(
        category,               // ← now passing the name
        PAGE_SIZE,
        page * PAGE_SIZE
      );
    } else if (searchText) {
      data = searchPartsPaginated(
        searchText,
        PAGE_SIZE,
        page * PAGE_SIZE
      );
    } else {
      data = getParts(PAGE_SIZE, page * PAGE_SIZE);
    }

    setProducts((prev) => [...prev, ...data]);
    setPage((prev) => prev + 1);
    setHasMore(data.length === PAGE_SIZE);

    loadingRef.current = false;
  };


  useEffect(() => {
    setProducts([]);
    setPage(0);
    setHasMore(true);
    loadingRef.current = false;
    loadProducts();
  }, [searchText, category]);




  const searchFilteredProducts = useMemo(() => {
    if (!searchText) return PRODUCTS;

    const q = searchText.toLowerCase();

    return PRODUCTS.filter((p) =>
      p.title.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.partGroup?.toLowerCase().includes(q) ||
      p.subPartGroup?.toLowerCase().includes(q)
    );
  }, [searchText]);

  const tabFilteredProducts = useMemo(() => {
    if (activeTab === 'ALL') return searchFilteredProducts;
    return searchFilteredProducts.filter(
      (p) => p.sellType === activeTab
    );
  }, [searchFilteredProducts, activeTab]);


  const optionsMap = useMemo(() => {
    const map: Record<string, string[]> = {
      partGroup: [],
      subPartGroup: [],
      modelName: [],
      modelCC: [],
      modelYear: [],
    };

    tabFilteredProducts.forEach((p) => {
      if (p.partGroup && !map.partGroup.includes(p.partGroup))
        map.partGroup.push(p.partGroup);

      if (p.subPartGroup && !map.subPartGroup.includes(p.subPartGroup))
        map.subPartGroup.push(p.subPartGroup);

      if (p.modelName && !map.modelName.includes(p.modelName))
        map.modelName.push(p.modelName);

      if (p.modelCC && !map.modelCC.includes(p.modelCC))
        map.modelCC.push(p.modelCC);

      if (p.modelYear && !map.modelYear.includes(p.modelYear))
        map.modelYear.push(p.modelYear);
    });

    return map;
  }, [tabFilteredProducts]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F6F8FA' }}>
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />

      <FlatList
        data={products}
        numColumns={2}
        keyExtractor={(item) => item.id}
        onEndReached={loadProducts}
        onEndReachedThreshold={0.6}
        stickyHeaderIndices={[0]}
        ListHeaderComponent={
          <View>
            <SearchProductsStickyHeader
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onSortPress={() => setSortModalOpen(true)}
              onFilterPress={() => setFiltersModalOpen(true)}
              searchedText={searchText || categoryName || 'All Products'}
            />
          </View>
        }
        renderItem={({ item }) => (
          <View style={{ flex: 1, maxWidth: '50%', padding: 6 }}>
            <ProductCard item={item} />
          </View>
        )}
        ListEmptyComponent={
          <NoProductFound searchText={searchText || categoryName} />
        }
        ListFooterComponent={
          hasMore ? (
            <View style={{ padding: 16 }}>
              <Text style={{ textAlign: 'center' }}>Loading…</Text>
            </View>
          ) : null
        }
        contentContainerStyle={{
          paddingBottom: cartCount > 0 ? 64 : 24,
        }}
      />

      {/* SORT */}
      <SortModal
        visible={sortModalOpen}
        selected={sortBy}
        onClose={() => setSortModalOpen(false)}
        onApply={(val) => {
          setSortBy(val);
          setSortModalOpen(false);
        }}
      />

      {/* FILTER */}
      <FiltersModal
        visible={filtersModalOpen}
        optionsMap={optionsMap}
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
