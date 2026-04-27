import { getName } from "@/services/authStorage.native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const OrderCard = ({ order, isDraft, onViewOrder, role }: any) => {
  // If isDraft prop is provided, use it; otherwise, fallback to order.statuses
  const draft = typeof isDraft === 'boolean' ? isDraft : order.statuses?.[0]?.label === 'In Draft';
  // console.log('ORDER-->', JSON.stringify(order, null, 2));

  // const formatOrderDate = (dateString?: string) => {
  //   if (!dateString) return "";

  //   const date = new Date(dateString);
  //   return date.toLocaleDateString("en-GB", {
  //     day: "2-digit",
  //     month: "short",
  //   });
  // };

  const [userName, setUserName] = useState("");

  useEffect(() => {
  const loadName = async () => {
    const name = await getName();
    setUserName(name || "");
  };

  loadName();
}, []);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";

    const datePart = dateStr.split("T")[0]; // 2026-03-03
    if (!datePart) return "—";

    const [year, month, day] = datePart.split("-");

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    return `${day} ${monthNames[Number(month) - 1]}`;
  };

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return "—";
    const timePart = dateStr.split("T")[1]; // 15:55:27.001Z
    if (!timePart) return "—";
    const [hour, minute] = timePart.split(":");
    return `${hour}:${minute}`
  }


const roleLabel = userName === order?.pdseName ? "PDSM" : "PDSE";
  return (
    <>
      <View style={[styles.card, { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, }]}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <Text style={styles.customerName}>
            {order.customerName}
          </Text>
          <Text style={styles.dateText}>{formatDate(order?.placedDateTime)}</Text>
        </View>

        {/* Draft subtitle */}
        {draft ? (
          <Text style={styles.draftMessage}>
            {order.meta?.draftMessage}
          </Text>
        ) : (
          <Text style={styles.orderId}>Order ID {order.orderId}</Text>
        )}

        {/* Status pills */}
        <View style={styles.statusRow}>
          {order.statuses.map((status: any, index: any) => {
            if (status.label === 'Payment Received') {
              return (
                <View key={index} style={styles.paymentBadge}>
                  <Ionicons
                    name="checkmark-circle"
                    size={14}
                    color="#1A9A44"
                  />
                  <Text style={styles.badgeText}>
                    {status.label}
                  </Text>
                </View>
              );
            }

            if (status.label === 'In Draft') {
              return (
                <View key={index} style={styles.draftBadge}>
                  <Text style={styles.badgeText}>In Draft</Text>
                </View>
              );
            }

            return (
              <View key={index} style={styles.partialBadge}>
                <Text style={styles.badgeText}>
                  {status.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Footer */}
        <View style={styles.footerRow}>
          <Text style={styles.orderValue}>
            Order value{' '}
            <Text style={styles.price}>
              ₹{Number(order.orderValue).toFixed(2)}
            </Text>
          </Text>

          <TouchableOpacity onPress={onViewOrder}>
            {draft ? <Text style={styles.viewOrder}>View Cart</Text> : <Text style={styles.viewOrder}>View Order</Text>}
          </TouchableOpacity>
        </View>
      </View>
    {role !== "PDSE" && (
  <View
    style={[
      styles.card,
      {
        borderTopWidth: 0,
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        backgroundColor: "#E1EBF5",
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
      },
    ]}
  >
    <Text style={styles.customerName}>
      {draft
        ? order.meta?.draftMessage
        : `Order Taken by ${order?.pdseName || "Unknown"}`}
    </Text>

    {!draft && (
      <Text
        style={{
          padding: 4,
          paddingHorizontal: 8,
          backgroundColor: "#767BF124",
          borderRadius: 30,
          marginLeft: 10,
        }}
      >
      {roleLabel}
      </Text>
    )}
  </View>
)}
    </>
  );
};


export default OrderCard;

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    // marginBottom: 12,
    borderBottomWidth: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  customerName: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '600',
    fontSize: 16,
    textTransform: 'capitalize',
  },
  dateText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
  },
  orderId: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
    marginTop: 4,
  },

  statusRow: {
    flexDirection: 'row',
    columnGap: 8,
    marginTop: 12,
  },
  partialBadge: {
    backgroundColor: '#767BF124',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 30,
  },
  paymentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 4,
    backgroundColor: '#E7FFEE',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 30,
  },
  badgeText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 12,
    textTransform: 'capitalize',
  },

  footerRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  orderValue: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 12,
  },
  price: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 16,
  },
  viewOrder: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  draftBadge: {
    backgroundColor: '#FFF3CC',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 30,
  },
  draftMessage: {
    marginTop: 4,
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
    color: '#555',
  },


})