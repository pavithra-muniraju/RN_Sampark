import appTheme, { FONT_FAMILY } from "@/constants/theme";
import FilterButton from "@/features/dashboard/components/FilterButton";
import OrderOverviewCard from "@/features/dashboard/components/OrderOverviewCard";
import { useDashboardParams } from "@/hooks/useDashboardParams";
import { useGetDashboardInfoQuery } from "@/services/dashboardInfo.api";
import React, { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface OrderSummaryProps {
  /** When provided, scopes all order data to this specific user code (used from TeamMemberDetailScreen) */
  targetUserCode?: string;
}

const OrderSummary = ({ targetUserCode }: OrderSummaryProps) => {
  const [selectedStatus, setSelectedStatus] = useState("Pending");
  const [dateRange, setDateRange] = useState("This Month");
  const [selectedTeamMember, setSelectedTeamMember] = useState("Entire Team");

  const isViewingMember = Boolean(targetUserCode);

  // When viewing a specific member: pass their code as overrideCode so useDashboardParams
  // skips the authStorage lookup and uses that code directly.
  const { targetCode, startDate, endDate, isLoadingParams, userRole, userCode, teamData } = useDashboardParams(
    dateRange,
    selectedTeamMember,
    targetUserCode,
  );

  const { data: dashboardData, isLoading: dashboardLoading } = useGetDashboardInfoQuery(
    { code: targetCode, startDate, endDate },
    { skip: isLoadingParams || !targetCode }
  );

  const teamOptions = React.useMemo(() => {
    const options = ["Entire Team", "My Orders (Me)"];
    if (teamData?.teamUsers) {
      teamData.teamUsers.forEach((member: any) => {
        options.push(member.teamName || member.teamCode);
      });
    }
    return options;
  }, [teamData]);

  const orderSummary = dashboardData?.orderSummary || {};
  const ordersList = dashboardData?.ordersList || [];

  const getOrderAuthorInfo = (pdseCode: string) => {
    if (pdseCode === userCode) {
      return { name: "Me", role: userRole ?? "User" };
    }
    const member = teamData?.teamUsers?.find((m: any) => m.teamCode === pdseCode);
    if (member) {
      return { name: member.teamName || member.teamCode, role: "PDSE" };
    }
    return { name: pdseCode, role: "PDSE" };
  };

  const renderOrdersContent = () => {
    if (dashboardLoading || isLoadingParams) {
      return (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <ActivityIndicator size="small" color="#1E1E1E" />
        </View>
      );
    }

    if (!dashboardData) {
      return null;
    }

    if (filteredOrders.length === 0) {
      return (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text style={{ color: '#545454', fontFamily: appTheme.FONT_FAMILY.archivoFont }}>
            No orders found
          </Text>
        </View>
      );
    }

    return filteredOrders.map((item, index) => {
      const authorInfo = getOrderAuthorInfo(item.pdseCode);

      return (
        <View key={item.orderId || index} style={styles.orderCard}>
          <View style={[styles.row, { padding: 16 }]}>
            <View style={styles.imagePlaceholder} />
            <View style={{ flex: 1 }}>
              <Text style={styles.orderTitle}>{item.customerName}</Text>
              <Text style={styles.orderId}>Order ID {item.orderId}</Text>

              <View style={styles.statusRow}>
                <View style={[
                  styles.statusPill,
                  item.status === 'Completed' && { backgroundColor: '#E1F9E6' },
                  item.status === 'Closed' && { backgroundColor: '#FBEAEA' }
                ]}>
                  <Text style={[
                    styles.statusText,
                    item.status === 'Completed' && { color: '#09AE35' },
                    item.status === 'Closed' && { color: '#AC2929' }
                  ]}>
                    {item.status}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={styles.date}>
              {item.salesOrderDate
                ? new Date(item.salesOrderDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short'
                })
                : ''}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <Text style={styles.skuText}>
              SKUs Dispatched:{' '}
              <Text style={styles.bold}>
                {item.totalSkusDispatched}/{item.totalSkusOrdered}
              </Text>
            </Text>
            {/* <TouchableOpacity>
              <Text style={styles.viewOrder}>View Order</Text>
            </TouchableOpacity> */}
          </View>

          {userRole !== 'PDSE' && (
            <View style={styles.authorFooter}>
              <Text style={styles.authorText}>
                Order Taken by {authorInfo.name}
              </Text>
              <View
                style={[
                  styles.roleBadge,
                  authorInfo.role === 'PDSM' || authorInfo.role === 'User'
                    ? styles.roleBadgePDSM
                    : styles.roleBadgePDSE
                ]}
              >
                <Text
                  style={[
                    styles.roleText,
                    authorInfo.role === 'PDSM' || authorInfo.role === 'User'
                      ? styles.roleTextPDSM
                      : styles.roleTextPDSE
                  ]}
                >
                  {authorInfo.role === 'User' ? 'PDSM' : authorInfo.role}
                </Text>
              </View>
            </View>
          )}
        </View>
      );
    });
  };

  // Flatten and filter orders based on selected status
  const filteredOrders = React.useMemo(() => {
    const allOrders: any[] = [];
    ordersList.forEach((group: any) => {
      if (group.orders) {
        group.orders.forEach((order: any) => {
          allOrders.push({
            ...order,
            pdseCode: group.pdseCode
          });
        });
      }
    });

    return allOrders.filter(o => o.status === selectedStatus);
  }, [ordersList, selectedStatus]);

  if (dashboardLoading && !dashboardData) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1E1E1E" />
      </View>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>

      {isViewingMember || userRole === 'PDSE' ? (
        <View style={styles.pdseHeaderRow}>
          <Text style={[styles.pageTitle, { marginBottom: 0 }]}>Order Summary</Text>
          <FilterButton selectedValue={dateRange} onChange={setDateRange} />
        </View>
      ) : (
        <>
          <Text style={styles.pageTitle}>Order Summary</Text>
          <View style={styles.topFiltersRow}>
            <FilterButton selectedValue={dateRange} onChange={setDateRange} />
            <View style={{ marginLeft: 12 }}>
              <FilterButton
                selectedValue={selectedTeamMember}
                onChange={setSelectedTeamMember}
                options={teamOptions}
                title="Select Team Member"
              />
            </View>
          </View>
        </>
      )}

      <OrderOverviewCard
        showRightText={false}
        totalOrders={orderSummary.totalOrders}
        totalOrderValue={orderSummary.totalOrderValue}
        statusBreakdown={orderSummary.statusBreakdown}
      />

      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {["Pending", "Completed", "Partially Completed", "Closed"].map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setSelectedStatus(status)}
            >
              <Text style={selectedStatus === status ? styles.filterActive : styles.filter}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.ordersContainer}>
        {renderOrdersContent()}
      </View>
    </ScrollView>
  );
};

export default OrderSummary;

const styles = StyleSheet.create({
  container: {
    // paddingHorizontal: 16,
    marginTop: 20,
  },
  pageTitle: {
    fontSize: 18,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
    marginBottom: 16,
  },
  pdseHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  topFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  filterRow: {
    marginVertical: 16,
  },
  filterActive: {
    backgroundColor: "#1E1E1E",
    color: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    fontWeight: "600",
  },
  filter: {
    backgroundColor: "#EAEAEA",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    color: "#545454",
  },
  ordersContainer: {
    paddingBottom: 24,
  },
  orderCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    overflow: 'hidden',
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  imagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#DDD",
    marginRight: 12,
  },
  orderTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E1E",
  },
  orderId: {
    fontSize: 13,
    color: "#545454",
    marginTop: 2,
    fontFamily: "Archivo",
  },
  date: {
    fontSize: 14,
    color: "#545454",
    fontFamily: "Archivo",
    alignSelf: 'flex-start',
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  statusPill: {
    backgroundColor: "#FFFBE0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  statusText: {
    color: "#B59D00",
    fontSize: 12,
    fontWeight: "500",
    fontFamily: "Archivo",
  },
  bottomRow: {
    borderTopWidth: 1,
    borderColor: "#EEF2F6",
    paddingTop: 12,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  skuText: {
    fontSize: 14,
    color: "#545454",
    fontFamily: "Archivo",
  },
  bold: {
    fontWeight: "700",
    color: "#1E1E1E",
    fontFamily: "Archivo",
  },
  viewOrder: {
    textDecorationLine: "underline",
    color: "#1E1E1E",
    fontFamily: "Archivo",
  },
  authorFooter: {
    backgroundColor: '#F1F5FB',
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorText: {
    fontSize: 12,
    fontFamily: "Archivo",
    color: '#545454',
  },
  roleBadge: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  roleBadgePDSM: {
    backgroundColor: '#F6D9F6',
  },
  roleBadgePDSE: {
    backgroundColor: '#FFEAD4',
  },
  roleText: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: "Archivo",
  },
  roleTextPDSM: {
    color: '#A21EA2',
  },
  roleTextPDSE: {
    color: '#C07D3E',
  }
});
