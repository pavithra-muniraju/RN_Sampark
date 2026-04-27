import appTheme, { COLORS, FONT_FAMILY, SIZES } from "@/constants/theme";
import { SearchIcon } from '@assets/images/svg/';
import { AlertCircleIcon, ChevronDown, ChevronUp } from 'lucide-react-native';
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import DateRange from "../../../../components/admin/DateRange";

const ChevronDownIcon = ChevronDown as any;
const ChevronUpIcon = ChevronUp as any;
const Mock_Schemes_Data = [
  {
    "name": "Overall Schemes",
    "targetAchieved": 3500,
    "targetPercentage": 31,
    "overallTarget": 11000,
    "incentiveAchieved": 0,
    "incentivePercentage": 0,
    "maxIncentiveAchievable": 1200,
    "id": "1"
  },
  {
    "id": "2",
    "name": "Basket 1 Scheme",
    "targetAchieved": 2000,
    "targetPercentage": 5,
    "overallTarget": 11000,
    "incentiveAchieved": 0,
    "incentivePercentage": 0,
    "maxIncentiveAchievable": 1200
  },
  {
    "id": "3",
    "name": "Clutch assembly kit",
    "targetAchieved": 3500,
    "targetPercentage": 7,
    "overallTarget": 11000,
    "incentiveAchieved": 0,
    "incentivePercentage": 0,
    "maxIncentiveAchievable": 1200
  },
  {
    "id": "4",
    "name": "EBD 1",
    "targetAchieved": 3500,
    "targetPercentage": 20,
    "overallTarget": 11000,
    "incentiveAchieved": 0,
    "incentivePercentage": 0,
    "maxIncentiveAchievable": 1200
  },
  {
    "id": "5",
    "name": "EBD 2",
    "targetAchieved": 3500,
    "targetPercentage": 55,
    "overallTarget": 11000,
    "incentiveAchieved": 0,
    "incentivePercentage": 0,
    "maxIncentiveAchievable": 1200
  }
]

export default function SchemesTab() {

  const [successVisible, setSuccessVisible] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [dateRange, setDateRange] = useState("")
  const [expandedId, setExpandedId] = useState<string | null>('1');

  console.log(dateRange)
  const backgroundColor = (percentage: number) => {
    if (percentage >= 50) return COLORS.color09AE35;
    if (percentage >= 25) return COLORS.colorFFE229;
    return COLORS.colorAC2929;
  }
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Schemes</Text>

      <View style={styles.toolbar}>
        <View style={styles.searchBox}>
          <SearchIcon width={14} height={14} stroke={appTheme.COLORS.color8C8C8C} strokeWidth={2.5} />
          <TextInput placeholder="Search by Scheme Name" style={styles.searchInput} placeholderTextColor={appTheme.COLORS.color8C8C8C} />
        </View>

        <DateRange setDatePickerVisible={setDatePickerVisible} datePickerVisible={datePickerVisible} onSelectDate={setDateRange} />

      </View>

      {successVisible ? (
        <View style={styles.warningContainer}>
          <View style={styles.warningIconBg}>
            <AlertCircleIcon size={28} color={COLORS.colorAC2929} /> {/* Scaled from 24 */}
          </View>

          <Text style={styles.warningTitle}>No Data Found</Text>
          <Text style={styles.warningSubtitle}>
            Details are not updated
          </Text>
        </View>
      ) : (
        <>


          <ScrollView>
            {Mock_Schemes_Data.map((scheme) => {
              const isExpanded = expandedId === scheme.id;
              return (
                <View key={scheme.id} style={styles.accordionSection}>
                  <Pressable style={styles.accordionHeader} onPress={() => setExpandedId(isExpanded ? null : scheme.id)}>
                    <View style={{ flex: 1, gap: 12 }}>
                      <Text style={styles.accordionHeaderText}>{scheme.name}</Text>
                      <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${scheme.targetPercentage}%`, backgroundColor: backgroundColor(scheme.targetPercentage) }]} />
                      </View>
                    </View>
                    {isExpanded ? <ChevronUpIcon size={15} color={COLORS.color545454} /> : <ChevronDownIcon size={15} color={COLORS.color545454} />}
                  </Pressable>

                  {isExpanded && (
                    <View style={styles.accordionBody}>
                      <View style={styles.row}>
                        <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
                          <View style={[styles.dot, { backgroundColor: backgroundColor(scheme.targetPercentage) }]} />
                          <Text style={styles.label}>Target Achieved</Text>
                        </View>
                        <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
                          <View style={[styles.dot]} />
                          <Text style={styles.label}>Overall Target</Text>
                        </View>

                      </View>
                      <View style={[styles.row, { marginTop: 5 }]}>
                        <Text style={styles.targetValue}>₹{scheme.targetAchieved} ({scheme.targetPercentage}%)</Text>
                        <Text style={styles.targetValue}>₹{scheme.overallTarget}</Text>
                      </View>

                      <View style={{ marginTop: 20 }}>
                        <View style={[styles.progressBarBg, { width: '100%' }]}>
                          <View style={[styles.progressBarFill, { width: `${scheme.incentivePercentage}%`, backgroundColor: backgroundColor(scheme.incentivePercentage) }]} />
                        </View>
                        <View style={[styles.row, { paddingTop: 15 }]}>
                          <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
                            <View style={[styles.dot, { backgroundColor: backgroundColor(scheme.incentivePercentage) }]} />
                            <Text style={styles.label}>Incentive Achieved</Text>
                          </View>
                          <View style={{ alignItems: 'center', flexDirection: 'row', gap: 6 }}>
                            <View style={[styles.dot]} />
                            <Text style={styles.label}>Max Incentive</Text>
                          </View>

                        </View>
                        <View style={[styles.row, { marginTop: 5 }]}>
                          <Text style={styles.targetValue}>₹{scheme.incentiveAchieved}</Text>
                          <Text style={styles.targetValue}>₹{scheme.maxIncentiveAchievable}</Text>
                        </View>
                      </View>

                    </View>
                  )}
                </View>
              )
            })}
          </ScrollView>
        </>
      )}
    </View>


  )
}


const styles = StyleSheet.create({
  container: {
    flex: 1
  },

  title: {
    fontSize: appTheme.SIZES.fontSizeXM,
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    color: appTheme.COLORS.color1E1E1E,
    marginBottom: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.COLORS.colorEEEEEE,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 18,
    zIndex: 10,
    gap: 12
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 6, paddingHorizontal: 9, width: 250, height: 29, gap: 6
  },
  searchInput: {
    flex: 1,
    fontSize: appTheme.SIZES.fontSizeS,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    outlineStyle: 'none'
  } as any,

  accordionSection: {
    borderWidth: 1, borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 9, marginBottom: 12, overflow: 'hidden', backgroundColor: COLORS.colorFFFFFF
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: COLORS.colorFFFFFF
  },
  accordionHeaderText: {
    fontSize: appTheme.SIZES.fontSizeXM, fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    color: appTheme.COLORS.color1E1E1E
  },
  progressBarBg: {
    height: 6, backgroundColor: COLORS.colorEEEEEE,
    borderRadius: 3,
    marginTop: 5,
    width: '101.2%',
  },
  progressBarFill: {
    height: '100%', backgroundColor: COLORS.color09AE35,
    borderRadius: 3
  },
  accordionBody: {
    paddingHorizontal: 15,
    paddingBottom: 20
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4, // Scaled from 4
    backgroundColor: COLORS.colorEEEEEE
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: appTheme.SIZES.fontSizeS,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    color: appTheme.COLORS.color1E1E1E,
  },
  targetValue: {
    fontSize: appTheme.SIZES.fontSizeS,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    color: appTheme.COLORS.color1E1E1E,
  },
  warningContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  warningIconBg: {
    width: 48, // Scaled from 48
    height: 48, // Scaled from 48
    borderRadius: 8, // Scaled from 8
    backgroundColor: COLORS.colorFFE2E2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10, // Scaled from 8
  },
  warningTitle: {
    fontSize: SIZES.fontSizeL,
    fontFamily: FONT_FAMILY.ArchivoBold,
    color: COLORS.color1E1E1E,
  },
  warningSubtitle: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color545454,
    textAlign: 'center',
    marginTop: 10
  },
})