import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect } from "react";
import {
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { WebView } from "react-native-webview";


const MediaViewerModal = ({ visible, onClose, item, type }: any) => {
  const videoUrl = item?.url ?? "";
  const safeUrl = encodeURI(item?.url ?? "");

  const player = useVideoPlayer(videoUrl, (p) => {
    if (videoUrl) p.loop = false;
  });

  useEffect(() => {
    if (!videoUrl) return;

    if (type === "video" && visible) {
      player.play();
    } else {
      player.pause();
    }
  }, [visible, type, videoUrl]);

  if (!item) return null;

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.title}>{item.fileName}</Text>
        </View>

        {/* CONTENT */}
        <View style={{ flex: 1 }}>
          {/* IMAGE */}
          {(type === "image" || type == 'file') && (
            <Image
              source={{ uri: safeUrl }}
              style={styles.media}
              resizeMode="contain"
            />
          )}

          {/* VIDEO */}
          {type === "video" && videoUrl !== "" && (
            <VideoView
              key={videoUrl}
              style={styles.media}
              player={player}
              allowsFullscreen
              allowsPictureInPicture
            />
          )}

          {/* PDF */}
          {type === "pdf" && item?.url && (
            <WebView
              source={{ uri: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(item?.url)}` }}
              style={{ flex: 1 }}
              startInLoadingState
              originWhitelist={["https://docs.google.com"]}

              // 🔒 STRICT SECURITY (BEST)
              javaScriptEnabled={true}
              domStorageEnabled={false}
              allowFileAccess={false}
              allowUniversalAccessFromFileURLs={false}
              webviewDebuggingEnabled={false}
              onShouldStartLoadWithRequest={(request) => {
                return request.url.startsWith("https://docs.google.com");
              }}
              onLoad={() => console.log("PDF loaded")}
              onError={() => {
                console.log("PDF failed → opening externally");
              }}
              renderLoading={() => (
                <Text style={styles.loadingText}>Loading PDF...</Text>
              )}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

export default MediaViewerModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  title: {
    color: "#fff",
    fontSize: 16,
    flexShrink: 1,
  },
  media: {
    flex: 1,
  },
  loadingText: {
    color: "#fff",
    textAlign: "center",
    marginTop: 20,
  },
});