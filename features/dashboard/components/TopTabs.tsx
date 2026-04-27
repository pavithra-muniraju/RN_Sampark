import appTheme from '@/constants/theme';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface TopTabsProps {
  tabs: string[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TopTabs = ({ tabs, activeTab, setActiveTab }: TopTabsProps) => (
  <View style={styles.tabsContainer}>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.tabsRow}
    >
      {tabs.map(tab => (
        <TouchableOpacity key={tab} style={styles.tabBtn} onPress={() => setActiveTab(tab)}>
          <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          <View style={[styles.tabIndicator, activeTab !== tab && styles.tabIndicatorInActive]} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  tabsContainer: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderBottomWidth: 1,
    borderBottomColor: '#DEDEDE',
    marginBottom: 8,
  },
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingHorizontal: 15,
    flexGrow: 1,
  },
  tabBtn: {
    alignItems: 'center',
    marginTop: 12,
    paddingHorizontal: 4,
    marginRight: 5
  },
  tabText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#111',
    fontWeight: 'bold',
  },
  tabIndicator: {
    height: 3,
    backgroundColor: '#111',
    borderRadius: 2,
    marginTop: 6,
    width: '100%',
    minWidth: 60,
  },
  tabIndicatorInActive: {
    backgroundColor: 'transparent',
  }
});

export default TopTabs;
