import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGetWishlistQuery } from '@/services/wishlist.api';
import ProductCard from '../take-order/components/products/ProductCard';

export default function WishlistScreen() {

     const { data: wishlistItems } = useGetWishlistQuery();
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F6F8FA' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' }}>
                <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16 }}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={{ fontSize: 20, fontWeight: '600' }}>Wishlist</Text>
            </View>

            <FlatList
                data={wishlistItems || []}
                numColumns={2}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 8 }}
                renderItem={({ item }) => (
                    <View style={{ flex: 1, maxWidth: '50%', padding: 6 }}>
                        <ProductCard item={item} />
                    </View>
                )}
                ListEmptyComponent={
                    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 }}>
                        <Ionicons name="heart-outline" size={64} color="#D1D5DB" />
                        <Text style={{ fontSize: 18, color: '#6B7280', marginTop: 16 }}>Your wishlist is empty</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}
