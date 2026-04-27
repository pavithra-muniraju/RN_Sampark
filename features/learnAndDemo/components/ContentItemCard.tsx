import appTheme from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Share, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DownloadIcon from '../../../assets/images/svg/DownloadIcon.svg';
import FileIcon from '../../../assets/images/svg/FileIcon.svg';

const getFileType = (url: string) => {
  if (url.includes(".mp4")) return "video";
  if (url.includes(".jpg") || url.includes(".png")) return "image";
  if (url.includes(".pdf")) return "pdf";
  return "file";
};

const ContentItemCard = ({ item, onPress }: any) => {
  const type = getFileType(item.url);

  const handleShareLink = async (item: any) => {
    try {
      await Share.share({
        message: item.url, // ✅ This is what WhatsApp/Telegram will use
        url: item.url,     // iOS uses this
        title: item.fileName || "Check this out",
      });
    } catch (error) {
      console.log("Share error:", error);
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(item, type)}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{item.fileName}</Text>
          <Text style={styles.desc}>{item.description}</Text>
        </View>

        <TouchableOpacity onPress={() => handleShareLink(item)}>
          <Ionicons name="share-social-outline" size={20} />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <View style={styles.right}>
          {
            type === "video" ? (
              <Ionicons name="play-circle-outline" size={16} color={appTheme.COLORS.color545454} />)
              :
              (<FileIcon width={16} height={16} />)
          }
          <Text style={styles.size}>{item.size}</Text>
        </View>

        <View style={styles.right}>
          <Text style={styles.size}>Save Offline</Text>
          <DownloadIcon width={16} height={16} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ContentItemCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },
  headerRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  title: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
  },
  desc: {
    fontSize: 10,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    color: appTheme.COLORS.color545454,
    marginTop: 4,
  },
  footer: {
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    padding: 10,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: 'center'
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  size: {
    fontSize: 10,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    color: appTheme.COLORS.color545454,
  },
});