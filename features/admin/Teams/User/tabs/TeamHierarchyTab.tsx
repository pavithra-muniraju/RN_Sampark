import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY } from '@/constants/theme';
import { HIERARCHY_DATA } from '../mockData';
import HierarchyNode from '@components/admin/Teams/HierarchyNode';

export default function TeamHierarchyTab() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Team Hierarchy</Text>
      </View>
      
      <View style={styles.content}>
        <FlatList
          data={HIERARCHY_DATA}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <HierarchyNode data={item} isLast={index === HIERARCHY_DATA.length - 1} />
          )}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 8 },
  
  // Matched exactly to ActivityHistoryTab header
  header: { borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, paddingBottom: 16, marginBottom: 4 },
  title: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  
  content: { flex: 1 },
  listContainer: { paddingBottom: 24, paddingTop: 4 } 
});