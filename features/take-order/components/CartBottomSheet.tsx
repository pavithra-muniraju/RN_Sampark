// CartBottomSheet.tsx
import appTheme from '@/constants/theme';
import { appEvents } from '@/db/cartEvents';
import { clearCartForCustomer, updateCartQuantity } from '@/db/cartRepo';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';


type CartItemType = {
  sku_external_id: string;
  quantity: number;
  price: number | null;
  name: string | null;
  uom: string | null;
};

type Props = {
  isVisible: boolean;
  onClose: () => void;
  cartItems: CartItemType[];
  totalAmount: number;
  totalUnits: number;
};

const BottomSheetItem = ({ item }: { item: CartItemType }) => {
  const retailer = useSelector(selectCurrentRetailer);
  const customerId = retailer?.customerId;
  const pdse: string | null = getPdseCodeSync() || null;

  if (!customerId || !item.sku_external_id) {
    return null; // safety fallback
  }

  const getIncrementStep = () => {
    if ((item as any)?.altUom1) {
      const match = (item as any).altUom1.match(/\d+/);
      if (match) {
        return parseInt(match[0], 10);
      }
    }
    return 1;
  };

  const handleIncrement = () => {
    const step = getIncrementStep();
    updateCartQuantity(pdse!, customerId, item.sku_external_id, item.quantity + step);
    appEvents.emit('cart-changed', customerId); // trigger realtime update everywhere
  };

  const handleDecrement = () => {
    const step = getIncrementStep();
    updateCartQuantity(pdse!, customerId, item.sku_external_id, item.quantity - step);
    appEvents.emit('cart-changed', customerId);
  };

  return (
    <View style={styles.itemRow}>
      {/* Image */}
      <View style={styles.imageBox}>
        <Image
          source={require('@/assets/images/box2.png')}
          style={{ width: 32, height: 32 }}
          resizeMode="contain"
        />
      </View>

      {/* Details */}
      <View style={{ flex: 1, marginRight: 8 }}>
        <Text style={styles.itemTitle} numberOfLines={1}>
          {item?.name?.replace(/"/g, "") || ''}
        </Text>
        <Text style={styles.itemSku}>SKU {item.sku_external_id || '-'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
          <Text style={styles.itemPrice}>
            ₹{(item.price ?? 0).toLocaleString('en-IN')}
          </Text>
          {item?.uom && <Text style={styles.itemUnit}> /{item.uom}</Text>}
        </View>
      </View>

      {/* Controls */}
      <View style={styles.qtyControl}>
        <TouchableOpacity onPress={handleDecrement} style={styles.qtyBtn}>
          <Feather name="minus" size={14} color="#6B7280" />
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity onPress={handleIncrement} style={styles.qtyBtn}>
          <Feather name="plus" size={14} color="#6B7280" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function CartBottomSheet({
  isVisible,
  onClose,
  cartItems = [],
  totalAmount,
  totalUnits,
}: Readonly<Props>) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const retailer = useSelector(selectCurrentRetailer);
  const customerId = retailer?.customerId;
  const pdse: string | null = getPdseCodeSync() || null;
  const insets = useSafeAreaInsets();
  // Use passed props (already fresh from SQLite + event sync)
  const filteredItems = cartItems.filter(item =>
    (item?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item?.sku_external_id || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleGoToCart = () => {
    onClose();
    router.push('/pdse/(stack)/cart/cart-screen');
  };

  const renderNoItemView = () => {
    return (
      (
        <View style={{ alignItems: 'center', marginTop: 50 }}>
          <Text style={{ fontSize: 16, color: '#6B7280', fontWeight: '500' }}>
            No items in cart
          </Text>
        </View>
      )
    )
  }

  const renderHeaderView = () => {
    return (
      (
        <TouchableOpacity style={{ paddingBottom: 12, alignSelf: 'flex-end' }} onPress={() => clearCartForCustomer(pdse!, customerId!)}>
          <Text style={ styles.clearAllText }>
            {filteredItems.length >= 1 ? 'Clear all' : ''}
          </Text>
        </TouchableOpacity>
      )
    )
  }

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => {
        if (!isVisible) return;
        onClose();
      }}
      // onSwipeComplete={onClose}
      // swipeDirection={['down']}
      style={styles.modal}
      propagateSwipe
      useNativeDriver
      useNativeDriverForBackdrop
      hideModalContentWhileAnimating
      backdropTransitionOutTiming={1}
      animationIn={'fadeIn'}
      animationOut={'fadeOut'}
      backdropOpacity={0}
    >
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, paddingHorizontal: 16 }}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={styles.headerIcon}>
                <Image
                  source={require('@/assets/images/box2.png')}
                  style={{ width: 24, height: 24 }}
                  resizeMode="contain"
                />
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.headerTitle}>
                  {cartItems.length} {cartItems.length === 1 ? 'SKU' : 'SKUs'} Added
                </Text>
                <Text style={styles.headerSubtitle}>{totalUnits} Units</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View style={styles.searchContainer}>
            <Feather name="search" size={20} color="#9CA3AF" style={{ marginRight: 8 }} />
            <TextInput
              placeholder="Search by product name or SKU"
              placeholderTextColor="#9CA3AF"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* List */}
          <FlatList
            data={filteredItems}
            keyExtractor={(item) => item.sku_external_id}
            renderItem={({ item }) => <BottomSheetItem item={item} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
            style={{ flex: 1 }}
            ListEmptyComponent={() => renderNoItemView()}
            stickyHeaderHiddenOnScroll={false}
            ListHeaderComponent={() => renderHeaderView()}
          />

          {/* Footer */}
          <View style={[styles.footer, { bottom: Platform.OS === 'ios' ? 0 : insets.bottom }]}>
            <View>
              <Text style={styles.totalAmount}>
                ₹{totalAmount.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.totalLabel}>Total Amount</Text>
            </View>
            <TouchableOpacity style={styles.goToCartBtn} onPress={handleGoToCart}>
              <Text style={styles.goToCartText}>Go To Cart</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '75%',
    paddingTop: 24,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#E8F2FF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  closeBtn: {
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    alignItems: 'center',
  },
  imageBox: {
    width: 48,
    height: 48,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  itemSku: {
    fontSize: 12,
    color: '#6B7280',
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  itemUnit: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    height: 32,
  },
  qtyBtn: {
    width: 32,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 24,
    textAlign: 'center',
  },
  footer: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  totalLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  goToCartBtn: {
    backgroundColor: '#1C1C1E',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  goToCartText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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