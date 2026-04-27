//CartSummaryBar.tsx
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

type Props = {
  onOpenSheet: () => void;
  cartCount: number;
  totalUnits: number;
  totalAmount: number;
};

function CartSummaryBar({
  onOpenSheet,
  cartCount,
  totalUnits,
  totalAmount,
}: Props) {
  const retailer = useSelector(selectCurrentRetailer);
  const customerId = retailer?.customerId;
  const insets = useSafeAreaInsets();

  if (!customerId) return null;
  if (cartCount === 0) return null;

  return (
    <View style={[styles.floatingContainer, { bottom: Platform.OS === 'ios' ? 0 : insets.bottom }]}>
      <View style={styles.darkContent}>
        <View style={styles.leftSection}>
          <View style={styles.iconContainer}>
            <Image
              source={require('@/assets/images/box2.png')}
              style={{ width: 24, height: 24 }}
              resizeMode="contain"
            />
          </View>

          <TouchableOpacity style={{ marginLeft: 12 }} onPress={onOpenSheet}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.darkMainText}>
                {cartCount} {cartCount === 1 ? 'item' : 'items'} added
              </Text>
              <Feather name="chevron-up" size={16} color="#fff" style={{ marginLeft: 4 }} />
            </View>
            <Text style={styles.darkSubText}>
              {totalUnits} units • ₹{Number(totalAmount || 0).toFixed(2)}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.whiteButton}
          onPress={() => router.push('/pdse/(stack)/cart/cart-screen')}
        >
          <Text style={styles.whiteButtonText}>Go To Cart</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default CartSummaryBar;

// Keep your existing styles (they're already perfect for dark floating bar)
const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
  },
  darkContent: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#E8F2FF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  darkMainText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  darkSubText: {
    color: '#9CA3AF',
    fontSize: 13,
    marginTop: 2,
  },
  whiteButton: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  whiteButtonText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
});