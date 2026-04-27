import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  onPress?: () => void;
};

const SchemeRow = ({ title, onPress }: Props) => {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Ionicons
          name="pricetag-outline"
          size={20}
          color="#1E1E1E"
        />
        <Text style={styles.title}>{title}</Text>
      </View>

      {/* <TouchableOpacity onPress={onPress}>
        <Text style={styles.viewText}>View</Text>
      </TouchableOpacity> */}
    </View>
  );
};

export default SchemeRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },

  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  title: {
    marginLeft: 10,
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '500', // Medium
    fontSize: 14,
    color: '#1E1E1E',
  },

  viewText: {
    fontFamily: 'Archivo-VariableFont_wdth-wght',
    fontWeight: '400',
    fontSize: 14,
    color: '#1E1E1E',
    textDecorationLine: 'underline',
    textTransform: 'capitalize',
  },
});
