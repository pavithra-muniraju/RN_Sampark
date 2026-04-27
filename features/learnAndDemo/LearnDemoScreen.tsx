import appTheme from "@/constants/theme";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetLearnDemoDataQuery } from "./api/learnDemoApi";
import LearnDemoHeader from "./components/LearnDemoHeader";
import SectionCard from "./components/SectionCard";

const LearnDemoScreen = () => {
  const { data, isLoading, error } = useGetLearnDemoDataQuery();
  const { customerCode } = useLocalSearchParams();
  const fromCustomerScreen = !!customerCode;
  const [sections, setSections] = React.useState<string[]>([]);

  // ✅ Handle both API response formats safely
  const rawData: Record<string, any[]> =
    data?.data && typeof data.data === "object"
      ? data.data
      : data || {};

  const VIDEO_EXTENSIONS = [".mp4", ".mov", ".avi", ".mkv", ".webm"];
  const isVideo = (url: string) =>
    VIDEO_EXTENSIONS.some((ext) => url?.toLowerCase().endsWith(ext));

  const isVideoFile = (file: any) => isVideo(file.url);

  const filterTopicFiles = (topic: any) => {
    const files = topic.files?.filter(isVideoFile) || [];

    return {
      ...topic,
      files,
    };
  };

  const filterValidTopics = (topics: any[]) =>
    topics
      .map(filterTopicFiles)
      .filter((topic) => topic.files.length > 0);

  const learnDemoData = React.useMemo(() => {
    if (!fromCustomerScreen) return rawData;

    const result: Record<string, any[]> = {};

    for (const [section, topics] of Object.entries(rawData)) {
      const filteredTopics = filterValidTopics(topics);

      if (filteredTopics.length > 0) {
        result[section] = filteredTopics;
      }
    }

    return result;
  }, [rawData, fromCustomerScreen]);

  React.useEffect(() => {
    if (learnDemoData && typeof learnDemoData === "object" && Object.keys(learnDemoData).length > 0) {
      setSections(Object.keys(learnDemoData));
    }
  }, [learnDemoData]);

  const renderSection = ({ item }: { item: string }) => {
    return (
      <SectionCard
        key={item}
        title={item}
        onPressAllTopics={() =>
          router.push({
            pathname: "/pdse/(stack)/learnAndDemo/topics-screen",
            params: {
              section: item,
              topics: JSON.stringify(learnDemoData?.[item] || []),
              customerCode: customerCode || null,
            },
          })
        }
      />
    );
  };

  // 🔄 Loading State
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <LearnDemoHeader />
        <View>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ❌ Error State
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <LearnDemoHeader />
        <View>
          <Text>Something went wrong</Text>
        </View>
      </SafeAreaView>
    );
  }

  const emptyComponent = () => {
    if (isLoading) {
      return null
    } else {
      return (
        <View>
          <Text>No content available</Text>
        </View>
      )
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <LearnDemoHeader />

      <FlatList
        data={sections}
        keyExtractor={(item) => item}
        renderItem={renderSection}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={emptyComponent}
      />
    </SafeAreaView>
  );
};

export default LearnDemoScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  header: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 20,
    color: appTheme.COLORS.color1E1E1E,
  },
});