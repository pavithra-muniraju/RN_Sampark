import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import SkuDetailsRow from './SkuDetailsRow';

type Props = {
    shipmentIndex: number;
    totalShipments: number;
    status: string;
    dateText: string;
    summaryText: string;
    skus: any[];
};

const ShipmentCard = ({
    shipmentIndex,
    totalShipments,
    status,
    dateText,
    summaryText,
    skus,
}: Props) => {
    const [expanded, setExpanded] = useState(true);

    return (
        <View style={styles.card}>
            {/* Header */}
            <TouchableOpacity
                style={styles.header}
                onPress={() => setExpanded(!expanded)}
                activeOpacity={0.8}
            >
                <Text style={styles.shipmentText}>
                    Shipment {shipmentIndex} of {totalShipments}
                </Text>

                <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#545454"
                />
            </TouchableOpacity>

            {/* Status Row */}
            <View style={styles.statusRow}>


                <View style={[styles.statusLeft, { alignItems: 'flex-start' }]}>
                    <View style={styles.greenDot} />
                    <View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                            <Text style={styles.statusText}>{status}</Text>
                            <Text style={styles.metaText}>{dateText}</Text>
                        </View>
                        <Text style={styles.metaText}>{summaryText}</Text>
                    </View>
                </View>




                <View style={styles.statusLeft}>
                    <Text>Invoice</Text>
                    <Ionicons name="arrow-forward" size={16} color="#1E1E1E" style={{ marginLeft: 4 }} />
                </View>

            </View>

            {/* SKU List */}
            {expanded && (
                <View style={styles.skuList}>
                    {skus.map((item, index) => (
                        <SkuDetailsRow
                            key={index}
                            image={item.image}
                            title={item.title}
                            sku={item.sku}
                            quantityText={item.quantityText}
                            price={item.price}
                            unitPrice={item.unitPrice}
                        />
                    ))}
                </View>
            )}
        </View>
    );
};

export default ShipmentCard;

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#EEE',
        borderRadius: 12,
        backgroundColor: '#FFF',
        overflow: 'hidden',
    },

    /* Header */
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        alignItems: 'center',
    },
    shipmentText: {
        fontFamily: 'Archivo-VariableFont_wdth-wght',
        fontWeight: '600',
        fontSize: 14,
        color: '#545454',
        textTransform: 'capitalize',
    },

    /* Status */
    statusRow: {
        backgroundColor: '#F4F8FC',
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statusLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    greenDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: '#1DB954',
        marginRight: 8,
    },
    statusText: {
        fontFamily: 'Archivo-VariableFont_wdth-wght',
        fontWeight: '600',
        fontSize: 14,
        color: '#1E1E1E',
        marginRight: 8,
        textTransform: 'capitalize',
    },
    metaText: {
        fontFamily: 'Archivo-VariableFont_wdth-wght',
        fontWeight: '400',
        fontSize: 14,
        color: '#545454',
    },

    /* SKU list */
    skuList: {
        paddingHorizontal: 16,
    },
});
