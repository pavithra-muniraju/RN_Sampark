import appTheme from "@/constants/theme";
import { Image, StyleSheet, Text, View } from "react-native";

export const CustomerBreakdownCard = ({ name, date, amount, title, totalSkus, orderId, imageUri }: any) => {
  const brand = title?.split(' ')[0] || 'HGO'; // Extract HGP/HGO from title
  const initials = name
    ? name.trim().split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
    : '?';
  return (
    <View style={styles.customerCard}>
      <View style={styles.customerTopRow}>
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.customerImage}
          />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
        )}

        <View style={{ flex: 1 }}>
          <Text style={styles.customerName}>{name}</Text>
          <Text style={styles.customerSku}>{brand} + {totalSkus > 0 && totalSkus} other SKUs</Text>
        </View>

        <Text style={styles.customerDate}>{date}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.customerBottomRow}>
        <Text style={styles.amountText}>
          {brand} amount: <Text style={styles.amountValue}>{amount}</Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  customerCard: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  customerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customerImage: {
    width: 50,
    height: 50,
    borderRadius: 12,
    marginRight: 12,
  },
  avatarFallback: {
    width: 50,
    height: 50,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: appTheme.COLORS.colorE1EBF5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: appTheme.COLORS.color1E1E1E,
  },
  customerSku: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
  },
  customerDate: {
    fontSize: 14,
    color: appTheme.COLORS.color545454,
  },
  divider: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    marginVertical: 12,
  },
  customerBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  amountText: {
    fontWeight: '700',
    fontSize: 12,
    color: appTheme.COLORS.color545454,
  },
  viewOrder: {
    textDecorationLine: 'underline',
    fontWeight: '500',
    fontSize: 12,
    color: appTheme.COLORS.color1E1E1E,
    textDecorationStyle: 'solid',
  },
  amountValue: {
    fontWeight: '700',
    fontSize: 16,
    color: appTheme.COLORS.color1E1E1E,
  },
})
