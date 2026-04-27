import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';

type Retailer = {
    id: string;
    name: string;
};

export default function CustomerInfo({ retailer }: { retailer: Retailer }) {
    return (
        <View style={{ paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
            <Text style={{ color: '#6B7280' }}>Ordering for </Text>

            <Text style={{ fontSize: 16, fontWeight: '600' }}>
                {retailer.name}
            </Text>

            <TouchableOpacity
                style={{ marginLeft: 6 }}
                onPress={() =>
                    router.push({
                        pathname: '/pdse/(stack)/take-order/change-retailer-modal',
                        params: {
                            customerId: retailer.id,
                            customerName: retailer.name,
                        },
                    })
                }
            >
                <Feather name="edit-2" size={14} />
            </TouchableOpacity>
        </View>
    );
}
