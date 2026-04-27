import { appEvents } from '@/db/cartEvents';
import { addToCart, getCartItem, updateCartQuantity } from '@/db/cartRepo';
import { Part } from '@/db/partsRepo';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { useAddToWishlistMutation, useGetWishlistQuery, useRemoveFromWishlistMutation } from '@/services/wishlist.api';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

export default function ProductCard({
  item,
  proposedQuantity,
  disableAutoSync = false,
  isOrdered = false,
  onQuantityChange
}: Readonly<{
  item: Part;
  proposedQuantity?: number;
  disableAutoSync?: boolean;
  isOrdered?: boolean;
  onQuantityChange?: (qty: number) => void;
}>) {
  const router = useRouter();
  const retailer = useSelector(selectCurrentRetailer);
  const customerId = retailer?.customerId;

  const { data: wishlistItems } = useGetWishlistQuery();
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();

  const isInWishlist = wishlistItems?.some(w => w.id === item.id);

  const handleWishlistToggle = () => {
    if (isInWishlist) {
      removeFromWishlist(item.id);
    } else {
      addToWishlist(item);
    }
  };

  // Cart logic (SQLite)
  const pdse = getPdseCodeSync() || "";
  // Fallback to empty string or handle error if PDSE is null? 
  // Ideally user is logged in if they are here. 'pdse' is required by DB.

  let cartItem;

  if (customerId) {
    cartItem = getCartItem(pdse, customerId, item.sku_external_id);
  }
  const quantity = cartItem?.quantity || 0;

  // Initialize with proposedQuantity if not in cart
  // If autoSync is disabled, we prioritize proposed quantity as we are in "proposal" mode
  // But if the user already has it in cart, maybe we should show that?
  // The requirement is "proposed order", so let's stick to proposed quantity if provided and disableAutoSync is true.
  // Actually, if disableAutoSync is true, we act as a "dumb" component regarding DB reads for init if proposed is there.

  const initialQty = disableAutoSync && proposedQuantity !== undefined
    ? proposedQuantity
    : (quantity > 0 ? quantity : (proposedQuantity || 0));

  const [localQuantity, setLocalQuantity] = useState(initialQty.toString());

  useEffect(() => {
    // Sync local quantity with cart whenever database quantity changes
    if (!disableAutoSync) {
      setLocalQuantity(quantity.toString());
    }
  }, [quantity, disableAutoSync]);

  useEffect(() => {
    if (disableAutoSync) return;

    const handler = setTimeout(() => {
      const val = Number.parseInt(localQuantity, 10) || 0;
      if (customerId) {
        if (val !== quantity) {
          if (quantity === 0 && val > 0) {
            addToCart(pdse, customerId, item.sku_external_id, val, item.price);
          } else {
            updateCartQuantity(pdse, customerId, item.sku_external_id, val);
          }
        }
      }
    }, 600);

    return () => clearTimeout(handler);
  }, [localQuantity, customerId, item.sku_external_id, quantity, pdse, disableAutoSync]);

  // ProductCard.tsx (add this useEffect)
  useEffect(() => {
    if (disableAutoSync || !customerId) return;

    const handleCartChange = (changedCustomerId?: string) => {
      if (!changedCustomerId || changedCustomerId === customerId) {
        // Re-read from DB
        const updatedItem = getCartItem(pdse, customerId, item.sku_external_id);
        const updatedQty = updatedItem?.quantity || 0;
        setLocalQuantity(updatedQty.toString());
      }
    };

    appEvents.on('cart-changed', handleCartChange);
    return () => appEvents.off('cart-changed', handleCartChange);
  }, [customerId, item.sku_external_id, pdse, disableAutoSync]);


  if (!customerId) {
    // Safety: shouldn't happen, but prevent crashes
    return null;
  }

  const handleManualChange = (text: string) => {
    if (text === '' || /^\d+$/.test(text)) {
      setLocalQuantity(text);
      if (disableAutoSync && onQuantityChange) {
        const val = Number.parseInt(text, 10) || 0;
        //  trigger callback if valid number, or keep it loosely in sync?
        //  Best to trigger on blur or valid change? 
        //  Let's trigger on valid change to keep parent state fresh
        onQuantityChange(val);
      }
    }
  };

  const handleBlur = () => {
    if (localQuantity === '' || Number.isNaN(Number.parseInt(localQuantity, 10))) {
      const resetVal = disableAutoSync ? (proposedQuantity || 0) : quantity;
      setLocalQuantity(resetVal.toString());
      if (disableAutoSync && onQuantityChange) {
        onQuantityChange(resetVal);
      }
    }
  };

  const getIncrementStep = () => {
    if (item?.altUom1) {
      const match = item.altUom1.match(/\d+/);
      if (match) {
        return Number.parseInt(match[0], 10);
      }
    }
    return 1;
  };

  const handleAddToCart = () => {
    const step = getIncrementStep();
    setLocalQuantity(step.toString());
    if (disableAutoSync && onQuantityChange) {
      onQuantityChange(step);
    }
  };

  const handleIncrement = () => {
    const step = getIncrementStep();
    const currentVal = Number.parseInt(localQuantity, 10) || 0;
    const newVal = currentVal + step;
    setLocalQuantity(newVal.toString());
    if (disableAutoSync && onQuantityChange) {
      onQuantityChange(newVal);
    }
  };

  const handleDecrement = () => {
    const step = getIncrementStep();
    const currentVal = Number.parseInt(localQuantity, 10) || 0;
    if (currentVal > 0) {
      const newVal = Math.max(0, currentVal - step);
      setLocalQuantity(newVal.toString());
      if (disableAutoSync && onQuantityChange) {
        onQuantityChange(newVal);
      }
    }
  };

  const parsedLocalQty = Number.parseInt(localQuantity, 10) || 0;

  return (
    <>
      <TouchableOpacity
        onPress={() =>
          router.push({
            pathname: '/pdse/(stack)/take-order/product-details/product-details-screen',
            params: { sku_external_id: item.sku_external_id },
          })}
        style={{
          backgroundColor: '#fff',
          borderTopEndRadius: 16,
          borderTopStartRadius: 16,
          padding: 8,
          borderWidth: 1,
          borderColor: '#F7F7F7',
        }}
      >
        {(item?.msl || item.fsl) ? (
          <View
            style={{
              padding: 6,
              paddingHorizontal: 10,
              borderBottomRightRadius: 8,
              backgroundColor: isOrdered ? '#22C55E' : '#F97316',
              position: 'absolute',
              top: 8,
              left: 8,
              zIndex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4
            }}
          >
            {/* <Ionicons name="star" size={10} color="#EAB308" /> */}
            <Text style={{ fontSize: 10, fontWeight: '700', color: '#111' }}>{item?.msl || item.fsl}</Text>
          </View>
        ) : <></>}

        <View
          style={{
            height: 112,
            backgroundColor: '#F7F7F7',
            borderRadius: 10,
            marginBottom: 12,
            overflow: 'hidden'
          }}
        >
          {item?.productImagePath ? (
            <Image
              source={`https://uat-apim.heromotocorp.com/sampark/parts/${item.productImagePath}`}
              style={{ width: '100%', height: '100%' }}
              contentFit="contain"
            />
          )
            : <></>
          }
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text numberOfLines={1} style={{ fontWeight: '600', width: '85%', height: 24, fontSize: 14 }}>
            {item?.name?.replace(/"/g, "")}
          </Text>
          <TouchableOpacity onPress={handleWishlistToggle} hitSlop={10}>
            <Ionicons
              name={isInWishlist ? "heart" : "heart-outline"}
              size={20}
              color={isInWishlist ? "#EF4444" : "#9CA3AF"}
            />
          </TouchableOpacity>
        </View>

        <Text style={{ color: '#6B7280', fontSize: 12, marginTop: 2 }}>SKU : {item.sku_external_id}</Text>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 8,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ fontWeight: '700', fontSize: 16 }}>₹ {item.price}</Text>
            {item?.uom && <Text style={{ fontSize: 12, color: '#6B7280', marginLeft: 2 }}>/{item?.uom}</Text>}
          </View>
          {item?.altUom1 ? (
            <Text
              style={{
                color: '#6B7280',
                borderWidth: 1,
                borderColor: '#E5E7EB',
                borderRadius: 8,
                padding: 4,
                fontSize: 10
              }}
            >
              {item?.altUom1}
            </Text>
          ) : <></>}
        </View>
      </TouchableOpacity>

      {parsedLocalQty > 0 ? (
        <View
          style={{
            height: 36,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#fff',
            borderBottomEndRadius: 16,
            borderBottomStartRadius: 16,
            borderWidth: 1,
            borderColor: '#E5E7EB',
            borderTopWidth: 0,
            paddingHorizontal: 12,
          }}
        >
          <TouchableOpacity onPress={handleDecrement} style={{ padding: 4 }}>
            <Feather name="minus" size={16} color="#000" />
          </TouchableOpacity>

          <TextInput
            value={localQuantity}
            onChangeText={handleManualChange}
            onBlur={handleBlur}
            keyboardType="numeric"
            maxLength={3}
            selectTextOnFocus
            style={{
              fontWeight: '600',
              borderBottomWidth: 1,
              borderColor: '#E5E7EB',
              textAlign: 'center',
              minWidth: 30,
              paddingVertical: 0,
              color: '#000',
            }}
          />

          <TouchableOpacity onPress={handleIncrement} style={{ padding: 4 }}>
            <Feather name="plus" size={16} color="#000" />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          onPress={handleAddToCart}
          style={{
            height: 36,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#fff',
            borderBottomEndRadius: 16,
            borderBottomStartRadius: 16,
            borderWidth: 1,
            borderColor: '#E5E7EB',
            borderTopWidth: 0,
          }}
        >
          <Text style={{ color: '#000', fontWeight: '600' }}>Add to Cart</Text>
        </TouchableOpacity>
      )}
    </>
  );
}