import appTheme from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  LayoutRectangle,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import SortIcon from '../../../assets/images/svg/SortIcon.svg';

interface Props {
  title?: string;
  showFilter?: boolean;
  onSortingChange?: (type: "alpha" | "date") => void;
}

export default function LearnDemoHeader({
  title,
  showFilter = false,
  onSortingChange,
}: Readonly<Props>) {
  const [filterVisible, setFilterVisible] = useState(false);
  const [layout, setLayout] = useState<LayoutRectangle | null>(null);

  const sortBtnRef = useRef<View>(null);

  const onSortPress = () => {
    sortBtnRef.current?.measureInWindow((x, y, width, height) => {
      setLayout({ x, y, width, height });
      setFilterVisible(true);
    });
  };

  const onSelect = (type: "alpha" | "date") => {
    setFilterVisible(false);
    onSortingChange?.(type);
  };

  return (
    <>
      <View style={styles.headerRow}>
        <View style={styles.left}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#1E1E1E" />
          </TouchableOpacity>
          <Text style={styles.header}>{title ?? "Learn & Demo"}</Text>
        </View>

        {showFilter && (
          <TouchableOpacity
            ref={sortBtnRef}
            style={styles.sortBtn}
            onPress={onSortPress}
          >
            <Text style={styles.sortText}>Sort</Text>
            <SortIcon width={16} height={16} />
          </TouchableOpacity>
        )}
      </View>

      {/* Floating Menu */}
      {filterVisible && layout && (
        <Pressable style={styles.overlay} onPress={() => setFilterVisible(false)}>
          <View
            style={[
              styles.menu,
              {
                top: layout.y + layout.height + 6,
                left: layout.x - 80, // adjust alignment
              },
            ]}
          >
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => onSelect("alpha")}
            >
              <Text style={styles.menuText}>Alphabetically</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => onSelect("date")}
            >
              <Text style={styles.menuText}>Creation Date</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  header: {
    fontSize: 20,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
    flex: 1,
    flexWrap: "wrap",
  },
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  sortText: {
    marginRight: 6,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },

  // Overlay
  overlay: {
    position: "absolute",
    top: Platform.OS === 'ios' ? '0%' : '6%',
    left: -40,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },

  // Menu
  menu: {
    position: "absolute",
    width: 180,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 12,
    paddingVertical: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    zIndex: 1000,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  menuText: {
    fontSize: 12,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },
  divider: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    marginVertical: 4,
  },
});