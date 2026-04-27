import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type TabType = 'SKU' | 'Schemes' | 'Remark' | 'Payment';

interface CartTabsProps {
    activeTab: TabType;
    onTabPress: (tab: TabType) => void;
    skuCount: number;
}

export default function CartTabs({ activeTab, onTabPress, skuCount }: Readonly<CartTabsProps>) {
    const scrollViewRef = useRef<ScrollView>(null);
    const tabs: { key: TabType, label: string }[] = [
        { key: 'SKU', label: `SKUs Added` }, // Simplified label to match image better or keep count if needed
        // { key: 'Schemes', label: 'Schemes' },
        { key: 'Remark', label: 'Remarks' },
        { key: 'Payment', label: 'Payment' },
    ];

    // Auto scroll tab bar to active tab
    useEffect(() => {
        const index = tabs.findIndex(t => t.key === activeTab);
        if (index !== -1 && scrollViewRef.current) {
            // Rough estimation or use measure
            scrollViewRef.current.scrollTo({ x: index * 80, animated: true });
        }
    }, [activeTab]);

    return (
        <View style={styles.container}>
            <ScrollView
                ref={scrollViewRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                        <TouchableOpacity
                            key={tab.key}
                            style={[styles.tab, isActive && styles.activeTab]}
                            onPress={() => onTabPress(tab.key)}
                        >
                            <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        elevation: 2, // shadow for sticky effect
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
    },
    scrollContent: {
        paddingHorizontal: 16,
    },
    tab: {
        paddingVertical: 14,
        marginRight: 24,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#111827',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6B7280',
    },
    activeTabText: {
        color: '#111827',
        fontWeight: '600',
    },
});
