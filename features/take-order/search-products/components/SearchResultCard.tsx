import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { HighlightText } from "./HighlightText";

type Props = {
  image: any;
  name: React.ReactNode; // 👈 allow highlighted text
  sku: string;
  tags?: string;
  badge?: string;
  onPress?: () => void;
  searchText: string; 
};


const SearchResultCard = ({
  image,
  name,
  sku,
  tags,
  badge,
  onPress,
  searchText
}: Props) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      {/* Left Image */}
      <View style={styles.imageWrapper}>
        <Image source={image} style={styles.image} />
        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>

      {/* Middle Content */}
      <View style={styles.content}>
        <Text style={styles.title}>
          {name}
        </Text>

        <Text style={styles.subText}>
          SKU :{" "}
          <HighlightText
            text={sku}
            highlight={searchText}
            style={styles.subText}
            highlightStyle={{ backgroundColor: "yellow" }}
          />
        </Text>

        {tags && (

                  <LinearGradient
                      colors={["#E1EBF5", "#FFFFFF"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.tagContainer}
                  >
                      <Text style={styles.tagText}>{tags}</Text>
                  </LinearGradient>
              )}
          </View>

          {/* Arrow */}
          <Ionicons name="chevron-forward" size={16} color="#111" />
    </TouchableOpacity>
  );
};

export default SearchResultCard;
const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  /* Image */
  imageWrapper: {
    position: "relative",
    marginRight: 12,
  },

  image: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    resizeMode: "contain",
  },

  badge: {
    position: "absolute",
    bottom: -6,
    left: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  badgeText: {
    fontFamily: "Archivo",
    fontSize: 10,
    fontWeight: "600",
    color: "#111",
  },

  /* Content */
  content: {
    flex: 1,
    gap: 4,
  },

  title: {
    fontFamily: "Archivo",
    fontWeight: "600",
    fontSize: 16,
    lineHeight: 16,
    // textTransform: "capitalize",
    color: "#111",
  },

  subText: {
    fontFamily: "Archivo",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 14,
    color: "#6B7280",
  },

  /* Helmet lorem tag */
  tagContainer: {
    alignSelf: "flex-start",
    borderRadius: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "#EEF3F9",
  },

  tagText: {
    fontFamily: "Archivo",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 14,
    color: "#111",
  },
});
