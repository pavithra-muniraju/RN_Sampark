import appTheme from '@/constants/theme';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type ProductTab = 'Details' | 'Classification';

interface ProductTabsProps {
    activeTab: ProductTab;
    onTabPress: (tab: ProductTab) => void;
}

const TABS: ProductTab[] = ['Details', 'Classification'];

export default function ProductTabs({ activeTab, onTabPress }: ProductTabsProps) {
    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {TABS.map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        onPress={() => onTabPress(tab)}
                        style={[
                            styles.tab,
                            activeTab === tab && styles.activeTab
                        ]}
                    >
                        <Text
                            style={[
                                styles.tabText,
                                activeTab === tab && styles.activeTabText
                            ]}
                        >
                            {tab}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: appTheme.COLORS.colorF4F8FC,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        height: 56,
        justifyContent: 'center',
    },
    scrollContent: {
        paddingHorizontal: 16,
    },
    tab: {
        paddingVertical: 12,
        marginRight: 24,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#111827',
    },
    tabText: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    activeTabText: {
        color: '#111827',
        fontWeight: '600',
    },
});
