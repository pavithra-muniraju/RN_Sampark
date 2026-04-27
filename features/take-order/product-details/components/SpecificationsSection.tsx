import appTheme from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function SpecificationsSection({ model }: { model: string }) {
    return (
        <View style={styles.container}>
            <Text style={styles.header}>Model Name</Text>
            <View style={styles.card}>
                <View style={styles.stripe}>
                    <Text style={styles.text}>
                        Recommended use for : <Text style={{ fontWeight: '700' }}>{model}</Text>
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 10,
        paddingBottom: 8,
        // backgroundColor: '#fff'
    },
    header: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 12,
        color: '#111827',
    },
    card: {
        // backgroundColor: '#EFF6FF', // Light blue background
        padding: 16,
        borderRadius: 8,
        backgroundColor: '#fff',
    },
    stripe: {
        backgroundColor: appTheme.COLORS.colorE1EBF5,
        padding: 10,
        borderRadius: 8,
    },
    text: {
        fontSize: 14,
        color: '#111827',
        lineHeight: 20,
        textAlign: 'left',
        flexShrink: 1,
    },
});
