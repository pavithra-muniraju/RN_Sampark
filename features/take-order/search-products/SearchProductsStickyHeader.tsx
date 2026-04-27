import { useGetCartQuery } from '@/services/cart.api';
import { useGetWishlistQuery } from '@/services/wishlist.api';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import FilterBar from '../components/filters/FilterBar';
import ProductTabs from '../components/products/ProductTabs';
import { SellType } from '../types';

export default function SearchProductsStickyHeader({
    activeTab,
    onTabChange,
    onSortPress,
    onFilterPress,
    searchedText,
}: {
    activeTab: SellType;
    onTabChange: (val: SellType) => void;
    onSortPress: () => void;
    onFilterPress: () => void;
    searchedText: string;
}) {
    const [searchText, setSearchText] = React.useState(searchedText);
    const { data: cartData } = useGetCartQuery();
    const { data: wishlistData } = useGetWishlistQuery();
    const cartItemsCount = cartData?.items?.length || 0;
    const wishListItemsCount = wishlistData?.length || 0;
    return (
        <View
            style={{
                backgroundColor: '#F6F8FA',
                paddingBottom: 8,
                borderBottomWidth: 1,
                borderColor: '#E5E7EB',
            }}
        >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
                <TouchableOpacity onPress={() => router.back()} style={{ marginHorizontal: 8 }}>
                    <Ionicons name="arrow-back" size={24} color="#111" />
                </TouchableOpacity>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                    <TextInput
                        placeholder="Search products"
                        value={searchText}
                        onChangeText={setSearchText}
                        style={{
                            flex: 1,
                            height: 44,
                            borderWidth: 1,
                            borderColor: '#E5E7EB',
                            borderRadius: 12,
                            paddingHorizontal: 12,
                        }}
                    />
                    <View style={styles.actionsContainer}>
                        <TouchableOpacity onPress={() => router.push('/pdse/(stack)/wishlist/wishlist-screen')} style={styles.iconWrapper}>
                            <Ionicons name="heart-outline" size={24} color="#000" />
                            {wishListItemsCount > 0 && <View style={styles.badge}>
                                <Text style={styles.badgeText}>{wishListItemsCount}</Text>
                            </View>}
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => router.push('/pdse/(stack)/cart/cart-screen')}
                            style={styles.iconWrapper}
                        >
                            <Ionicons
                                name="folder-outline"
                                size={24}
                                color="#000"
                            />
                            {cartItemsCount > 0 && (
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>
                                        {cartItemsCount}
                                    </Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Filters */}
            <FilterBar onSortPress={onSortPress} onFilterPress={onFilterPress} />

            {/* Tabs */}
            <ProductTabs active={activeTab} onChange={onTabChange} />
        </View>
    );
}
const styles = StyleSheet.create({
    actionsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 16,
    },
    iconWrapper: {
        position: 'relative',
        marginLeft: 16,
    },
    badge: {
        position: 'absolute',
        top: -6,
        right: -6,
        backgroundColor: '#EF4444',
        borderRadius: 10,
        minWidth: 16,
        height: 16,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 2,
        borderWidth: 1.5,
        borderColor: '#E1EBF5',
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '700',
    },
});