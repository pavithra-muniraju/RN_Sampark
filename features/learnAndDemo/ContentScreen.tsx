import appTheme from "@/constants/theme";
import { getPdseCodeSync } from "@/services/authStorage.native";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSaveLearnDemoMutation } from "./api/learnDemoApi";
import ContentItemCard from "./components/ContentItemCard";
import LearnDemoHeader from "./components/LearnDemoHeader";
import MediaViewerModal from "./components/MediaViewerModal";
import TopicCard from "./components/TopicCard";

const ContentScreen = () => {
  const { title, files, demoItem, customerCode } = useLocalSearchParams<{
    files: string;
    title: string;
    demoItem: string;
    customerCode: string;
  }>();

  const parsedFiles = JSON.parse(files);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [type, setType] = useState("");
  const [visible, setVisible] = useState(false);
  const [saveLearnDemo] = useSaveLearnDemoMutation();

  const handlePress = (item: any, type: string) => {
    if (customerCode) {
      triggerEvent(item);
    }
    setSelectedItem(item);   // ✅ ALWAYS SET
    setType(type);
    setVisible(true);        // ✅ ALWAYS OPEN MODAL
  };

  const triggerEvent = async (item: any) => {
    try {
      const pdse_code = getPdseCodeSync() ?? '';
      const resource_id = item.id ?? 0;
      const customer_code = customerCode;
      if(!customerCode || !pdse_code) {
        console.log("Missing customer code or pdse code");
        return;
      }

      const payload = {
        pdse_code,
        customer_code,
        resource_id
      };

      await saveLearnDemo(payload).unwrap();

      console.log("Demo event Saved successfully");
    } catch (error) {
      console.log("Error saving:", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LearnDemoHeader title={title} />

      <View style={{ marginBottom: -10 }}>
        <TopicCard item={JSON.parse(demoItem)} onPress={() => null}
          customCardStyle={{ backgroundColor: appTheme.COLORS.colorF4F8FC }}
          customImageBackground={appTheme.COLORS.colorFFFFFF}
        />
      </View>


      <FlatList
        data={parsedFiles}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ContentItemCard item={item} onPress={handlePress} />
        )}
      />

      <MediaViewerModal
        visible={visible}
        item={selectedItem}
        type={type}
        onClose={() => setVisible(false)}
      />
    </SafeAreaView>
  );
};

export default ContentScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
});