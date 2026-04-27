import appTheme, { FONT_FAMILY } from '@/constants/theme';
import { router } from 'expo-router';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CircularProgress from './CircularProgress';

const SCREEN_WIDTH = Dimensions.get('window').width;

interface BreakdownCardProps {
  achieved: string;
  target: string;
  title: string;
  percent: number;
  color: string;
  showBreakup?: boolean;
  onPress?: () => void;
}

const BreakdownCard = ({
  achieved,
  target,
  title,
  percent,
  color,
  showBreakup = true,
  onPress,
}: BreakdownCardProps) => (
  <View style={styles.breakdownCard}>
    <CircularProgress percent={percent} color={color} />

    {/* Value Row */}
    <View style={styles.valueRow}>
      <Text style={styles.achievedText}>{achieved}</Text>
      {target != null && target !== "" && (
        <Text style={styles.targetText}> / {target}</Text>
      )}
    </View>

    <Text style={styles.breakdownTitle}>{title}</Text>

    {showBreakup && (
      <>
        <View style={styles.breakdownDivider} />
        <TouchableOpacity
          onPress={() => {
            if (onPress) {
              onPress();
              return;
            }
            const isBeatplan = title.includes('Beatplan');

            router.push({
              pathname: isBeatplan
                ? '/pdse/(stack)/dashboard/screens/targets-and-achievements/view-adherence-screen'
                : '/pdse/(stack)/dashboard/screens/targets-and-achievements/breakup-details-screen',
              params: {
                title,
                achieved,
                target,
                percent,
                color,
              },
            });
          }}
        >
          <Text style={styles.breakdownLink}>View Breakup</Text>
        </TouchableOpacity>

      </>
    )}
  </View>
);

const styles = StyleSheet.create({
  breakdownCard: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 12,
    paddingBottom: 16,
    paddingTop: 20,
    // paddingHorizontal: 16,
    width: (SCREEN_WIDTH - 48) / 2,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
  },

  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 4,
  },

  achievedText: {
    fontSize: 20,
    fontWeight: '700',
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: FONT_FAMILY.archivoFont
  },

  targetText: {
    fontSize: 16,
    color: appTheme.COLORS.color545454,
    fontWeight: '700',
    fontFamily: FONT_FAMILY.archivoFont
  },

  breakdownTitle: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: '500',
    marginTop: 4,
    textAlign: 'center',
    fontFamily: FONT_FAMILY.archivoFont
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
    width: '100%',
    marginVertical: 10,
  },
  breakdownLink: {
    fontSize: 12,
    color: appTheme.COLORS.color1E1E1E,
    textDecorationLine: 'underline',
    fontWeight: '400',
    fontFamily: FONT_FAMILY.archivoFont
  },
});

export default BreakdownCard;
