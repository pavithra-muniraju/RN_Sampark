import { addToCart, clearCartForCustomer } from '@/db/cartRepo';
import { setRetailer } from '@/redux/slices/retailerSlice';
import { getPdseCodeSync } from '@/services/authStorage';
import { useRouter } from 'expo-router';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch } from 'react-redux';

type Props = {
    date: string;
    skus: number;
    lineItems: any[];
    customerId: string;
    customerName: string;
    remarks?: string;
};

export default function RepeatOrderCard({ date, skus, lineItems, customerId, customerName, remarks }: Props) {
    const dispatch = useDispatch();
    const router = useRouter();

    const handleRepeatOrder = () => {
        
        // 1. Update Customer/Retailer Context
        dispatch(setRetailer({
            customerId,
            customerName,
        }));

        // 2. Add items to Cart
        const pdse = getPdseCodeSync();
        if (pdse && lineItems && lineItems.length > 0) {
            clearCartForCustomer(pdse, customerId); // Clear existing cart before adding new items
            lineItems.forEach((item) => {
                // Fallback field mapping based on potential API response structures
                const sku = item.partNumber || item.sku || item.sku_external_id || item.skuId;
                const qty = item.requestedQuantity || item.qty || item.quantity || item.dispatchedQuantity || 1;
                const price = item.mrp || item.price || item.skuPricePerUnit || 0;

                if (sku) {
                    addToCart(pdse, customerId, sku, qty, price);
                }
            });
        }

        // 3. Navigate to Cart
        router.push({
            pathname: "/pdse/(stack)/cart/cart-screen",
            params: { fromRepeatOrder: "true", remark: remarks || "" },
        });

    };

    return (
        <TouchableOpacity
            onPress={handleRepeatOrder}
            style={{
                marginLeft: 16,
                padding: 12,
                backgroundColor: '#FFF',
                borderRadius: 12,
            }}
        >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <Image style={{ width: 48, height: 48 }} source={require('@/assets/images/partImg1.png')} />
                {skus > 1 && <Image style={{ width: 48, height: 48, marginHorizontal: 4 }} source={require('@/assets/images/partImg2.png')} />}
                {skus > 2 && <View style={{ width: 48, height: 48, backgroundColor: '#F4F8FC', borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
                    <Text>+{skus - 2}</Text>
                </View>}
            </View>
            <Text style={{ fontWeight: '500' }}>
                Ordered on {date}
            </Text>

            <Text style={{ marginTop: 4, color: '#6B7280' }}>
                {skus} SKUs
            </Text>
        </TouchableOpacity>
    );
}
