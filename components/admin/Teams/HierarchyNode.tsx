import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme'; // 👉 Added FONT_SIZES
import { MinusCircle, PlusCircle, User } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const UserIcon = User as any;
const PlusIcon = PlusCircle as any;
const MinusIcon = MinusCircle as any;

export interface HierarchyNodeProps {
  data: any;
  isLast?: boolean;
}

export default function HierarchyNode({ data, isLast }: Readonly<HierarchyNodeProps>) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = data.children && data.children.length > 0;
  const icon = expanded ? <MinusIcon size={12} color={COLORS.color8C8C8C} /> : <PlusIcon size={12} color={COLORS.color8C8C8C} /> // Scaled from 16

  return (
    <View style={styles.nodeWrapper}>
      {/* Connector lines logic */}
      <View style={styles.nodeMain}>
        {/* Expand/Collapse Toggle */}
        <Pressable 
          style={styles.toggleBtn} 
          onPress={() => setExpanded(!expanded)}
          disabled={!hasChildren}
        >
          {hasChildren ? (
            icon
          ) : (
            <View style={{ width: 16 }} /> 
          )}
        </Pressable>

        {/* Node Card */}
        <View style={styles.card}>
          <View style={styles.avatarPill}>
            <UserIcon size={16} color={COLORS.color1E1E1E} /> 
          </View>
          
          <View style={styles.info}>
            <Text style={styles.name}>{data.name}</Text>
            <Text style={styles.designation}>Designation: {data.designation}</Text>
          </View>
          
          <View style={styles.roleBox}>
            <Text style={styles.roleText}>{data.role}</Text>
          </View>
          
          <View style={styles.rankPill}>
            <Text style={styles.rankText}>{data.rank}</Text>
          </View>
        </View>
      </View>

      {/* Children Container */}
      {expanded && hasChildren && (
        <View style={styles.childrenContainer}>
          {/* Vertical line connecting children */}
          <View style={styles.verticalLine} />
          {data.children.map((child: any, index: number) => (
            <View key={child.id} style={styles.childRow}>
              <View style={styles.horizontalLine} />
              <HierarchyNode data={child} isLast={index === data.children.length - 1} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  nodeWrapper: {
    marginBottom: 16, 
  },
  nodeMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12, 
  },
  toggleBtn: {
    padding: 4, 
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16, // Unified card padding
    borderWidth: 1,
    borderColor: COLORS.colorEEEEEE, // Unified border color
    borderRadius: 8, // Unified border radius
    backgroundColor: COLORS.colorFFFFFF,
    minWidth: 400, // Enough space for content without squishing on deep nests
    gap: 12, // Space between internal columns
  },
  
  // Matched to iconBox styles from Attendance/KPI tabs
  avatarPill: {
    width: 36, 
    height: 36, 
    borderRadius: 8, 
    backgroundColor: COLORS.colorEBFFF1, // Keeping your specific green tint
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  info: {
    flex: 1.5,
  },
  name: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.ArchivoBold,
    color: COLORS.color1E1E1E,
    marginBottom: 2,
  },
  designation: {
    fontSize: SIZES.fontSizeXXS,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color545454,
  },
  
  roleBox: {
    flex: 1,
    justifyContent: 'center',
  },
  roleText: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color1E1E1E,
  },
  
  rankPill: {
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    backgroundColor: COLORS.colorF4F8FC,
    borderRadius: 6, 
    justifyContent: 'center',
  },
  rankText: {
    fontSize: SIZES.fontSizeXXS,
    fontFamily: FONT_FAMILY.ArchivoBold,
    color: COLORS.color1E1E1E,
  },
  
  // Hierarchy lines and spacing
  childrenContainer: {
    marginLeft: 12, 
    marginTop: 16, 
    position: 'relative',
  },
  verticalLine: {
    position: 'absolute',
    left: 0,
    top: -16, 
    bottom: 32, // Adjusted so the line doesn't bleed past the last child
    width: 1,
    borderLeftWidth: 1,
    borderColor: COLORS.colorD9D9D9,
    borderStyle: 'dashed',
  },
  childRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    position: 'relative',
  },
  horizontalLine: {
    width: 24, 
    height: 1,
    borderTopWidth: 1,
    borderColor: COLORS.colorD9D9D9,
    borderStyle: 'dashed',
    marginTop: 34, // Drops the connector line precisely to the middle of the newly padded card
  }
});