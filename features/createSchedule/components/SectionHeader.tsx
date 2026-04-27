import appTheme from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props{
    title: string,
    count: number,
}

const SectionHeader = ({title,count}:Props) => {
  return (
         <View style={styles.headerRow}>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{count}</Text>
            </View>
          </View>
  )
}

export default SectionHeader

const styles = StyleSheet.create({
     headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 10,
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },

  countBadge: {
    backgroundColor: "#000",
    borderRadius: 12,
    paddingHorizontal: 8,
    marginLeft: 8,
  },

  countText: {
    color: "#fff",
    fontSize: 12,
  },
})