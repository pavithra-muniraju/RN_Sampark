import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import SchemeProgressCard from './SchemeProgressCard';

export default function SchemesSection() {
    const schemeData = [
        {
            id: 'pg',
            title: 'PG',
            achieved: 3500,
            target: 11000,
            message: 'Requires 16 more PG products',
            color: '#FFC107', // Amber/Yellow
            defaultExpanded: false,
        },
        {
            id: 'basket1',
            title: 'Basket 1',
            achieved: 850,
            target: 1000,
            message: 'Just add 3 more basket 1 products!',
            color: '#22C55E', // Green
            defaultExpanded: false,
        },
    ];

    return (
        <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Schemes Covered</Text>
            </View>
            {/* List of checked schemes - kept static for now as per design */}
            <View style={styles.schemeRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Feather name="check-circle" size={16} color="#000" />
                    <Text style={{ marginLeft: 8, fontWeight: '500' }}>PG</Text>
                </View>
                <Text style={{ color: '#6B7280', textDecorationLine: 'underline' }}>View</Text>
            </View>
            <View style={styles.schemeRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Feather name="check-circle" size={16} color="#000" />
                    <Text style={{ marginLeft: 8, fontWeight: '500' }}>Scheme Basket 1</Text>
                </View>
                <Text style={{ color: '#6B7280', textDecorationLine: 'underline' }}>View</Text>
            </View>
            <View style={styles.schemeRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Feather name="check-circle" size={16} color="#000" />
                    <Text style={{ marginLeft: 8, fontWeight: '500' }}>Scheme Basket 2</Text>
                </View>
                <Text style={{ color: '#6B7280', textDecorationLine: 'underline' }}>View</Text>
            </View>

            {/* Dynamic Progress Cards */}
            {schemeData.map((scheme) => (
                <SchemeProgressCard
                    key={scheme.id}
                    title={scheme.title}
                    achieved={scheme.achieved}
                    target={scheme.target}
                    message={scheme.message}
                    color={scheme.color}
                    defaultExpanded={scheme.defaultExpanded}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    sectionContainer: {
        marginBottom: 8,
        backgroundColor: '#fff',
    },
    sectionHeader: {
        padding: 16,
        paddingBottom: 8,
        marginTop: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },
    schemeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
});
