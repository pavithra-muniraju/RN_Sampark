import { EmptyModalComponent } from "@/components/mobile/EmptyModalComponent";
import { Part } from "@/db/partsRepo";
import { Ionicons } from "@expo/vector-icons";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Divider } from "react-native-paper";


type Props = {
  visible: boolean;
  product: Part | null;
  onClose: () => void;
  onAddToCart?: () => void;
  onViewDetails?: (sku_external_id: string) => void;
};

export const ScanResultModal = ({
  visible,
  product,
  onClose,
  onAddToCart,
  onViewDetails,
}: Props) => {
  if (!product) return null;

  return (
    <EmptyModalComponent visible={visible} onClose={onClose} maxHeight="80%">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Scan Result</Text>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={20} />
        </TouchableOpacity>
      </View>

      <View style={{ padding: 20 }}>
        <View style={styles.imageCard}>
          <Image
            source={{ uri: "https://via.placeholder.com/300x200.png" }}
            style={styles.productImage}
          />
        </View>

        <Text style={styles.productTitle}>{product?.name}</Text>

        <Text style={styles.skuText}>
          SKU : {product?.sku_external_id} | {product?.altUom1 ?? ""}
        </Text>

        {/* <LinearGradient
          colors={["#E1EBF5", "#FFFFFF"]}
          style={styles.attributeBox}
        >
          <Ionicons name="car-outline" size={18} />
          <Text>{product.vehicle_model}</Text>
        </LinearGradient> */}

        <View style={styles.priceRow}>
          <Text style={styles.priceText}>₹{product?.price}</Text>
          <TouchableOpacity style={styles.addBtn} onPress={onAddToCart}>
            <Text>Add to Cart</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Divider />

      <TouchableOpacity style={styles.detailsBtn} onPress={()=>onViewDetails && onViewDetails(product.sku_external_id)}>
        <Text>See Product Details</Text>
      </TouchableOpacity>
    </EmptyModalComponent>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", padding: 20 },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  imageCard: { backgroundColor: "#F7F7F7", borderRadius: 16, padding: 12 },
  productImage: { width: "100%", height: 180 },
  productTitle: { fontSize: 22, fontWeight: "700", marginTop: 12 },
  skuText: { color: "#666", marginTop: 4 },
  attributeBox: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  priceText: { fontSize: 20, fontWeight: "700" },
  addBtn: { borderWidth: 1, padding: 10, borderRadius: 8 },
  detailsBtn: {
    padding: 16,
    alignItems: "center",
  },
});
