import { appEvents } from '@/db/cartEvents';
import { getCartItemCount } from '@/db/cartRepo';
import { useAppSelector } from '@/hooks';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { useGetWishlistQuery } from '@/services/wishlist.api';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

export default function Header() {
  const retailer = useSelector(selectCurrentRetailer);
  const customerId = retailer?.customerId;

  const [cartCount, setCartCount] = useState(0);

  // Wishlist count (unchanged)
  const { data: wishlistData } = useGetWishlistQuery();
  const wishListItemsCount = wishlistData?.length || 0;
  const user = useAppSelector((state) => state.auth?.user);
  const userCode = user?.user_code ?? ''

  useEffect(() => {
    if (!customerId) {
      setCartCount(0);
      return;
    }

    // 1. Load initial count immediately
    const initialCount = getCartItemCount(userCode, customerId);
    setCartCount(initialCount);

    // 2. Listen for future changes
    const handleCartChange = (changedCustomerId?: string) => {
      if (!changedCustomerId || changedCustomerId === customerId) {
        const newCount = getCartItemCount(userCode, customerId);
        setCartCount(newCount);
      }
    };

    appEvents.on('cart-changed', handleCartChange);

    // Cleanup
    return () => {
      appEvents.off('cart-changed', handleCartChange);
    };
  }, [customerId, userCode]); // Re-run if customer changes

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} />
      </TouchableOpacity>

      <Text style={styles.title}>Take Order</Text>

      <View style={styles.actionsContainer}>
        <TouchableOpacity onPress={() => router.push('/pdse/(stack)/wishlist/wishlist-screen')} style={styles.iconWrapper}>
          <Ionicons name="heart-outline" size={24} color="#000" />
          {wishListItemsCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{wishListItemsCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push('/pdse/(stack)/cart/cart-screen')}
          style={styles.iconWrapper}
        >
          <Ionicons name="folder-outline" size={24} color="#000" />
          {cartCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

// styles remain unchanged

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
        marginLeft: 12,
    },
    actionsContainer: {
        marginLeft: 'auto',
        flexDirection: 'row',
        alignItems: 'center',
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
