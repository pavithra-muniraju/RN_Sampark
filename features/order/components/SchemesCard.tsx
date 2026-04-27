import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  schemes: { title: string; onPress?: () => void }[];
};

const SchemesCard = ({ schemes }: Props) => {
  return (
    <View style={styles.card}>
      {schemes.map((item, index) => (
        <View key={index}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="clipboard-outline" size={20} color="#545454" style={{ marginRight: 10 }} />
              <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '500', fontSize: 14, color: '#1E1E1E' }}>{item.title}</Text>
            </View>
            <TouchableOpacity onPress={item.onPress}>
              <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontWeight: '500', fontSize: 14, color: '#1E1E1E', textDecorationLine: 'underline' }}>View</Text>
            </TouchableOpacity>
          </View>
          {index !== schemes.length - 1 && (
            <View style={styles.divider} />
          )}
        </View>
      ))}

      {/* Footer Info Box */}
      <View style={{ backgroundColor: '#F4F8FC', borderRadius: 8, padding: 12, flexDirection: 'row', marginTop: 4, marginBottom: 12 }}>
        <Ionicons name="sparkles" size={16} color="#1E1E1E" style={{ marginRight: 8, marginTop: 2 }} />
        <Text style={{ fontFamily: 'Archivo-VariableFont_wdth-wght', fontSize: 12, color: '#545454', flex: 1, lineHeight: 18 }}>
          You acheived 2% progress in Scheme Basket 1, and 12% in Scheme Basket 2
        </Text>
      </View>
    </View>
  );
};

export default SchemesCard;

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 0,
    paddingHorizontal: 16,
  },

  divider: {
    height: 1,
    backgroundColor: '#F2F2F2',
  },
});
