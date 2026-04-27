import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  image?: any;
  title: string;
  sku: string;
  quantityText: string;
  price: string;
  unitPrice: string;
};

const SkuDetailsRow = ({
  image,
  title,
  sku,
  quantityText,
  price,
  unitPrice,
}: Props) => {
  return (
    <View style={styles.container}>
      <Image
        source={image}
        style={styles.image}
        resizeMode="contain"
      />

      <View style={styles.middle}>
        <Text style={styles.title} numberOfLines={1}>{title?.replace(/"/g, "") ?? { title }}
        </Text>
        <Text style={styles.sku}>SKU {sku}</Text>
        {/* <Text style={styles.quantity}>{quantityText}</Text> */}
      </View>

      <View style={styles.right}>
        {/* <Text style={styles.price}>{price}</Text> */}
        <Text style={styles.unitPrice}>{unitPrice}</Text>
      </View>
    </View>
  );
};

export default SkuDetailsRow;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#EEE',
  },
  image: {
    width: 44,
    height: 44,
    marginRight: 12,
  },
  middle: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '600',
    fontSize: 16,
    color: '#1E1E1E',
    marginBottom: 4,
  },
  sku: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
    color: '#545454',
    marginBottom: 4,
  },
  quantity: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
    color: '#545454',
  },
  right: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginLeft: 8,
  },
  price: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '600',
    fontSize: 14,
    color: '#1E1E1E',
    marginBottom: 4,
  },
  unitPrice: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
    color: '#545454',
  },
});
