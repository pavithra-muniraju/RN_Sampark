import { StyleSheet, View } from 'react-native';

interface Bar {
  color: string;
  value: number;
}

interface StackedProgressBarProps {
  bars: Bar[];
}

const RADIUS = 6;

const StackedProgressBar = ({ bars }: StackedProgressBarProps) => {
  const total = bars.reduce((sum, bar) => sum + bar.value, 0) || 1;

  return (
    <View style={styles.container}>
      {bars.map((bar, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === bars.length - 1;

        return (
          <View
            key={idx+1}
            style={[
              styles.bar,
              {
                flex: bar.value / total,
                backgroundColor: bar.color,

                // 🔥 Overlap to hide previous edge
                marginLeft: isFirst ? 0 : -5,
                zIndex: idx - 1,

                // 🎯 Corner control
                borderTopLeftRadius: isFirst ? RADIUS : 0,
                borderBottomLeftRadius: isFirst ? RADIUS : 0,

                borderTopRightRadius: isLast ? RADIUS : 6,
                borderBottomRightRadius: isLast ? RADIUS : 6,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 16,
    flexDirection: 'row',
    marginTop: 8,
  },
  bar: {
    height: '100%',
  },
});

export default StackedProgressBar;