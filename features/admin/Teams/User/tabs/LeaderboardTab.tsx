import { COLORS, FONT_FAMILY, FONT_SIZES, SIZES } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronDown, Star } from 'lucide-react-native';
import { useRef } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Stop, LinearGradient as SvgLinearGradient, Text as SvgText } from 'react-native-svg';

import GoldMedalIcon from '@/assets/images/svg/GoldMedalIcon.svg';

const StarIcon = Star as any;
const ChevronDownIcon = ChevronDown as any;

const MOCK_REWARDS = [
  { id: '1', kpi: 'HGPD Range Selling', score: '25 pts' },
  { id: '2', kpi: 'PG Quantity Target Achievement', score: '20 pts' },
  { id: '3', kpi: 'Basket 2 Value Target Achievement', score: '25 pts' },
  { id: '4', kpi: 'Bike Care Products Business', score: '15 pts' },
  { id: '5', kpi: 'HGO Penetration', score: '15 pts' },
  { id: '6', kpi: 'Beat Plan Adherence', score: '16 pts' },
  { id: '7', kpi: 'Scheme Performance', score: '16 pts' },
];

export default function LeaderboardTab() {
  const gradId = useRef(`goldTextGrad-${Math.random().toString(36).slice(2)}`).current; // NOSONAR - UI-only unique ID
  
  const renderItem = ({ item }: { item: typeof MOCK_REWARDS[0] }) => (
    <View style={styles.tableRow}>
      <Text style={styles.kpiName}>{item.kpi}</Text>
      <View style={styles.scoreCell}>
        <StarIcon size={12} color={COLORS.colorF9D84C} fill={COLORS.colorF9D84C} />
        <Text style={styles.scoreText}>{item.score}</Text>
      </View>
    </View>
  );

  // NEW: Extracted the Banner and Table Header into a component for the FlatList
  const renderListHeader = () => (
    <View>
      {/* Gold Medal Banner */}
      <LinearGradient
        colors={['#1E1E1E', '#726839', '#D8C56C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.heroBanner}
      >
        <View style={styles.heroLeft}>
          <GoldMedalIcon width={32} height={44} />
          
          <View style={styles.heroLeftText}>
            <Text style={styles.heroSub}>October Achievement</Text>
            
            <Svg height="20" width="200">
              {/* @ts-ignore */}
              <Defs>
                <SvgLinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <Stop offset="0%" stopColor="#FFFFFF" />
                  <Stop offset="100%" stopColor="#C7A82D" />
                </SvgLinearGradient>
              </Defs>
              <SvgText
                fill={`url(#${gradId})`}
                fontSize={SIZES.fontSizeXXS}
                fontFamily={FONT_FAMILY.ArchivoBold}
                x="0"
                y="15" 
              >
                You won a Gold Medal!
              </SvgText>
            </Svg>
          </View>
        </View>

        <View style={styles.heroRight}>
          <Text style={styles.heroRank}>4th</Text>
          <View style={styles.pointsBadge}>
            <StarIcon size={10} color={COLORS.colorF9D84C} fill={COLORS.colorF9D84C} />
            <Text style={styles.pointsText}>230 pts</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={styles.thText}>KPI's Achieved</Text>
        <Text style={[styles.thText, { textAlign: 'right' }]}>Monthly Score</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      
      <View style={styles.header}>
        <Text style={styles.title}>Rewards and Recognition</Text>
      </View>

      <View style={styles.content}>
        {/* Dropdown Filters (Fixed at the top) */}
        <View style={styles.filtersRow}>
          <Pressable style={styles.dropdownBtn}>
            <Text style={styles.dropdownText}>October 2026</Text>
            <ChevronDownIcon size={14} color={COLORS.color545454} />
          </Pressable>
          <Pressable style={styles.dropdownBtn}>
            <Text style={styles.dropdownText}>Territorial</Text>
            <ChevronDownIcon size={14} color={COLORS.color545454} />
          </Pressable>
        </View>

        {/* Table List (Handles all the scrolling now) */}
        <FlatList
          data={MOCK_REWARDS}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderListHeader} // <-- Added the header component here
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 8 },
  
  header: { borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, paddingBottom: 16, marginBottom: 4 },
  title: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E }, 
  
  content: { flex: 1 },

  // Dropdowns
  filtersRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  dropdownBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: COLORS.colorFFFFFF },
  dropdownText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },

  // Hero Banner
  heroBanner: { borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, marginBottom: 16, maxWidth: 600 },
  heroLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  
  heroLeftText: { marginLeft: 6 },
  heroSub: { fontSize: FONT_SIZES.paragraph5, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.colorFFFFFF, opacity: 0.9, marginBottom: 2 },
  
  heroRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroRank: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.colorFFFFFF },
  
  pointsBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.colorFFFFFF, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16 }, 
  pointsText: { fontSize: FONT_SIZES.paragraph5, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },

  // Table
  tableHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE, marginBottom: 6, maxWidth: 600 },
  thText: { flex: 1, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  
  listContainer: { paddingBottom: 24, maxWidth: 600 },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE },
  
  kpiName: { flex: 1, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  
  scoreCell: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 6 },
  scoreText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E }
});