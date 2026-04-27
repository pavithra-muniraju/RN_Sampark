import appTheme from "@/constants/theme";
import { HierarchyNode } from "@/redux/slices/authSlice";
import { Ionicons } from "@expo/vector-icons";
import { useRef } from "react";
import {
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { COLORS, FONTS } = appTheme;
const { width, height } = Dimensions.get("window");

interface Props {
  bottomSheetVisible: boolean;
  setBottomSheetVisible: (visible: boolean) => void;
  hierarchy?: HierarchyNode;
  userCode?: string;
}

export const HeirarchyBottomSheet = ({
  bottomSheetVisible,
  setBottomSheetVisible,
  hierarchy,
  userCode,
}: Props) => {
  const horizontalScrollRef = useRef<ScrollView>(null);

  return (
    <Modal
      visible={bottomSheetVisible}
      transparent
      animationType="slide"
      statusBarTranslucent
    >
      {/* Overlay */}
      <TouchableWithoutFeedback onPress={() => setBottomSheetVisible(false)}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      {/* Bottom Sheet */}
      <SafeAreaView edges={["bottom"]} style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Hierarchy</Text>
          <TouchableOpacity onPress={() => setBottomSheetVisible(false)}>
            <Ionicons name="close" size={22} />
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* 🔥 BOTH SCROLL ENABLED */}
        <ScrollView
          style={{ maxHeight: height * 0.6 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          showsHorizontalScrollIndicator={false}
        >
          <ScrollView
            ref={horizontalScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}

            onContentSizeChange={(w) => {
              const viewportWidth = width - 32; // sheet has paddingHorizontal: 16
              if (w > viewportWidth) {
                horizontalScrollRef.current?.scrollTo({
                  x: (w - viewportWidth) / 2,
                  animated: false,
                });
              }
            }}
            contentContainerStyle={styles.treeWrapper}
          >
            {hierarchy ? (
              <TreeNode node={hierarchy} userCode={userCode} />
            ) : (
              <Text>No hierarchy data</Text>
            )}
          </ScrollView>
        </ScrollView>

        <View style={styles.divider} />

        {/* Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => setBottomSheetVisible(false)}
        >
          <Text style={styles.buttonText}>Got It</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </Modal>
  );
};

export default HeirarchyBottomSheet;





/* ================= TREE NODE ================= */

const TreeNode = ({
  node,
  userCode,
}: {
  node: HierarchyNode;
  userCode?: string;
}) => {
  const hasChildren = node.children && node.children.length > 0;
  const isMulti = node.children && node.children.length > 1;
  const isMe = node.userCode === userCode;

  return (
    <View style={styles.nodeContainer}>
      {/* Card */}
      <View style={[styles.card, isMe && styles.highlightCard]}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={16} />
        </View>

        <View>
          <Text style={styles.name}>
            {isMe ? `${node.name} (Me)` : node.name}
          </Text>
          <Text style={styles.role}>{node.role}</Text>
        </View>
      </View>

      {/* Vertical line */}
      {hasChildren && <View style={styles.verticalLine} />}

      {/* Children */}
      {hasChildren && (
        <View
          style={[
            styles.childrenContainer,
            isMulti && styles.multiChildrenRow,
          ]}
        >
          {node.children.map((child, index) => (
            <View key={index} style={styles.childWrapper}>
              {isMulti &&
                <>
                  <View style={[styles.horizontalLine, { marginBottom: 0, width: '58%' }, index % 2 !== 0 ? { marginRight: 88, width: '76%' } : { marginLeft: 74, width: '58%' }]} />
                  <View style={[styles.verticalLine, index % 2 === 0 ? { marginRight: 38 } : { marginLeft: 38 }]} />
                </>
              }
              <TreeNode node={child} userCode={userCode} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
};





/* ================= STYLES ================= */

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  sheet: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    maxHeight: height * 0.85,
    backgroundColor: COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    ...(FONTS.headingH2Bold as any),
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.colorEEEEEE,
    marginVertical: 16,
  },

  treeWrapper: {
    paddingVertical: 10,
    alignItems: "center",
    minWidth: width,
  },

  nodeContainer: {
    alignItems: "center",
  },

  childrenContainer: {
    alignItems: "center",
  },

  multiChildrenRow: {
    flexDirection: "row",
    justifyContent: "center",
  },

  childWrapper: {
    alignItems: "center",
    marginHorizontal: 10,
  },

  verticalLine: {
    width: 0,
    height: 20,
    borderWidth: 1,
    borderColor: COLORS.color8C8C8C,
    borderStyle: "dotted",

    // keep only left border
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomWidth: 0,
  },

  horizontalLine: {
    height: 1,
    width: 40,
    borderWidth: 1,
    borderColor: COLORS.color8C8C8C,
    borderStyle: "dotted",

    // keep only top border
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,

    marginBottom: 10,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.colorFFFFFF,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.colorEEEEEE,
    minWidth: 140,
  },

  highlightCard: {
    borderWidth: 1.5,
    borderColor: COLORS.color1C1C1E,
  },

  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.colorF4F4F4,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  name: {
    ...(FONTS.textParagraph14B as any),
  },

  role: {
    ...(FONTS.textParagraph12MDisable as any),
  },

  button: {
    backgroundColor: COLORS.color1C1C1E,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
  },

  buttonText: {
    ...(FONTS.textParagraph14B as any),
    color: COLORS.colorFFFFFF,
  },
});