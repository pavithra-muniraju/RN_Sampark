import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
    onSortPress: () => void;
    onFilterPress: () => void;
    selectedFilters?: Record<string, string[]>;
    onRemoveFilter?: (key: string, value: string) => void;
};

export default function FilterBar({ onSortPress, onFilterPress, selectedFilters = {}, onRemoveFilter }: Props) {
    // Flatten selected filters for horizontal display
    const activeFilters = Object.entries(selectedFilters).flatMap(([key, values]) =>
        values.map(val => {
            let label = val;
            if (key === 'bs6') {
                if (val.toUpperCase() === 'Y') label = 'BSVI';
                else if (val.toUpperCase() === 'N') label = 'Non BSVI';
            }
            return { key, value: val, label };
        })
    );

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
        >
            <TouchableOpacity style={styles.pill} onPress={onFilterPress}>
                <Ionicons name="filter-outline" size={16} color="#374151" style={{ marginRight: 6 }} />
                <Text style={styles.pillText}>All Filters</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.pill} onPress={onSortPress}>
                <Ionicons name="swap-vertical-outline" size={16} color="#374151" style={{ marginRight: 6 }} />
                <Text style={styles.pillText}>Sort</Text>
            </TouchableOpacity>

            {activeFilters.map((f, idx) => (
                <View key={`${f.key}-${f.value}-${idx}`} style={styles.selectedPill}>
                    <Text style={styles.selectedPillText}>{f.label}</Text>
                    <TouchableOpacity
                        onPress={() => onRemoveFilter?.(f.key, f.value)}
                        style={styles.removeIcon}
                    >
                        <Ionicons name="close-circle" size={16} color="#6B7280" />
                    </TouchableOpacity>
                </View>
            ))}

            {/* <TouchableOpacity style={styles.pill}>
                <Ionicons name="gift-outline" size={16} color="#374151" style={{ marginRight: 6 }} />
                <Text style={styles.pillText}>Select Scheme</Text>
            </TouchableOpacity> */}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        maxHeight: 55,
    },
    contentContainer: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        gap: 10,
        flexDirection: 'row',
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        backgroundColor: '#FFFFFF',
    },
    pillText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#374151',
    },
    selectedPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 12,
        paddingRight: 8,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        borderWidth: 1,
        borderColor: '#D1D5DB',
    },
    selectedPillText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#111827',
    },
    removeIcon: {
        marginLeft: 6,
    },
});
