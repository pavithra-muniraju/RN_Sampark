
import KPIIcon from '@/assets/images/svg/KPIIcon.svg';
import appTheme, { FONT_FAMILY } from '@/constants/theme';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import DashboardCard from './DashboardCard';
import ViewDetailsButton from './ViewDetailsButton';


interface TargetsAndAchievementsCardProps {
  /** When provided, the View Details screen will scope data to this specific user code */
  targetUserCode?: string;
}

const TargetsAndAchievementsCard = ({ targetUserCode }: TargetsAndAchievementsCardProps) => {

  const handleNavigation = (tabType: string) => {
    router.push({
      pathname:
        '/pdse/(stack)/dashboard/screens/targets-and-achievements',
      params: {
        tabType: tabType,
        ...(targetUserCode ? { targetUserCode } : {}),
      },
    })
  }
  return (
    <DashboardCard style={styles.container}>
      {/* KPI Performance */}
      <View style={styles.kpiRow} >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <KPIIcon width={24} height={24} />
          <Text style={styles.kpiTitle}>KPI</Text>
        </View>
        <ViewDetailsButton onPress={() => handleNavigation('KPI')} />
      </View>
      {/* Schemes Performance */}
      {/* <TouchableOpacity activeOpacity={0.6} style={styles.kpiRow} onPress={() => handleNavigation('Schemes')}>
        <SchemesIcon width={24} height={24} />
        <Text style={styles.kpiTitle}>Schemes</Text>
      </TouchableOpacity> */}
      {/* Beatplan Adherence */}
      {/* <TouchableOpacity activeOpacity={0.6} style={styles.kpiRow} onPress={() => handleNavigation('Beatplan Adherence')}>
        <Icon width={24} height={24} />
        <Text style={styles.kpiTitle}>Beatplan</Text>
      </TouchableOpacity> */}
    </DashboardCard>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: appTheme.COLORS.colorF4F8FC,
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 0,
    padding: 0
  },
  kpiRow: {
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 8,
    flex: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  kpiTitle: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.ArchivoSemiBold,
  },
});

export default TargetsAndAchievementsCard;
