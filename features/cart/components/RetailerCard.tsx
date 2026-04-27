import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface RetailerCardProps {
    retailerName: string;
    onEditPress: () => void;
}

export default function RetailerCard({ retailerName, onEditPress }: Readonly<RetailerCardProps>) {
    return (
        <View style={styles.retailerCard}>
            <View style={styles.retailerIconBox}>
                <Feather name="box" size={20} color="#4B5563" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.retailerLabel}>Order will be shipped and billed to</Text>
                <Text style={styles.retailerName}>{retailerName}</Text>
            </View>
            <TouchableOpacity onPress={onEditPress} style={{ padding: 4 }}>
                <Feather name="edit-2" size={16} color="#6B7280" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    retailerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        paddingHorizontal: 16,
    },
    retailerIconBox: {
        width: 36,
        height: 36,
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    retailerLabel: {
        fontSize: 11,
        color: '#6B7280',
    },
    retailerName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#111827',
    },
});
