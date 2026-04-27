
import appTheme from "@/constants/theme";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LearnDemoHeader from "./components/LearnDemoHeader";
import TopicCard from "./components/TopicCard";

const TopicsScreen = () => {
  const { topics, customerCode } = useLocalSearchParams();
  const [sortedData, setSortedData] = useState<any[]>([]);
  const parsedTopics = JSON.parse(topics as string);

  const sortData = (type: "alpha" | "date") => {
    let sortedData = [...parsedTopics];
    sortedData.sort((a, b) => {
      if (type === "alpha") {
        return a.subTypeName.localeCompare(b.subTypeName);
      } else {
        return new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime();
      }
    });
    setSortedData(sortedData);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LearnDemoHeader showFilter onSortingChange={(type)=>sortData(type)}  />

      {/* List */}
      <FlatList
        data={ sortedData.length > 0 ? sortedData : parsedTopics}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TopicCard
            item={{
              title: item.subTypeName,
              subtitle: item.description,
              date: `From:${item.fromDate} to ${item.toDate}`,
            }}
            onPress={() =>
              router.push({
                pathname: "/pdse/(stack)/learnAndDemo/content-screen",
                params: {
                  title: item.subTypeName,
                  files: JSON.stringify(item.files),
                  demoItem: JSON.stringify({
                    title: item.subTypeName,
                    subtitle: item.description,
                    date: `From:${item.fromDate} to ${item.toDate}`,
                  }),
                  customerCode: customerCode || null,
                },
              })
            }
          />
        )}
      />
    </SafeAreaView>
  );
};

export default TopicsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
});