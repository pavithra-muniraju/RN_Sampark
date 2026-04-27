import { appEvents } from '@/db/cartEvents'; // ← import your event emitter
import { addToCart, getCartItem, updateCartQty, updateCartQuantity } from '@/db/cartRepo';
import { Part } from '@/db/partsRepo';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

interface ProductInfoHeaderProps {
  product: Part;
}

export default function ProductInfoHeader({ product }: Readonly<ProductInfoHeaderProps>) {
  const retailer = useSelector(selectCurrentRetailer);
  const customerId = retailer?.customerId;


  // Local state for quantity + refresh trigger
  const [quantity, setQuantity] = useState(0);
  const [localQuantity, setLocalQuantity] = useState('0');

  // Initial load + realtime listener
  useEffect(() => {
    if (!customerId) return;
    const pdse = getPdseCodeSync() || "";
    const refreshQuantity = () => {
      const cartItem = getCartItem(pdse, customerId, product.sku_external_id);
      const newQty = cartItem?.quantity || 0;
      setQuantity(newQty);
      setLocalQuantity(newQty.toString());
    };

    refreshQuantity(); // Load on mount

    appEvents.on('cart-changed', (changedCustomerId?: string) => {
      if (!changedCustomerId || changedCustomerId === customerId) {
        refreshQuantity(); // Re-read from DB on any cart change
      }
    });
  }, [customerId, product.sku_external_id]);

  // Debounced update to DB when user types in input
  useEffect(() => {
    if (!customerId) return;
    const pdse = getPdseCodeSync() || "";
    const handler = setTimeout(() => {
      const val = Number.parseInt(localQuantity, 10) || 0;
      if (val !== quantity) {
        updateCartQuantity(pdse, customerId, product.sku_external_id, val);
        // Event is emitted inside updateCartQuantity — no need to emit here
      }
    }, 600);

    return () => clearTimeout(handler);
  }, [localQuantity, customerId, product.sku_external_id, quantity]);

  const handleManualChange = (text: string) => {
    if (text === '' || /^\d+$/.test(text)) {
      setLocalQuantity(text);
    }
  };

  const handleBlur = () => {
    if (localQuantity === '' || Number.isNaN(Number.parseInt(localQuantity, 10))) {
      setLocalQuantity(quantity.toString());
    }
  };

  const getIncrementStep = () => {
    if (product?.altUom1) {
      const regex = /\d+/;
      const match = regex.exec(product.altUom1);

      if (match) {
        return Number.parseInt(match[0], 10);
      }
    }
    return 1;
  };

  const handleIncrement = () => {
    const pdse = getPdseCodeSync() || "";
    const step = getIncrementStep();
    if (!customerId) return; // Safety check
    if (quantity === 0) {
      addToCart(pdse, customerId, product.sku_external_id, step, product.price);
      return;
    }
    updateCartQty(pdse, customerId, product.sku_external_id, quantity + step);
    // Event emitted inside updateCartQuantity
  };

  const handleDecrement = () => {
    const pdse = getPdseCodeSync() || "";
    const step = getIncrementStep();
    if (!customerId) return; // Safety check
    updateCartQuantity(pdse, customerId, product.sku_external_id, Math.max(0, quantity - step));
    // Event emitted inside updateCartQuantity
  };

  if (!customerId) {
    // Safety fallback – shouldn't happen if navigation is guarded
    return '';
  }

  //NOSONAR
  // eslint-disable-next-line sonarjs/prefer-string-replace-all
  const productName = product?.name.replace(/"/g, "")


  return (
    <View style={styles.container}>
      {/* Tags Row */}
      <View style={styles.tagsRow}>
        {product?.badge && (
          <View style={[styles.tag, { backgroundColor: '#FFEDD5' }]}>
            <Text style={[styles.tagText, { color: '#9A3412' }]}>{product.badge}</Text>
          </View>
        )}
        {product?.msl && (
          <View style={[styles.tag, { backgroundColor: '#F3F4F6' }]}>
            <Text style={[styles.tagText, { color: '#374151' }]}>{product.msl}</Text>
          </View>
        )}
        {product?.lastOrder && (
          <Text style={styles.lastOrderText}>
            Last order: {product.lastOrder}
          </Text>
        )}
      </View>

      {/* Title & SKU */}
      {product?.name.length > 0 && <Text style={styles.title}>{productName}</Text>}
      <View style={styles.skuRow}>
        <Text style={styles.skuText}>SKU : {product?.sku_external_id}</Text>
        {product?.altUom1 && <View style={styles.verticalDivider} />}
        <Text style={styles.skuText}>{product?.altUom1}</Text>
      </View>

      {/* Price & Quantity */}
      <View style={styles.priceRow}>
        <Text style={styles.price}>
          ₹{product.price.toLocaleString('en-IN')}
          <Text style={styles.perPc}>/pc</Text>
        </Text>

        <View style={styles.qtyContainer}>
          <TouchableOpacity onPress={handleDecrement} style={styles.qtyBtn}>
            <Feather name="minus" size={16} color={quantity > 0 ? "#111827" : "#D1D5DB"} />
          </TouchableOpacity>

          <TextInput
            style={styles.qtyInput}
            value={localQuantity}
            onChangeText={handleManualChange}
            onBlur={handleBlur}
            keyboardType="numeric"
            maxLength={3}
            selectTextOnFocus
          />

          <TouchableOpacity onPress={handleIncrement} style={styles.qtyBtn}>
            <Feather name="plus" size={16} color="#111827" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    // backgroundColor: '#fff',
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
  },
  lastOrderText: {
    fontSize: 10,
    color: '#22C55E', // Green
    marginLeft: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  skuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  skuText: {
    fontSize: 12,
    color: '#6B7280',
  },
  verticalDivider: {
    width: 1,
    height: 12,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 8,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  perPc: {
    fontSize: 14,
    fontWeight: '400',
    color: '#6B7280',
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    height: 40,
  },
  qtyBtn: {
    paddingHorizontal: 12,
    height: '100%',
    justifyContent: 'center',
  },
  qtyInput: {
    width: 40,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
});