import { getPartsBySkus } from '@/db/partsRepo';
import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

export interface ProposedOrderItem {
    skuCode: string;
    proposedQuantity: number;
}

interface ProposedOrderCardProps {
    data?: ProposedOrderItem[];
    isLoading: boolean;
}

export default function ProposedOrderCard({ data, isLoading }: ProposedOrderCardProps) {
    const retailer = useSelector(selectCurrentRetailer);

    if (isLoading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    // Hide if no data or empty array
    if (!data || !Array.isArray(data) || data.length === 0) {
        return null;
    }

    const totalSkus = data.length;
    const skus = data.map(item => item.skuCode);

    // Fetch part details
    const parts = getPartsBySkus(skus);

    // Create quantity lookup map
    const quantityMap: Record<string, number> = {};
    data.forEach(item => {
        quantityMap[item.skuCode] = item.proposedQuantity;
    });

    // Calculate total value
    const totalValue = parts.reduce((sum, part) => {
        const qty = quantityMap[part.sku_external_id] || 0;
        return sum + (part.price * qty);
    }, 0);

    const handleViewCart = () => {
        router.push({
            pathname: '/pdse/(stack)/take-order/proposed-order-screen',
            params: { data: JSON.stringify(data) }
        });
    };

    const totalQuantity = data.reduce((sum, item) => sum + item.proposedQuantity, 0);

    return (
        <LinearGradient
            colors={['#FFF6D4', '#FFFFFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >
            {/* Left Content */}
            <View style={{ width: '65%' }}>
                <Text style={styles.title}>
                    Proposed Order for {retailer?.customerName}
                </Text>

                <Text style={styles.subtitle}>
                    Curated on past purchase trends
                </Text>

                <View style={styles.bottomRow}>
                    <TouchableOpacity style={styles.button} onPress={handleViewCart}>
                        <Text style={styles.buttonText}>View Cart</Text>
                    </TouchableOpacity>

                    <Text style={styles.metaText}>• {totalSkus || 0} SKUs, ₹{totalValue || 0}</Text>
                </View>
            </View>
            <Image style={{ height: 120, width: 90 }} source={require('@/assets/images/taskbook.png')} />
        </LinearGradient>
    );
}
const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderRadius: 16,
        padding: 16,
        paddingRight: 0,
        margin: 12,
        elevation: 3, // Android shadow
        shadowColor: '#000', // iOS shadow
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },

    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },

    subtitle: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 4,
    },

    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
    },

    button: {
        backgroundColor: '#111827',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
    },

    buttonText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },

    metaText: {
        marginLeft: 10,
        fontSize: 13,
        color: '#374151',
    },

    iconBox: {
        width: 48,
        height: 48,
        backgroundColor: '#FFF',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 12,
    },
});
