import appTheme from '@/constants/theme';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import VisitCard from './VisitCard';


type Props = {
  onOpenDateRange: () => void;
  groupedVisits: any;
  dateOption: string;
};

// ✅ NEW: transform function
const transformVisits = (groupedVisits: any) => {
  const result: any = {};

  Object.entries(groupedVisits || {}).forEach(([month, visits]: any) => {
    result[month] = [];

    visits.forEach((visit: any) => {

      // check-out
      if (visit.checkOut) {
        result[month].push({
          id: `${visit.id}-out`,
          date: visit.date,
          checkIn: null,
          checkOut: visit.checkOut,
          farDistance: visit.farDistance,
        });
      }

      // check-in
      if (visit.checkIn) {
        result[month].push({
          id: `${visit.id}-in`,
          date: visit.date,
          checkIn: visit.checkIn,
          checkOut: null,
          farDistance: visit.farDistance,
        });
      }
    });

    // ✅ optional sorting (timeline)
    result[month].sort(
      (a: any, b: any) =>
        new Date(b.checkIn || b.checkOut).getTime() -
        new Date(a.checkIn || a.checkOut).getTime()
    );
  });

  return result;
};

const VisitsTab = ({ onOpenDateRange, groupedVisits, dateOption }: Props) => {
  console.log('GVIST', groupedVisits);

  // ✅ NEW: transformed data
  const transformedVisits = transformVisits(groupedVisits);

  return (
    <>
      {/* Header */}
      <View style={styles.orderHeader}>
        <Text style={styles.schemeMonth}>Visit History</Text>

        <View style={styles.orderFiltersRow}>
          <TouchableOpacity
            style={styles.orderFilterButton}
            onPress={onOpenDateRange}
          >
            <Text style={styles.orderFilterText}>{dateOption || 'Date Range'}</Text>
            <Image
              source={require("./../../assets/images/calendar.png")}
              style={styles.orderFilterIcon}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Visits List */}
      {Object.keys(transformedVisits || {}).length > 0 ? (
        <ScrollView>
          {Object.entries(transformedVisits).map(([month, visits]: any) => (
            <View key={month}>
              <Text style={styles.orderMonth}>{month}</Text>

              <View style={styles.orderCards}>
                {visits.map((visit: any) => (
                  <VisitCard
                    key={visit.id}
                    date={visit.date}
                    checkIn={visit.checkIn}
                    checkOut={visit.checkOut}
                    farDistance={visit.farDistance}
                  />
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      ) : (
        <Text style={styles.emptyText}>No visits found</Text>
      )}
    </>
  )
}

export default VisitsTab;

const styles = StyleSheet.create({
  orderHeader: {
    width: '100%',
    marginHorizontal: 20,
    marginTop: 20,
  },
  orderFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  schemeMonth: {
    fontSize: 18,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: '500',
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  orderFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  orderFilterText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: '400',
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  orderFilterIcon: {
    height: 16,
    width: 16,
    marginLeft: 7,
  },
  orderMonth: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: '400',
    fontFamily: "Archivo-VariableFont_wdth-wght",
    marginTop: 15,
    marginLeft: 10,
  },
  orderCards: {
    marginTop: 15,
  },
  emptyText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: '400',
    fontFamily: "Archivo-VariableFont_wdth-wght",
    marginTop: 15,
    textAlign: 'center',
  }
})