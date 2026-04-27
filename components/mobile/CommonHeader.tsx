import appTheme from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Props{
    title: string;
    rightComponent?: React.ReactNode;
}

const CommonHeader = ({title, rightComponent}:Props) => {
  return (
    <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => router.back()}>
            <Feather  name='arrow-left' size={30} color={appTheme.COLORS.color000000}/>
            </TouchableOpacity>
  
            <Text style={styles.headerTitle}>{title}</Text>
          </View>
  
         {rightComponent && (
           <View style={styles.headerRight}>
             {rightComponent}
           </View>
         )}
        </View>
  )
}

export default CommonHeader;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 50,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  backIcon: {
    width: 20,
    height: 20,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    marginLeft: 10,
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
})