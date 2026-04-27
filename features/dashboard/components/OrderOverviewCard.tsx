import appTheme, { FONT_FAMILY } from '@/constants/theme';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants';
import DashboardCard from './DashboardCard';
import SectionHeader from './SectionHeader';
import StackedProgressBar from './StackedProgressBar';
import StatusRow from './StatusRow';


interface StatusBreakdownItem {
  statusName: string;
  orderCount: number;
  orderValue: number;
}

interface OrderOverviewCardProps {
  showRightText?: boolean;
  totalOrders?: number;
  totalOrderValue?: number;
  statusBreakdown?: StatusBreakdownItem[];
  isLoading?: boolean;
  /** When provided, the View Details screen will scope data to this specific user code */
  targetUserCode?: string;
}

const STATUS_COLORS: Record<string, string> = {
  "Pending": COLORS.warning,
  "Completed": COLORS.green,
  "Partially Completed": COLORS.blue,
  "Closed": COLORS.error,
  "Draft": COLORS.error,
  "Dispatched": COLORS.green,
  "Partial Dispatch": COLORS.blue,
};

const formatCurrency = (val: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val);
};

const OrderOverviewCard = ({
  showRightText = true,
  totalOrders = 0,
  totalOrderValue = 0,
  statusBreakdown = [],
  isLoading = false,
  targetUserCode,
}: OrderOverviewCardProps) => {

  const renderStatusRows = () => {
    if (statusBreakdown?.length > 0) {
      return statusBreakdown.map((item) => (
        <StatusRow
          key={item.statusName}
          color={STATUS_COLORS[item.statusName] || COLORS.gray}
          label={item.statusName}
          count={item.orderCount}
          amount={formatCurrency(item.orderValue)}
        />
      ));
    }

    // Default fallback
    return (
      <>
        <StatusRow color={COLORS.warning} label="Pending" count={0} amount="₹0" />
        <StatusRow color={COLORS.green} label="Dispatched" count={0} amount="₹0" />
        <StatusRow color={COLORS.blue} label="Partial Dispatch" count={0} amount="₹0" />
        <StatusRow color={COLORS.error} label="Draft" count={0} amount="₹0" />
      </>
    );
  };

  const getBars = () => {
    if (statusBreakdown.length > 0) {
      return statusBreakdown.map(item => ({
        color: STATUS_COLORS[item.statusName] || COLORS.gray,
        value: item.orderCount
      }));
    }
    return [
      { color: COLORS.error, value: 0 },
      { color: COLORS.blue, value: 0 },
      { color: COLORS.warning, value: 0 },
      { color: COLORS.green, value: 0 },
    ];
  };

  return (
    <DashboardCard>
      <SectionHeader
        title="Order Overview"
        rightText={showRightText ? "View Details" : undefined}
        onPressRight={() => {
          router.push({
            pathname: '/pdse/(stack)/dashboard/screens/order-overview/order-overview-screen',
            params: targetUserCode ? { targetUserCode } : {},
          });
        }}
      />

      {isLoading ? (
        <View style={{ height: 200, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Loading...</Text>
        </View>
      ) : (
        <>
          <StackedProgressBar bars={getBars()} />
          <View style={{ marginTop: 16, gap: 12 }}>
            {renderStatusRows()}
          </View>
          <View style={styles.orderSummaryRow}>
            <View>
              <Text style={styles.orderSummaryMain}>
                {totalOrders} Orders, <Text style={{ color: appTheme.COLORS.color545454, fontSize: 12 }}>{formatCurrency(totalOrderValue)}</Text>
              </Text>
              <Text style={styles.orderSummarySub}>Total Orders</Text>
            </View>
          </View>
        </>
      )}
    </DashboardCard>
  );
};

const styles = StyleSheet.create({
  orderSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    paddingTop: 12,
  },
  orderSummaryMain: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: FONT_FAMILY.archivoFont,
    color: appTheme.COLORS.color1E1E1E,
  },
  orderSummarySub: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.archivoFont,
    color: appTheme.COLORS.color545454,
    marginTop: 2,
  },
  due: {
    color: appTheme.COLORS.color545454,
    fontWeight: '400',
  },
});

export default OrderOverviewCard;
