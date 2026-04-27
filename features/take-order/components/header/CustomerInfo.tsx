import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

export default function CustomerInfo() {
    const retailer = useSelector(selectCurrentRetailer);
    return (
        <View style={{ paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
            <Text style={{ color: '#6B7280' }}>Ordering for </Text>

            <Text style={{ fontSize: 16, fontWeight: '600' }}>
                {retailer?.customerName}
            </Text>

            <TouchableOpacity
                style={{ marginLeft: 6 }}
                onPress={() =>
                    router.push({
                        pathname: '/pdse/(stack)/take-order/change-retailer-modal',
                        params: {
                            customerId: retailer?.customerId,
                            customerName: retailer?.customerName,
                            returnTo: 'take-order',
                        },
                    })
                }
            >
                <Feather name="edit-2" size={14} />
            </TouchableOpacity>
        </View>
    );
}
