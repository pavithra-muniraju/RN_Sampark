import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

// Simple scheme row as seen in the product details image (different from cart scheme card)
function SchemeRow({ title }: { title: string }) {
    return (
        <View style={styles.row}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons name="brightness-percent" size={16} color="black" />
                <Text style={styles.rowTitle}>{title}</Text>
            </View>
            {/* <TouchableOpacity>
                <Text style={styles.viewLink}>View</Text>
            </TouchableOpacity> */}
        </View>
    );
}

export default function ProductSchemesSection() {
    return (
        <View style={styles.container}>
            <Text style={styles.header}>Schemes Covered</Text>

            <View style={styles.card}>
                <SchemeRow title="PG" />
                <SchemeRow title="Basket 1" />

                <View style={styles.ctaBox}>
                    <Text style={styles.ctaText}>Order this SKU and meet your targets!</Text>
                    <View style={styles.divider} />
                    {/* <TouchableOpacity style={styles.viewMoreBtn}>
                        <Text style={styles.viewMoreText}>View More</Text>
                        <Feather name="chevron-down" size={16} color="#111827" />
                    </TouchableOpacity> */}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        paddingBottom: 40, // Extra padding at bottom
        // backgroundColor: '#fff'
    },
    header: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 12,
        color: '#111827',
    },
    card: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: 4,
        backgroundColor: '#fff'
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#fff',
    },
    rowTitle: {
        fontSize: 14,
        fontWeight: '500',
        color: '#111827',
        marginLeft: 8,
    },
    viewLink: {
        fontSize: 12,
        textDecorationLine: 'underline',
        color: '#4B5563',
    },
    ctaBox: {
        backgroundColor: '#EFF6FF',
        borderRadius: 8,
        marginTop: 4,
        padding: 12,
        alignItems: 'center',
    },
    ctaText: {
        fontSize: 14,
        fontWeight: '600', // Matches "Order this SKU..." bold
        color: '#111827',
        marginBottom: 12,
    },
    divider: {
        height: 1,
        backgroundColor: '#DBEAFE',
        width: '100%',
        marginBottom: 8,
    },
    viewMoreBtn: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    viewMoreText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#111827',
        marginRight: 4,
    },
});
