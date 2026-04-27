import UntouchedCustomerIcon from '@/assets/images/svg/UntouchedCustomerIcon.svg';
import appTheme, { FONT_FAMILY } from '@/constants/theme';
import CustomerOverviewCard from '@/features/dashboard/components/CustomerOverviewCard';
import DashboardCard from '@/features/dashboard/components/DashboardCard';
import FilterButton from '@/features/dashboard/components/FilterButton';
import ViewDetailsButton from '@/features/dashboard/components/ViewDetailsButton';
import { SIZES } from '@/features/dashboard/constants';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ActivitiesPerformedCard from '../../components/ActivitiesPerformedCard';
import DashboardHeader from '../../components/DashboardHeader';
import TopCustomersBarChart from '../../components/TopCustomersBarChart';

const OPTIONS = [
  'Today',
  'Yesterday',
  'This Week',
  'Last Week',
  'This Month',
  'Last Month',
  'Custom Date Range',
];

export default function CustomerOverviewScreen() {
  const [dateRange, setDateRange] = useState('This Month');


  return (
    <SafeAreaView style={styles.safeArea}>
      <DashboardHeader title="Customer Overview" onBack={()=> router.back()}/>

      <ScrollView contentContainerStyle={{}} showsVerticalScrollIndicator={false}>

        <View style={styles.container}>
          {/* Title + Filter */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>Customer Overview</Text>
            <FilterButton selectedValue={dateRange} onChange={setDateRange} />
          </View>

          {/* Untouched Customers Card */}
          <DashboardCard style={styles.untouchedCard}>
            <View style={styles.containerRow}>

              {/* LEFT SIDE (Icon + Text) */}
              <View style={styles.leftSection}>
                <UntouchedCustomerIcon width={40} height={40} />

                <View style={styles.textContainer}>
                  <Text style={styles.untouchedTitle}>
                    Untouched Customers
                  </Text>


                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Text style={styles.untouchedValue}>
                    100
                    <Text style={styles.totalText}> /462</Text>
                  </Text>
                    <View style={styles.percentContainer}>
                    <Text style={styles.percent}>23%</Text>
                    </View>
                  </View>

                </View>
              </View>

                <ViewDetailsButton onPress={()=> router.push('/pdse/(stack)/dashboard/screens/customer-overview/untouched-customers-screen')}/>
            </View>
          </DashboardCard>

          <CustomerOverviewCard showHeader={false} />

          <DashboardCard>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>
                Customers with Highest Order Value
              </Text>
              <View>
              <ViewDetailsButton text='View All' onPress={() => router.push('/pdse/pdse/(stack)/dashboard/screens/customer-overview/top-customers-screen')} />
              </View>
            </View>
            <TopCustomersBarChart />
          </DashboardCard>

          <ActivitiesPerformedCard />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const renderLegend = (label: string, value: number, color: string) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
    <View
      style={{
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: color,
        marginRight: 8,
      }}
    />
    <Text style={{ flex: 1 }}>{label}</Text>
    <Text style={{ fontWeight: '700' }}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorFFFFFF
  },
  container: {
    paddingHorizontal: SIZES.padding,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  title: {
    fontSize: 20,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: '700',
  },
  untouchedCard: {
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorFFFFFF,
    backgroundColor: appTheme.COLORS.colorE1EBF5,
    shadowColor: appTheme.COLORS.color99ACC16B,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
    padding: 16,
    borderRadius: 16,
  },

  containerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  textContainer: {
    marginLeft: 12,
  },

  untouchedTitle: {
    fontSize: 12,
    color: appTheme.COLORS.color545454,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: '500',
    marginBottom: 4,
  },

  untouchedValue: {
    fontSize: 18,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
  },

  totalText: {
    fontSize: 14,
    fontWeight: '700',
    color: appTheme.COLORS.color545454,
  },
  percentContainer:{
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 12,
    marginStart: 6,
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2
  },
  percent: {
    fontSize: 12,
    fontWeight: '400',
    color: appTheme.COLORS.color1E1E1E,
  },

  viewLink: {
    textDecorationLine: 'underline',
    fontSize: 16,
    color: '#000',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flex: 1
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
    flex: 0.6
  },
});