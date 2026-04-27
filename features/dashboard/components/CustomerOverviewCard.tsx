import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants';
import DashboardCard from './DashboardCard';
import DonutChart from './DonutChart';
import SectionHeader from './SectionHeader';

interface Props {
    showHeader?: boolean;
}

const CustomerOverviewCard = ({ showHeader = true}: Props) => (
    <DashboardCard>
        {showHeader && (
            // <SectionHeader title="Customer Overview" rightText="View Details" onPressRight={() => router.push('/pdse/(stack)/dashboard/screens/customer-overview/customer-overview-screen')} />
            <SectionHeader title="Customer Overview" rightText="View Details" onPressRight={() => null} />
        )}
        <View style={styles.customerRow}>
            <DonutChart
                values={[
                    { value: 276, color: COLORS.green },
                    { value: 30, color: COLORS.blue },
                    { value: 156, color: COLORS.warning },
                ]}
                total={462}
                centerText="462"
                centerSubText="Total Customers"
            />
            <View style={{ marginHorizontal: 16, gap: 12}}>
                <View style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: COLORS.green }]} />
                    <Text style={styles.legendLabel}>Category A</Text>
                    <Text style={styles.legendValue}>276</Text>
                </View>
                <View style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: COLORS.blue }]} />
                    <Text style={styles.legendLabel}>Category B</Text>
                    <Text style={styles.legendValue}>30</Text>
                </View>
                <View style={styles.legendRow}>
                    <View style={[styles.legendDot, { backgroundColor: COLORS.warning }]} />
                    <Text style={styles.legendLabel}>Category C</Text>
                    <Text style={styles.legendValue}>156</Text>
                </View>
            </View>
        </View>
    </DashboardCard>
);

const styles = StyleSheet.create({
    customerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        justifyContent: 'space-between',
        paddingLeft: 16
    },
    legendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    legendDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 8,
    },
    legendLabel: {
        fontSize: 14,
        color: COLORS.lightText,
        // flex: 1,
    },
    legendValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.text,
        marginLeft: 8,
    },
});

export default CustomerOverviewCard;
