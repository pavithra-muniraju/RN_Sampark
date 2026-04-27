import { Text, View } from 'react-native';
import { SellType } from '../../types';
import FilterBar from '../filters/FilterBar';
import ProductTabs from './ProductTabs';

export default function ProductsStickyHeader({
    activeTab,
    onTabChange,
    onSortPress,
    onFilterPress,
    filters,
    onRemoveFilter,
}: {
    activeTab: SellType;
    onTabChange: (val: SellType) => void;
    onSortPress: () => void;
    onFilterPress: () => void;
    filters: Record<string, string[]>;
    onRemoveFilter: (key: string, value: string) => void;
}) {
    return (
        <View
            style={{
                backgroundColor: '#F6F8FA',
                paddingBottom: 8,
                borderBottomWidth: 1,
                borderColor: '#E5E7EB',
            }}
        >
            {/* Product Title */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 16 }}>
                <Text
                    style={{
                        fontSize: 18,
                        fontWeight: '700',
                        paddingHorizontal: 16,
                        paddingTop: 10,
                    }}
                >
                    Product List
                </Text>
            </View>

            {/* Filters */}
            <FilterBar
                onSortPress={onSortPress}
                onFilterPress={onFilterPress}
                selectedFilters={filters}
                onRemoveFilter={onRemoveFilter}
            />

            {/* Tabs */}
            <ProductTabs active={activeTab} onChange={onTabChange} />
        </View>
    );
}
