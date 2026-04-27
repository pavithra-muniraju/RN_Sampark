import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface HighlightsSectionProps {
    data?: Record<string, string>;
    title: string;
}

export default function HighlightsSection({
    data,
    title,
}: HighlightsSectionProps) {
    const [expanded, setExpanded] = useState(false);
    const [visible, setVisible] = useState(false);
    const [selectedValue, setSelectedValue] = useState('');

    const displayDetails = {
        'SKU Name': data?.name?.replace(/"/g, '') || '-',
        'SKU ID': data?.id || '-',
        Alias: data?.alias || '-',
        Status: data?.is_active || '-',
        'Unit of Measurement': data?.uom || '-',
        MRP: data?.price || '-',
    };

    const displayData = {
        PG: data?.brand || '-',
        'Sub-PG': data?.category_name || '-',
        Category: data?.category_id || '-',
        'Model Year': data?.modelYear || '-',
        'Model Name': data?.vehicle_model || '-',
        'Model CC': data?.modelCc || '-',
        'Scheme Basket 1&2': data?.schemeBasket1And2 || '-',
        BSVI: data?.bs6 || '-',
        MSL: data?.msl ? 'Y' : 'N',
        FSL: data?.fsl ? 'Y' : 'N',
    };

    const entries = Object.entries(
        title === 'Details' ? displayDetails : displayData
    );

    const visibleEntries = expanded ? entries : entries.slice(0, 5);

    return (
        <View style={styles.container}>
            <Text style={styles.header}>{title}</Text>

            <View style={styles.card}>
                {visibleEntries.map(([key, value]) => {
                    const isLongText = value.length > 20;

                    return (
                        <View key={key} style={styles.row}>
                            <Text style={styles.label}>{key}</Text>

                            {isLongText ? (
                                <TouchableOpacity
                                    style={styles.valueContainer}
                                    onPress={() => {
                                        setSelectedValue(value || '-');
                                        setVisible(true);
                                    }}
                                >
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        style={styles.value}
                                    >
                                        {value}
                                    </Text>
                                </TouchableOpacity>
                            ) : (
                                <Text style={styles.value}>{value}</Text>
                            )}
                        </View>
                    );
                })}

                <TouchableOpacity
                    style={styles.expandButton}
                    onPress={() => setExpanded(!expanded)}
                >
                    <Text style={styles.expandText}>
                        {expanded ? 'View Less' : 'View More'}
                    </Text>
                    <Feather
                        name={expanded ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color="#111827"
                    />
                </TouchableOpacity>
            </View>

            {/* ✅ Modal outside loop */}
            <Modal visible={visible} transparent animationType="fade">
                <View style={styles.overlay}>
                    <View style={styles.popup}>
                        <Text style={styles.fullText}>{selectedValue}</Text>

                        <TouchableOpacity onPress={() => setVisible(false)}>
                            <Text style={styles.close}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        paddingBottom: 8,
    },
    header: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 12,
        color: '#111827',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 10,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    label: {
        fontSize: 14,
        color: '#6B7280',
        flex: 1,
    },
    valueContainer: {
        flex: 1,
    },
    value: {
        fontSize: 14,
        color: '#111827',
        fontWeight: '600',
        textAlign: 'right',
    },
    expandButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    expandText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#111827',
        marginRight: 4,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    popup: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        width: '80%',
    },
    fullText: {
        fontSize: 16,
        marginBottom: 10,
    },
    close: {
        color: 'blue',
        textAlign: 'right',
    },
});