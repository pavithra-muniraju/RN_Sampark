import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { HIERARCHY_DATA } from './mockData';
import HierarchyNode from '@components/admin/Teams/HierarchyNode';

export default function UserHierarchyScreen() {
  return (
    <View style={styles.container}>
      <FlatList
        data={HIERARCHY_DATA}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <HierarchyNode data={item} isLast={index === HIERARCHY_DATA.length - 1} />
        )}
        contentContainerStyle={{ paddingVertical: 12 }} // Scaled from 16
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12, // Scaled from 16
  }
});