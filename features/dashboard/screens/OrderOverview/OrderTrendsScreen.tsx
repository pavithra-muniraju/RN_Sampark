import React from "react";
import { ScrollView, StyleSheet } from "react-native";
import RankedListCard from "../../components/RankedListCard";
import TopProductValueCard from "../../components/TopProductValueCard";

const OrderTrends = () => {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <TopProductValueCard />

      <RankedListCard
        title="Top Part Groups"
        subtitle="Most Sold Part Groups"
      />

      <RankedListCard
        title="Top Sub - Part Groups"
        subtitle="Most Sold Sub-Part Groups"
      />

      <RankedListCard
        title="Top Categories"
        subtitle="Most Sold Categories"
        showTabs={false}
      />
    </ScrollView>
  );
};

export default OrderTrends;

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingBottom: 40,
  },
});