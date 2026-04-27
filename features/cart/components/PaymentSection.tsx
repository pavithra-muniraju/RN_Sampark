import { StyleSheet, Text, View } from 'react-native';

interface PaymentSectionProps {
    totalAmount: number;
}

export default function PaymentSection({ totalAmount }: Readonly<PaymentSectionProps>) {
    return (
        <View style={[styles.sectionContainer, { paddingBottom: 120 }]}>
            <View style={[styles.billRow, { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#E5E7EB' }]}>
                <Text style={styles.totalLabel}>Total Payment</Text>
                <Text style={styles.totalAmount}>₹{totalAmount.toFixed(2)}</Text>
            </View>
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
    retailerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        paddingHorizontal: 16,
    },
    retailerIconBox: {
        width: 36,
        height: 36,
        backgroundColor: '#6B7280', // Fallback color as seen in original code's "H" icon box (actually it was Text color #fff, bg was missing in snippet? Wait, original code usage: styles.retailerCard etc reused. The original code had specific styles for Payment section retailer card 'H'. It used styles.retailerIconBox which had bg color #F3F4F6. Let's stick to that.)
        // Correction: Original code used a text 'H' with white color, so likely the box had a background color.
        // Looking at line 200 in original file... it used `styles.retailerIconBox`.
        // Line 290 defines `retailerIconBox`.
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    billRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    billLabel: {
        color: '#4B5563',
        fontSize: 14,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: '600',
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: '700',
    },
});
