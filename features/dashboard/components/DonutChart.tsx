import appTheme, { FONT_FAMILY } from '@/constants/theme';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS } from '../constants';

interface DonutChartProps {
  size?: number;
  strokeWidth?: number;
  values: { value: number; color: string }[];
  total: number;
  centerText: string;
  centerSubText?: string;
}

const DonutChart = ({
  size = 104,
  strokeWidth = 12,
  values,
  total,
  centerText,
  centerSubText,
}: DonutChartProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  
  const centerSubTextLines = centerSubText?.replace(' ', '\n');

  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <Svg width={size} height={size}>
        {values.map((item, idx) => {
          const percent = item.value / total;
          const dash = percent * circumference;
          const circle = (
            <Circle
              key={idx+1}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${dash},${circumference - dash}`}
              strokeDashoffset={-offset}
              fill="none"
              strokeLinecap="round"
            />
          );
          offset += dash;
          return circle;
        })}
      </Svg>
      <View style={StyleSheet.absoluteFillObject}>
        <View style={styles.centerTextContainer}>
          <Text style={styles.centerText}>{centerText}</Text>
          <Text style={styles.centerSubText}>{centerSubTextLines}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  centerTextContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  centerSubText: {
    fontSize: 10,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: '400',
    color: appTheme.COLORS.color545454,
    marginTop: 2,
    textAlign: 'center'
  },
});

export default DonutChart;
