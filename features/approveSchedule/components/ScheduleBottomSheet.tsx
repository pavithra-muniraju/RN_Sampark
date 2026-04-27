import appTheme from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import CustomerCard from "./CustomerCard";

const ScheduleBottomSheet = ({ expanded, onExpand, customers, activeDay, month, onSelectionChange, customerStatusMap
}: any) => {

  console.log('CUSTOMERS--', customers);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleCustomer = (id: string, status?: string) => {
    if (status !== "pending") return; // only pending selectable

    setSelectedIds(prev => {
      const updated = prev.includes(id)
        ? prev.filter(i => i !== id)
        : [...prev, id];

      onSelectionChange?.(updated);
      return updated;
    });
  };

  const selectAll = () => {

    const pendingIds = customers
      .filter((c: any) => c.status === "pending")
      .map((c: any) => c.customerCode);

    let ids: string[] = [];

    if (selectedIds.length !== pendingIds.length) {
      ids = pendingIds;
    }

    setSelectedIds(ids);
    onSelectionChange?.(ids);

  };

  useEffect(() => {
    setSelectedIds([]);
    onSelectionChange?.([]);
  }, [customers]);

  const pendingCustomers = customers.filter((c: any) => c.status === "pending");

  return (
    <View style={[
      styles.sheet,
      expanded ? styles.expanded : styles.collapsed
    ]}>

      <TouchableOpacity
        style={styles.handleContainer}
        onPress={onExpand}
      >
        <View style={styles.handle} />
      </TouchableOpacity>

      <View style={styles.headerRow}>
        
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={styles.title}>
              {activeDay ? `${activeDay} ${month}` : month}
            </Text>
            {(activeDay || expanded) &&
            <View style={styles.countContainer}>
              <Text style={styles.countText}>{customers?.length}</Text>
            </View>
              }
          </View>
      
        {expanded && pendingCustomers.length > 0 &&(
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: 'space-between' }}>

            {/* Select All */}
            <TouchableOpacity
              onPress={selectAll}
              style={styles.selectAll}
            >

              <Text style={styles.selectText}>Select All</Text>
              <Ionicons
                name={selectedIds.length === pendingCustomers.length && pendingCustomers.length > 0
                  ? "checkbox"
                  : "square-outline"}
                size={20}
                color="#1E1E1E"
              />


            </TouchableOpacity>

            {/* <View style={styles.count}>
            <Text style={styles.countText}>{customers?.length}</Text>
          </View> */}

          </View>
        )}
      </View>

      {expanded && (
        <View style={{ marginTop: 15 }}>
          <FlatList
            data={customers}
            keyExtractor={(item: any) => item.customerCode}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <CustomerCard
                data={item}
                status={item.status}
                selected={selectedIds.includes(item.customerCode)}
                onToggle={() => toggleCustomer(item.customerCode, item.status)}
              />
            )}
            contentContainerStyle={{ paddingBottom: 120 }}
          />
        </View>
      )}

    </View>
  );
};

export default ScheduleBottomSheet;


const styles = StyleSheet.create({

  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 80,   // height of BottomActions
  },

  collapsed: {
    height: 110,
  },

  expanded: {
    height: "85%",
  },

  handleContainer: {
    alignItems: "center",
    paddingVertical: 8
  },

  handle: {
    width: 40,
    height: 4,
    borderRadius: 4,
    backgroundColor: "#C7C7C7",
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 6,
    justifyContent: 'space-between'
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1E1E1E",
  },

  count: {
    backgroundColor: "#1E1E1E",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },

  countContainer: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: appTheme.COLORS.color1E1E1E,
    marginLeft: 5,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  countText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontSize: 12,
    fontWeight: "600",
  },
  selectAll: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 10
  },

  selectText: {
    marginRight: 6,
    fontSize: 13,
    color: "#1E1E1E",
    fontWeight: "600",
  }


});