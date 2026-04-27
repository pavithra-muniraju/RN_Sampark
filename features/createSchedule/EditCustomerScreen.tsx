import { getPdseCodeSync, getRole, getUserId } from "@/services/authStorage";
import { showWarning } from "@/utils/toast";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  StatusBar,
  StyleSheet,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import PrimaryButton from "@/components/mobile/PrimaryButton";
import appTheme from "@/constants/theme";
import AddCustomerButton from "./components/AddCustomerButton";
import CreateScheduleHeader from "./components/CreateScheduleHeader";
import EditCustomerCard from "./components/EditCustomerCard";
import RemoveCustomerBottomSheet from "./components/RemoveCustomerBottomSheet";
import SectionHeader from "./components/SectionHeader";

type Customer = {
  id: string;
  name: string;
  code: string;
};

const EditCustomerScreen = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showRemoveSheet, setShowRemoveSheet] = useState<boolean>(false);
  const [customerToRemove, setCustomerToRemove] = useState<string | null>(null);

  const [customersList, setCustomersList] = useState<Customer[]>([]);

  const { selectedCustomers, selectedDates, month, year, selectedUser, selectedUserName, allSchedules, role:currentUserRole } = useLocalSearchParams<{
    selectedCustomers?: string;
    selectedDates?: string;
    month?: string;
    year?: string;
    selectedUser?: string;
    selectedUserName?: string;
    allSchedules?: string;
    role?: string;
  }>();

  const headerTitle = useMemo(() => {
    try {
      const monthIdx = Number.parseInt(month ?? "0", 10);
      const yearNum = Number.parseInt(year ?? String(new Date().getFullYear()), 10);
      const monthName = new Date(yearNum, monthIdx).toLocaleString("default", { month: "long" });
      return monthName;
    } catch (e) {
      console.log('e :>> ', e);
      return "Edit Customers";
    }
  }, [month, year]);

useEffect(() => {
  if (selectedCustomers) {
    try {
      const parsed = JSON.parse(selectedCustomers);

      const newCustomers = parsed.map((c: any) => ({
        id: String(c.id),
        name: c.name,
        code: c.customerCode || String(c.id),
      }));

      // ✅ MERGE PROPERLY (FINAL FIX)
      setCustomersList(prev => {
        const map = new Map(prev.map(item => [item.id, item]));

        newCustomers.forEach((c: any) => {
          map.set(c.id, c); // overwrite or add
        });

        return Array.from(map.values());
      });

    } catch (e) {
      console.error("Failed to parse selectedCustomers", e);
    }
  }
}, [selectedCustomers]);

  const handleSaveChanges = async () => {
    if (customersList.length === 0) {
      showWarning({
        title: "Validation",
        message: "Please add at least one customer",
        position: "top",
      });
      return;
    }

    const role = await getRole();
    const userId = await getUserId();
    const pdseCode = getPdseCodeSync();

    // Cumulative scheduling logic: merge current list into allSchedules map
    let schedulesMap: Record<string, Customer[]> = {};
    if (allSchedules) {
      try { schedulesMap = JSON.parse(allSchedules); } catch { }
    }

    const currentSelectedDates = JSON.parse(selectedDates ?? "[]") as number[];
    currentSelectedDates.forEach(day => {
      schedulesMap[String(day)] = customersList;
    });

    const updatedAllSchedules = JSON.stringify(schedulesMap);

    // Navigate to ScheduleCalendarScreen with the updated comprehensive schedule map
    router.navigate({
      pathname: "/pdsm/(stack)/create-schedule/schedule-calendar-screen",
      params: {
        month: month ?? "",
        selectedUser: selectedUser ?? "",
        selectedUserName: selectedUserName ?? "",
        allSchedules: updatedAllSchedules,
        pdseCode: pdseCode ?? "",
        userId: userId ?? "",
        // source: role === "PDSM" ? "PDSM" : "PDSE",
        source: role,
        role: currentUserRole ?? role ?? "",
      },
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const renderItem = ({ item }: { item: Customer }) => {
    return (
      <EditCustomerCard
        customer={item}
        expanded={expandedId === item.id}
        onToggle={() => toggleExpand(item.id)}
        onTrash={() => {
          setCustomerToRemove(item.id);
          setShowRemoveSheet(true);
        }}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <CreateScheduleHeader title={headerTitle} />
      <SectionHeader title='Customers Listing' count={customersList.length} />

      <AddCustomerButton
        onPress={() => {
          router.push({
            pathname: "/pdsm/(stack)/create-schedule/add-customer-screen",
            params: {
              updatedCustomers: JSON.stringify(customersList),
              selectedDates,
              month,
              year,
              selectedUser,
              selectedUserName,
               allSchedules,
               role: currentUserRole
            },
          });
        }}
      />

      <FlatList
        data={customersList}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      />

      <View style={styles.footer}>
        <PrimaryButton
          title="Save Changes"
          onPress={handleSaveChanges}
          disabled={customersList.length === 0}
        />
      </View>

      {
        showRemoveSheet &&
        <RemoveCustomerBottomSheet
          visible={showRemoveSheet}
          onCancel={() => {
            setShowRemoveSheet(false);
            setCustomerToRemove(null);
          }}
          onRemove={() => {
            if (customerToRemove) {
              setCustomersList(prev => prev.filter(c => c.id !== customerToRemove));
            }
            setShowRemoveSheet(false);
            setCustomerToRemove(null);
          }}
        />
      }

    </SafeAreaView>
  );
};

export default EditCustomerScreen;

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },

  footer: {
    position: "absolute",
    bottom: 50,
    width: "100%",
    padding: 20,
    backgroundColor: "#fff",
  },
});