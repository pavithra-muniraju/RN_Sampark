import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { LayoutAnimation, Platform, StyleSheet, Text, TouchableOpacity, UIManager, View } from 'react-native';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

interface SchemeProgressCardProps {
    title: string;
    achieved: number;
    target: number;
    message: string;
    color: string;
    defaultExpanded?: boolean;
}

export default function SchemeProgressCard({
    title,
    achieved,
    target,
    message,
    color,
    defaultExpanded = false
}: Readonly<SchemeProgressCardProps>) {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);

    const percentage = Math.round((achieved / target) * 100);

    const toggleExpand = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsExpanded(!isExpanded);
    };

    return (
        <View style={styles.card}>
            <TouchableOpacity onPress={toggleExpand} activeOpacity={0.7}>
                <View style={styles.header}>
                    <Text style={styles.title}>{title}</Text>
                    <Feather
                        name={isExpanded ? "chevron-up" : "chevron-down"}
                        size={20}
                        color="#6B7280"
                    />
                </View>

                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${percentage}%`, backgroundColor: color }]} />
                </View>
            </TouchableOpacity>

            {isExpanded && (
                <View style={styles.expandedContent}>
                    <View style={styles.statsRow}>
                        <View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                                <View style={[styles.dot, { backgroundColor: color }]} />
                                <Text style={styles.statLabel}>Target Achieved</Text>
                            </View>
                            <Text style={styles.statValue}>
                                ₹{achieved.toLocaleString('en-IN')} <Text style={styles.statPercentage}>({percentage}%)</Text>
                            </Text>
                        </View>

                        <View style={{ alignItems: 'flex-end' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                                <View style={[styles.dot, { backgroundColor: '#D1D5DB' }]} />
                                <Text style={styles.statLabel}>Overall Target</Text>
                            </View>
                            <Text style={styles.statValue}>₹{target.toLocaleString('en-IN')}</Text>
                        </View>
                    </View>
                </View>
            )}

            <View style={styles.messageRow}>
                <MaterialCommunityIcons name="star-four-points" size={16} color="black" />
                <Text style={styles.messageText}>{message}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOpacity: 0.02,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 2 },
        overflow: 'hidden', // Ensure animation stays within bounds
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },
    progressBarBg: {
        height: 8,
        backgroundColor: '#E5E7EB',
        borderRadius: 4,
        marginBottom: 12,
        width: '100%',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    expandedContent: {
        marginBottom: 12,
        paddingTop: 4,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    statLabel: {
        fontSize: 12,
        color: '#6B7280',
    },
    statValue: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },
    statPercentage: {
        color: '#6B7280',
        fontWeight: '400',
    },
    messageRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    messageText: {
        fontSize: 12,
        color: '#111827',
        fontWeight: '500',
    },
});
