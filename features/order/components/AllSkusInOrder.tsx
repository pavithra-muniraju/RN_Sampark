import { StyleSheet, Text, View } from 'react-native';
import SkuDetailsRow from './SkuDetailsRow';

type Props = {
  totalCount: number;
  skus: {
    title: string;
    sku: string;
    quantityText: string;
    price: string;
    unitPrice: string;
    image?: any;
  }[];
};

const AllSkusInOrder = ({ totalCount, skus }: Props) => {
  return (
    <View style={styles.wrapper}>
      {/* Section Heading */}
      <Text style={styles.heading}>
        All SKUs in this Order ({totalCount})
      </Text>

      {/* Card */}
      <View style={styles.card}>
        {skus.map((item, index) => (
          <SkuDetailsRow
            key={index}
            image={item.image}
            title={item.title}
            sku={item.sku}
            quantityText={item.quantityText}
            price={item.price}
            unitPrice={item.unitPrice}
          />
        ))}
      </View>
    </View>
  );
};

export default AllSkusInOrder;

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 24,
  },

  heading: {
    marginHorizontal: 16,
    marginBottom: 12,
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '700',
    fontSize: 18,
    color: '#1E1E1E',
  },

  card: {
    marginHorizontal: 16,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 0,
    paddingHorizontal: 16,
  },
});
