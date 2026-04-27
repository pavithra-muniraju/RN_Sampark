import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, TextInput, View } from 'react-native';

interface SearchHeaderProps {
    skuCount: number;
    searchQuery: string;
    onSearchChange: (text: string) => void;
}

export default function SearchHeader({ skuCount, searchQuery, onSearchChange }: Readonly<SearchHeaderProps>) {
    return (
        <View style={styles.skuHeaderContainer}>
            <Text style={styles.skuHeaderTitle}>SKUs Added ({skuCount})</Text>
            <View style={styles.searchContainer}>
                <Feather name="search" size={20} color="#9CA3AF" style={{ marginRight: 8 }} />
                <TextInput
                    placeholder="Search by product name or SKU"
                    style={styles.searchInput}
                    value={searchQuery}
                    onChangeText={onSearchChange}
                    placeholderTextColor="#9CA3AF"
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    skuHeaderContainer: {
        padding: 16,
        paddingTop: 24,
        backgroundColor: '#fff',
    },
    skuHeaderTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 16,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 48,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#111827',
        height: '100%',
    },
});
