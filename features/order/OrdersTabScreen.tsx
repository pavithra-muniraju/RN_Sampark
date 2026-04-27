import OrdersFilterBottomSheet from '@/components/mobile/BottomSheetComponent/OrdersFilterBottomSheet';
import { EmptyModalComponent } from '@/components/mobile/EmptyModalComponent';
import HomeHeader from '@/components/mobile/HomeHeader';
import appTheme from '@/constants/theme';
import { appEvents } from '@/db/cartEvents';
import { getAllDraftsForPdse } from '@/db/cartRepo';
import { getCustomerByCode } from '@/db/customersRepo';
import { deleteOptimisticOrder, getOptimisticOrdersForPdse } from '@/db/optimisticOrdersRepo';
import { getName, getPdseCodeSync, getRole } from '@/services/authStorage';
import { useFetchPdsmTeamMutation } from '@/services/fetchPdsmTeam';
import { useGetBrOrderDetailsMutation } from '@/services/getBrOrderDetails.api';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import OrderCard from './components/OrderCard';

const TABS = [
  { label: "All Orders", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Partially Dispatched", value: "PARTIALLY_DISPATCHED" },
  { label: "Closed", value: "CLOSED" },
  { label: "Draft", value: "DRAFT" },
] as const;

const STATUS_LABEL_MAP: Record<string, string> = {
  PENDING: "Pending",
  DRAFT: "In Draft",
  PARTIALLY_DISPATCHED: "Partially Dispatched",
  CLOSED: "Closed",
};



const OrdersTabScreen = () => {
  // const [activeTab, setActiveTab] = useState('All Orders');
  /* ------------------------------- STATE -------------------------------- */
  const [activeTab, setActiveTab] = useState<typeof TABS[number]["value"]>("ALL");
  const [orderList, setOrderList] = useState([]);
  const [draftOrders, setDraftOrders] = useState<any[]>([]);
  const [orderDateRange, setOrderDateRange] = useState<{
    startDate: string;
    endDate: string;
  }>({
    startDate: new Date(new Date().setDate(new Date().getDate() - 90)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [selectedRangeOption, setSelectedRangeOption] = useState<string | undefined>();
  const [apiFlag, setApiFlag] = useState<"Creation" | "Dispatch">("Creation");
  const [searchQuery, setSearchQuery] = useState("");
  const [localRefreshTrigger, setLocalRefreshTrigger] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [teamUsers, setTeamUsers] = useState<{ code: string; name: string }[]>([]);
  const [pdsmSelfCode, setPdsmSelfCode] = useState<string | null>(null);
  const [pdsmSelfName, setPdsmSelfName] = useState<string | null>(null);
  const [selfName, setSelfName] = useState<string | null>(null); // logged-in user name (all roles)
  const [selectedTeamMember, setSelectedTeamMember] = useState<string | null>(null); // null = Entire Team
  const [pendingTeamMember, setPendingTeamMember] = useState<string | null>(null);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [getBrOrderDetails, { isLoading }] = useGetBrOrderDetailsMutation();
  const [fetchPdsmTeam] = useFetchPdsmTeamMutation();

  /* --------------------------- API CALL -------------------------------- */

  const normalize = (val: any) =>
    String(val || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  const fetchOrders = async (silent = false) => {
    if (!silent) setIsRefreshing(true);

    try {
      const pdseCode = getPdseCodeSync();
      if (!pdseCode) return;

      let finalCode = pdseCode;
      const role = await getRole();
      setUserRole(role);

      // Always fetch logged-in user's display name (PDSE + PDSM)
      const savedName = await getName();
      if (savedName) setSelfName(savedName);

      if (role !== 'PDSE') {
        setPdsmSelfCode(pdseCode);
        if (savedName) setPdsmSelfName(savedName);
        try {


          const teamRes = await fetchPdsmTeam({
            userCode: pdseCode,
            role,
            fetchType: "child",
          }).unwrap();



          if (teamRes?.success && teamRes?.teamUsers) {
            if (role === "HGPD" || role === "TPSM") {
              // ✅ KEEP FULL STRUCTURE (PDSM → PDSE)
              setTeamUsers(teamRes.teamUsers);

              // ✅ extract all PDSE codes for API
              // const allPdseCodes = teamRes.teamUsers.flatMap((pdsm: any) =>
              //   (pdsm.teamUsers || []).map((pdse: any) => pdse.teamCode)
              // );

              const allPdseCodes = extractAllPdse(teamRes.teamUsers || []);

              if (allPdseCodes.length > 0) {
                finalCode = `${pdseCode},${allPdseCodes.join(",")}`;
              }

            } else {
              // ✅ normal PDSE list
              const users = teamRes.teamUsers.map((u: any) => ({
                code: u.teamCode,
                name: u.teamName || u.userName || u.teamCode,
              }));

              setTeamUsers(users);

              const teamCodes = users.map(u => u.code);

              if (teamCodes.length > 0) {
                finalCode = `${pdseCode},${teamCodes.join(",")}`;
              }
            }
          }
        } catch (error) {
          console.error("Error fetching PDSM team list for orders", error);
        }
      }

      const payload = {
        code: finalCode,
        type: 'PDSE',
        startDate: orderDateRange.startDate,
        endDate: orderDateRange.endDate,
        flag: apiFlag,
      };

      const res = await getBrOrderDetails(payload).unwrap();
      if (res?.data) {
        setOrderList(res?.data || []); // update with fresh data

        // Reconcile optimistic
        const realIds = new Set(res.data.map((o: any) => o.orderId));
        const currentOptimistic = getOptimisticOrdersForPdse();
        currentOptimistic.forEach(o => {
          if (realIds.has(o.orderId)) {
            deleteOptimisticOrder(o.orderId);
          }
        });

        // Force local refresh after possible deletions
        setLocalRefreshTrigger(prev => prev + 1);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      // Optional: Toast error if not silent
      if (!silent) {
      }
    } finally {
      if (!silent) setIsRefreshing(false);
    }
  };

  const pdseMap = useMemo(() => {
    const map: Record<string, string> = {};

    if (userRole === "HGPD" || userRole === "TPSM") {
      (teamUsers as any[]).forEach((pdsm: any) => {
        (pdsm.teamUsers || []).forEach((pdse: any) => {
          map[String(pdse.teamCode)] = pdse.teamName;
        });
      });
    } else {
      teamUsers.forEach((u: any) => {
        map[String(u.code)] = u.name;
      });
    }

    return map;
  }, [teamUsers, userRole]);

  const optimisticOrders = useMemo(() => {
    const raw = getOptimisticOrdersForPdse();

    const start = new Date(orderDateRange.startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(orderDateRange.endDate);
    end.setHours(23, 59, 59, 999);

    return raw
      .map((o: any) => {
        const isOffline = o.raw?.order_status === "offline";

        const pdseCode = o.raw?.pdse;

        const pdseName =
          pdseMap[String(pdseCode)] ||
          selfName ||
          pdsmSelfName ||
          "Unknown";

        return {
          ...o,
          pdseCode,
          pdseName,
          orderStatus: isOffline ? "Offline" : "Processing",
          statuses: [{ label: isOffline ? "Not Synced" : "Synced" }],
          isOptimistic: true,
          rawStatus: isOffline ? "Offline" : "Processing",
        };
      })
      .filter((o: any) => {
        const dateStr = o.placedDateTime.replace('Z', '') || o.orderDate.replace('Z', '');
        if (!dateStr) return true;

        const d = new Date(dateStr);
        return d >= start && d <= end;
      });
  }, [localRefreshTrigger, orderDateRange, pdseMap, selfName, pdsmSelfName]);

  useEffect(() => {
    fetchOrders();
  }, [orderDateRange]); // Re-fetch when date range changes

  useEffect(() => {
    const handleOfflineSync = () => {
      setLocalRefreshTrigger(prev => prev + 1);
      fetchOrders(true);
    };

    appEvents.on('offline-orders-synced', handleOfflineSync);
    return () => appEvents.off('offline-orders-synced', handleOfflineSync);
  }, []);

  const fetchDrafts = useCallback(() => {
    const pdseCode = getPdseCodeSync();
    if (!pdseCode) return;
    const drafts = getAllDraftsForPdse(pdseCode);

    const getFormattedDate = (dateStr: string) => {
      const utcDate = new Date(dateStr.replace(' ', 'T') + 'Z');
      const istString = utcDate.toLocaleString('sv-SE', {
        timeZone: 'Asia/Kolkata',
        hour12: false
      }).replace(' ', 'T');

      const milliseconds = String(utcDate.getMilliseconds()).padStart(3, '0');
      const formattedDate = `${istString}.${milliseconds}`;
      return formattedDate + 'Z';
    };

    // Normalize drafts to match order structure
    const normalizedDrafts = drafts.map(d => ({
      orderId: d.customer_id, // Use customer_id as implicit order id for drafts
      customerName: d.customer_name,
      merchantName: d.customer_name, // OrderCard expects merchantName
      placedDateTime: getFormattedDate(d.updated_at),
      orderDate: getFormattedDate(d.updated_at), // OrderCard expects orderDate
      orderValue: d.total_amount,
      orderItems: [], // Detail not needed for card unless expanded
      totalSkus: d.total_items,
      orderStatus: "DRAFT",
      statuses: [{ label: "In Draft" }],
      meta: { draftMessage: "Draft saved locally" },
      rawStatus: "DRAFT"
    }));
    setDraftOrders(normalizedDrafts);
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Refresh local optimistic + drafts
      setLocalRefreshTrigger(prev => prev + 1);
      fetchDrafts();

      // Silently refresh real orders (keep showing old list)
      fetchOrders(true); // true = silent mode
    }, [fetchDrafts, orderDateRange, getBrOrderDetails])
  );
  const normalizedOrders = useMemo(() => {
    if (!orderList?.length) return [];
    const start = new Date(orderDateRange.startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(orderDateRange.endDate);
    end.setHours(23, 59, 59, 999);

    return orderList.map((order: any) => ({
      orderId: order.orderId,
      customerName: order.customerName || getCustomerByCode(order.customerCode), // Use customerName if available
      customerCode: order.customerCode,
      placedDateTime: order.placedDateTime,
      orderValue: order.orderValue,
      orderItems: order.itemsOrdered,
      itemsDispatched: order.itemsDispatched,
      dispatchDate: order.dispatchDate,
      totalSkus: order.totalSkus || 0,
      unitsPlaced: order.unitsPlaced,
      orderStatus: order.orderStatus,
      invoiceNumber: order.invoiceNumber,
      pdseName: order.pdseName,
      pdseCode: order.pdseCode,
      statuses: [
        {
          label: STATUS_LABEL_MAP[order.orderStatus] ?? order.orderStatus,
        },
      ],
      meta:
        order.orderStatus === "DRAFT"
          ? { draftMessage: "order will stay in draft for 3 days" }
          : undefined,
      rawStatus: order.orderStatus, // keep original for filtering
    })).filter((order: any) => {
      const dateStr = order.placedDateTime || order.orderDate;
      if (!dateStr) return true;
      const d = new Date(dateStr);
      return d >= start && d <= end;
    });
  }, [orderList, orderDateRange]);


  const filteredDrafts = useMemo(() => {
    const start = new Date(orderDateRange.startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(orderDateRange.endDate);
    end.setHours(23, 59, 59, 999);

    return draftOrders.filter((draft) => {
      const draftDate = new Date(draft.orderDate);
      return draftDate >= start && draftDate <= end;
    });
  }, [draftOrders, orderDateRange]);


  const findUserByCode = (users: any[], code: string): string | null => {
    for (const user of users) {
      if (user.teamCode === code) return user.teamName;

      if (user.teamUsers?.length) {
        const found = findUserByCode(user.teamUsers, code);
        if (found) return found;
      }
    }
    return null;
  };

  const getSelectedUserName = (code: string | null) => {
    if (!code) return null;

    if (userRole === "HGPD" || userRole === "TPSM") {
      return findUserByCode(teamUsers as any[], code);
    }

    const user = (teamUsers as any[]).find(u => u.code === code);
    return user?.name || null;
  };

  const filteredOrders: any[] = useMemo(() => {
    // Merge real + optimistic + drafts
    let allOrders = [
      ...optimisticOrders,
      ...normalizedOrders,
      ...filteredDrafts,
    ].filter(Boolean);

    const seen = new Set<string>();
    allOrders = allOrders.filter(o => {
      if (seen.has(o.orderId)) return false;
      seen.add(o.orderId);
      return true;
    });

    allOrders.sort(
      (a, b) =>
        new Date(b.placedDateTime).getTime() -
        new Date(a.placedDateTime).getTime()
    );

    // Filter by selected team member (PDSM only)
    if (selectedTeamMember !== null) {
      if (selectedTeamMember === 'SELF') {
        allOrders = allOrders.filter(o => {
          const isDraft = ['draft', 'in draft'].includes(
            normalize(o.rawStatus)
          );

          if (isDraft) return true;

          return normalize(o.pdseName) === normalize(pdsmSelfName);
        });

      } else {
        if (userRole === "HGPD" || userRole === "TPSM") {
          const selectedPdsm = (teamUsers as any[]).find(
            (p: any) => p.teamCode === selectedTeamMember
          );

          if (selectedPdsm) {
            // ✅ PDSM → include all its PDSE
            const pdseNames = (selectedPdsm.teamUsers || []).map(
              (p: any) => normalize(p.teamName)
            );

            allOrders = allOrders.filter(o =>
              pdseNames.includes(normalize(o.pdseName))
            );

          } else {
            // ✅ PDSE selected
            const selectedName = normalize(
              getSelectedUserName(selectedTeamMember)
            );

            allOrders = allOrders.filter(o =>
              normalize(o.pdseName) === selectedName
            );
          }

        } else {
          // ✅ Non-HGPD
          const selectedName = normalize(
            getSelectedUserName(selectedTeamMember)
          );

          allOrders = allOrders.filter(o =>
            normalize(o.pdseName) === selectedName
          );
        }
      }
    }

    let result: typeof allOrders = [];

    if (activeTab === "DRAFT") {
      result = allOrders.filter(o =>
        ["draft", "in draft"].includes(o.rawStatus?.toLowerCase() || "")
      );
    } else if (activeTab === "ALL") {
      result = allOrders;
    } else {
      const statusMap: Record<string, string[]> = {
        PENDING: ["Pending", "Processing", "Offline"],
        PARTIALLY_DISPATCHED: ["Partially Dispatched", "Partially Completed"],
        CLOSED: ["Closed", "Completed"],
        DRAFT: ["Draft", "In Draft"],
      };

      const targetStatuses = statusMap[activeTab] || [activeTab];

      result = allOrders.filter(o =>
        targetStatuses.some(
          status => o.rawStatus?.toLowerCase() === status.toLowerCase()
        )
      );
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        o =>
          o.customerName?.toLowerCase().includes(query) ||
          o.orderId?.toLowerCase().includes(query)
      );
    }

    return result;
  }, [
    optimisticOrders,
    normalizedOrders,
    filteredDrafts,
    activeTab,
    searchQuery,
    selectedTeamMember,
    pdsmSelfCode,
    teamUsers,
  ]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: filteredDrafts.length + normalizedOrders.length + optimisticOrders.length,
      DRAFT: filteredDrafts.length,
      PENDING: optimisticOrders.length,  // treat Synced as pending-like
      PARTIALLY_DISPATCHED: 0,
      CLOSED: 0,
    };

    normalizedOrders.forEach((order: any) => {
      const status = order.rawStatus?.toUpperCase();
      if (status === 'PENDING') counts.PENDING++;
      else if (status === 'PARTIALLY_DISPATCHED' || status === 'PARTIALLY COMPLETED') counts.PARTIALLY_DISPATCHED++;
      else if (status === 'CLOSED' || status === 'COMPLETED') counts.CLOSED++;
    });

    return counts;
  }, [normalizedOrders, filteredDrafts, optimisticOrders]);

  const handleFilterApply = (values: any) => {
    if (values.dateRange) {
      setOrderDateRange(values.dateRange);
    }
    setSelectedRangeOption(values.lastDispatch || "Custom");
    setApiFlag(values.lastDispatch ? "Dispatch" : "Creation");
  };


  const handleResetDateRange = () => {
    setOrderDateRange({
      startDate: new Date(new Date().setDate(new Date().getDate() - 90)).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
    });
    setSelectedRangeOption(undefined);
    setApiFlag("Creation");
  };

  const formattedDateRange = useMemo(() => {
    const start = new Date(orderDateRange.startDate);
    const end = new Date(orderDateRange.endDate);

    // Helper to format date as "DD MMM"
    const formatDate = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

    return `${formatDate(start)} - ${formatDate(end)} ${end.getFullYear()}`;
  }, [orderDateRange]);

  const handleViewOrder = (order: any) => {
    // console.log('order :>> ', order);
    if (order.rawStatus === 'DRAFT') {
      router.push({
        pathname: '/pdse/(stack)/take-order/take-order-screen',
        params: {
          customerId: order.orderId,
          customerName: order.customerName,
        }
      });
      return;
    }
    router.push({
      pathname: '/pdse/(stack)/order/order-details-screen',
      params: { orderData: JSON.stringify(order), draft: 'false', isSyncItem: order.statuses[0].label === "Synced" ? true : false, }
    });
  };

  const extractAllPdse = (users: any[]): string[] => {
    let result: string[] = [];

    users.forEach((user) => {
      if (user.teamRole === "PDSE") {
        result.push(user.teamCode);
      }

      if (user.teamUsers?.length) {
        result = result.concat(extractAllPdse(user.teamUsers));
      }
    });

    return result;
  };

  const renderTeam = (users: any[], level = 0) => {
    return users.map((user: any) => (
      <View key={user.teamCode}>

        <TouchableOpacity
          style={[
            teamModalStyles.optionRow,
            { paddingLeft: 20 + level * 20 }
          ]}
          onPress={() => setPendingTeamMember(user.teamCode)}
        >
          <View style={[
            teamModalStyles.radio,
            pendingTeamMember === user.teamCode && teamModalStyles.radioSelected
          ]}>
            {pendingTeamMember === user.teamCode && (
              <View style={teamModalStyles.radioDot} />
            )}
          </View>

          <Text style={teamModalStyles.optionText}>
            {user.teamName}
          </Text>

          {/* Dynamic badge */}
          <View style={
            user.teamRole === "PDSE"
              ? teamModalStyles.pdseBadge
              : teamModalStyles.pdsmBadge
          }>
            <Text style={
              user.teamRole === "PDSE"
                ? teamModalStyles.pdseBadgeText
                : teamModalStyles.pdsmBadgeText
            }>
              {user.teamRole}
            </Text>
          </View>
        </TouchableOpacity>

        {/* recursive children */}
        {user.teamUsers?.length > 0 &&
          renderTeam(user.teamUsers, level + 1)}

        <View style={teamModalStyles.divider} />
      </View>
    ));
  };


  return (
    <SafeAreaView style={styles.container}>
      <HomeHeader
        onSearchPress={() => router.push('/pdse/(stack)/customer-search/customer-search-screen')}
        onProfilePress={() => router.push('/pdse/(stack)/user-profile/user-profile-screen')}
      />

      {/* Header Row */}
      <View style={styles.headerRow}>
        <Text style={styles.heading}>My Orders</Text>

        {/* <TouchableOpacity style={styles.catalogBtn}>
          <Feather name="file-text" size={20} />
          <Text style={styles.catalogText}>Catalog</Text>
        </TouchableOpacity> */}
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={14} color="#666" />
        <TextInput
          placeholder="Search by customer name or order ID"
          placeholderTextColor="#999"
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Tabs */}
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer} >
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab.value}
              onPress={() => setActiveTab(tab.value)}
              style={[
                styles.tab,
                activeTab === tab.value && styles.activeTab,
              ]}>
              <Text
                style={
                  activeTab === tab.value
                    ? styles.activeTabText
                    : styles.tabText
                }
              >
                {tab.label} ({tabCounts[tab.value] || 0})
              </Text>
            </TouchableOpacity>
          ))}

        </ScrollView>
      </View>

      {/* Date Row */}
      <View style={[styles.dateRow, { justifyContent: userRole !== 'PDSE' ? 'flex-start' : 'space-between' }]}>
        {userRole === 'PDSE' && <Text style={styles.monthText}>{formattedDateRange}</Text>}

        <TouchableOpacity
          style={styles.dateRange}
          onPress={() => setShowFilterSheet(true)}
        >
          <Text style={styles.dateRangeText}>Filter</Text>
          <Feather name="sliders" size={16} />
          {selectedRangeOption && (
            <TouchableOpacity onPress={handleResetDateRange}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </TouchableOpacity>
        {userRole !== 'PDSE' && (
          <TouchableOpacity
            style={[styles.dateRange, { marginLeft: 16 }]}
            onPress={() => {
              setPendingTeamMember(selectedTeamMember);
              setShowTeamModal(true);
            }}
          >
            <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '500', fontSize: 14 }}>
              {selectedTeamMember === null
                ? 'Entire Team'
                : selectedTeamMember === 'SELF'
                  ? `${pdsmSelfName || 'Me'} (Me)`
                  : getSelectedUserName(selectedTeamMember) || 'Team Member'}
            </Text>
            <Feather name="chevron-down" size={16} color="#1E1E1E" />
          </TouchableOpacity>
        )}
      </View>

      {/* Orders List */}
      {filteredOrders.length > 0 ? (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.orderId.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item }) => (
            <OrderCard order={item} onViewOrder={() => handleViewOrder(item)} role={userRole} />
          )}
          refreshing={isRefreshing}
          onRefresh={() => fetchOrders()} // manual pull-to-refresh
          ListFooterComponent={
            isLoading || isRefreshing ? (
              <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                <ActivityIndicator size="large" color={appTheme.COLORS.color1E1E1E || "#000"} />
              </View>
            ) : null
          }
          ListEmptyComponent={
            isRefreshing ? null : ( // don't show empty text during refresh
              <Text style={styles.noDataTxt}>No Orders Found</Text>
            )
          }
        />
      ) : isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 }}>
          <ActivityIndicator size="large" color={appTheme.COLORS.primary || "#000"} />
        </View>
      ) : (
        <Text style={styles.noDataTxt}>No Orders Found</Text>
      )}

      <OrdersFilterBottomSheet
        visible={showFilterSheet}
        onClose={() => setShowFilterSheet(false)}
        onApply={handleFilterApply}
        initialValues={{
          lastDispatch: selectedRangeOption !== "Custom" ? selectedRangeOption : undefined,
          dateRange: orderDateRange,
        }}
      />

      {/* Team Filter Modal */}
      <EmptyModalComponent
        visible={showTeamModal}
        onClose={() => setShowTeamModal(false)}
      >
        <View style={teamModalStyles.sheet}>
          {/* Header */}
          <View style={teamModalStyles.header}>
            <Text style={teamModalStyles.title}>View Orders Taken By :</Text>
            <TouchableOpacity onPress={() => setShowTeamModal(false)}>
              <Ionicons name="close" size={20} color="#1E1E1E" />
            </TouchableOpacity>
          </View>

          <View style={teamModalStyles.divider} />

          {/* Entire Team option */}
          <TouchableOpacity
            style={teamModalStyles.optionRow}
            onPress={() => setPendingTeamMember(null)}
            activeOpacity={0.7}
          >
            <View style={[teamModalStyles.radio, pendingTeamMember === null && teamModalStyles.radioSelected]}>
              {pendingTeamMember === null && <View style={teamModalStyles.radioDot} />}
            </View>
            <Text style={teamModalStyles.optionText}>Entire Team</Text>
          </TouchableOpacity>

          {/* PDSM self option */}
          <TouchableOpacity
            style={teamModalStyles.optionRow}
            onPress={() => setPendingTeamMember('SELF')}
            activeOpacity={0.7}
          >
            <View style={[teamModalStyles.radio, pendingTeamMember === 'SELF' && teamModalStyles.radioSelected]}>
              {pendingTeamMember === 'SELF' && <View style={teamModalStyles.radioDot} />}
            </View>
            <Text style={teamModalStyles.optionText}>
              {pdsmSelfName || 'Me'}{' '}
              <Text style={{ fontWeight: '700' }}>(Me)</Text>
            </Text>
          </TouchableOpacity>

          {/* Divider before PDSE list */}
          {teamUsers.length > 0 && <View style={teamModalStyles.divider} />}

          {/* PDSE members */}
          {/* {teamUsers.map((user) => (
            <TouchableOpacity
              key={user.code}
              style={teamModalStyles.optionRow}
              onPress={() => setPendingTeamMember(user.code)}
              activeOpacity={0.7}
            >
              <View style={[teamModalStyles.radio, pendingTeamMember === user.code && teamModalStyles.radioSelected]}>
                {pendingTeamMember === user.code && <View style={teamModalStyles.radioDot} />}
              </View>
              <Text style={teamModalStyles.optionText}>{user.name}</Text>
              <View style={teamModalStyles.pdseBadge}>
                <Text style={teamModalStyles.pdseBadgeText}>PDSE</Text>
              </View>
            </TouchableOpacity>
          ))} */}

          {/* HGPD → Grouped View */}
          {(userRole === "HGPD" || userRole === "TPSM") ? (
            renderTeam(teamUsers)
          ) : (
            teamUsers.map((user) => (
              <TouchableOpacity
                key={user.code}
                style={teamModalStyles.optionRow}
                onPress={() => setPendingTeamMember(user.code)}
              >
                <View style={[
                  teamModalStyles.radio,
                  pendingTeamMember === user.code && teamModalStyles.radioSelected
                ]}>
                  {pendingTeamMember === user.code && (
                    <View style={teamModalStyles.radioDot} />
                  )}
                </View>

                <Text style={teamModalStyles.optionText}>{user.name}</Text>

                <View style={teamModalStyles.pdseBadge}>
                  <Text style={teamModalStyles.pdseBadgeText}>PDSE</Text>
                </View>
              </TouchableOpacity>
            ))
          )}

          <View style={teamModalStyles.divider} />

          {/* Apply Button */}
          <TouchableOpacity
            style={teamModalStyles.applyBtn}
            onPress={() => {
              setSelectedTeamMember(pendingTeamMember);
              setShowTeamModal(false);
            }}
          >
            <Text style={teamModalStyles.applyBtnText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </EmptyModalComponent>

    </SafeAreaView>
  );
};

export default OrdersTabScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },

  /* Header */
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
  },
  heading: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 20,
    lineHeight: 20,
  },
  catalogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  catalogText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 14,
    textDecorationLine: 'underline',
  },

  /* Search */
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
  },

  /* Tabs */
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  tab: {
    marginRight: 20,
    // paddingBottom: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#000',
  },
  tabText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 16,
  },
  activeTabText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 16,
  },

  /* Date */
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  monthText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 14,
  },
  dateRange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
  dateRangeText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  noDataTxt: {
    textAlign: 'center',
    marginTop: 50,
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 20,
    color: appTheme.COLORS.color1E1E1E
  }
})

const teamModalStyles = StyleSheet.create({
  sheet: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 18,
    color: '#1E1E1E',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CCCCCC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: '#1E1E1E',
  },
  radioDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#1E1E1E',
  },
  optionText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 16,
    color: '#1E1E1E',
    flex: 1,
  },
  pdseBadge: {
    backgroundColor: '#FDE8DC',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  pdseBadgeText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '500',
    fontSize: 12,
    color: '#C0541A',
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 4,
  },
  applyBtn: {
    marginTop: 20,
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  applyBtnText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 16,
    color: '#FFF',
  },

  pdsmBadge: {
    backgroundColor: '#E8D9F8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  pdsmBadgeText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '500',
    fontSize: 12,
    color: '#6B3FA0',
  },
})