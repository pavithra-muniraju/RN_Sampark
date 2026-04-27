import appTheme from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface DescriptionSectionProps {
    text?: string;
}

export default function DescriptionSection({ text }: DescriptionSectionProps) {
    const desc = text || "N/A";

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Description</Text>
            <View style={styles.card}>
                <Text style={styles.text}>{desc}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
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
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 16,
        backgroundColor: appTheme.COLORS.colorFFFFFF
    },
    text: {
        fontSize: 14,
        color: '#4B5563',
        lineHeight: 22,
    },
});
