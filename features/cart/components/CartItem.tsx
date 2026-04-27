//CartItem.tsx
import { updateCartQuantity } from '@/db/cartRepo';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

interface CartItemProps {
  item: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    sku_external_id?: string;
    imageUrl?: string;
    unit?: string;
    uom?: string;
  };
}

export default function CartItem({ item }: Readonly<CartItemProps>) {
  const retailer = useSelector(selectCurrentRetailer);
  const customerId = retailer?.customerId;
  const pdse: string | null = getPdseCodeSync() ?? null;
  const [localQuantity, setLocalQuantity] = useState(item.quantity.toString());

  // Sync local input when prop changes
  useEffect(() => {
    setLocalQuantity(item.quantity.toString());
  }, [item.quantity]);

  useEffect(() => {
    const handler = setTimeout(() => {
      const val = Number.parseInt(localQuantity, 10) || 0;
      if (val !== item.quantity) {
        updateCartQuantity(pdse!, customerId!, item.sku_external_id ?? '', val);
      }
    }, 600);

    return () => clearTimeout(handler);
  }, [localQuantity, pdse, customerId, item.sku_external_id, item.quantity]);

  if (!customerId) return null;

  const getIncrementStep = () => {
    if ((item as any)?.altUom1) {
      const match = (item as any).altUom1.match(/\d+/);
      if (match) {
        return Number.parseInt(match[0], 10);
      }
    }
    return 1;
  };

  const handleIncrement = () => {
    const step = getIncrementStep();
    const newVal = item.quantity + step;
    setLocalQuantity(newVal.toString());
  };

  const handleDecrement = () => {
    const step = getIncrementStep();
    if (item.quantity > step) {
      setLocalQuantity((item.quantity - step).toString());
    } else {
      updateCartQuantity(pdse!, customerId, item.sku_external_id ?? '', 0); // removes item
    }
  };

  // NOSONAR (Sonar)
  // eslint-disable-next-line sonarjs/prefer-string-replace-all
  const cleanName = item.name?.replace(/["']/g, "");

  return (
    <View style={styles.container}>
      {/* Image Section */}
      <View style={styles.imageContainer}>
        <Image
          source={require('@/assets/images/box2.png')}
          style={{ width: 40, height: 40 }}
          resizeMode="contain"
        />
      </View>

      {/* Details Section */}
      <View style={styles.detailsContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.title} numberOfLines={2}>
            {cleanName}
          </Text>
        </View>

        <Text style={styles.sku}>SKU {item.sku_external_id ?? 'N/A'}</Text>

        <View style={styles.priceRow}>
          <View>
            <Text style={styles.price}>₹{item.price.toFixed(2)}</Text>
            {item?.uom && <Text style={styles.perUnit}>₹{item.price.toFixed(2)}/{item.uom}</Text>}
          </View>

          {/* Quantity Controls */}
          <View style={styles.quantityControl}>
            <TouchableOpacity onPress={handleDecrement} style={styles.qtyBtn}>
              <Feather name="minus" size={16} color="#6B7280" />
            </TouchableOpacity>
            <TextInput
              value={localQuantity}
              onChangeText={setLocalQuantity}
              keyboardType="numeric"
              style={styles.qtyInput}
              maxLength={3}
            />
            <TouchableOpacity onPress={handleIncrement} style={styles.qtyBtn}>
              <Feather name="plus" size={16} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  imageContainer: {
    width: 64,
    height: 64,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailsContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  sku: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  perUnit: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  quantityControl: {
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
  qtyInput: {
    width: 40,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E5E7EB',
    height: '100%',
    padding: 0,
  },
});
