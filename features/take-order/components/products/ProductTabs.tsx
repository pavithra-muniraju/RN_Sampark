import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SellType } from '../../types';

const TABS: { label: string; value: SellType }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Must Sell', value: 'MUST' },
    { label: 'Focus Sell', value: 'FOCUS' },
    { label: 'Cross Sell', value: 'CROSS' },
];

export default function ProductTabs({
    active,
    onChange,
}: {
    active: SellType;
    onChange: (val: SellType) => void;
}) {
    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 16, paddingTop: 8 }}>
            {TABS.map((tab) => {
                const isActive = tab.value === active;
                return (
                    <TouchableOpacity
                        key={tab.value}
                        onPress={() => onChange(tab.value)}
                        style={{ marginRight: 20, paddingBottom: 8 }}
                    >
                        <Text
                            style={{
                                fontSize: 15,
                                fontWeight: '600',
                                color: isActive ? '#111' : '#6B7280',
                            }}
                        >
                            {tab.label}
                        </Text>

                        {isActive && (
                            <View
                                style={{
                                    height: 2,
                                    backgroundColor: '#111',
                                    marginTop: 4,
                                    borderRadius: 2,
                                }}
                            />
                        )}
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    );
}
