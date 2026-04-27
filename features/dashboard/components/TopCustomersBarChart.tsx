import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const DATA = [
  { id: 1, name: 'Rohit Auto', value: 32000, orders: 2, avatar: 'https://i.pravatar.cc/100?img=1' },
  { id: 2, name: 'Raj Motors', value: 48000, orders: 2, avatar: 'https://i.pravatar.cc/100?img=4' },
  { id: 3, name: 'Nisha Motors', value: 54000, orders: 3, avatar: 'https://i.pravatar.cc/100?img=2' },
  { id: 4, name: 'Haribol Auto', value: 60000, orders: 3, avatar: 'https://i.pravatar.cc/100?img=5' },
  { id: 5, name: 'Amar Automobiles', value: 81530, orders: 4, avatar: 'https://i.pravatar.cc/100?img=3' },
];

const MAX_VALUE = Math.max(...DATA.map(d => d.value));
const CHART_HEIGHT = 180;

export default function TopCustomersBarChart() {
  const [activeIndex, setActiveIndex] = useState(2);

  return (
    <View style={styles.container}>
      <View style={styles.chartContainer}>
        {DATA.map((item, index) => {
          const barHeight = (item.value / MAX_VALUE) * 140;
          const isActive = index === activeIndex;

          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.8}
              style={[
                styles.barWrapper,
                isActive && { zIndex: 999 }, // 👈 bring active bar to front
              ]}
              onPress={() => setActiveIndex(index)}
            >
              <View style={styles.barArea}>
                
                {/* BAR */}
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: isActive ? '#6C4CF1' : '#D8D8F3',
                    },
                  ]}
                />

                {/* TOOLTIP */}
                {isActive && (
                  <View
                    style={[
                      styles.tooltipContainer,
                      { bottom: barHeight + 8 }, // 👈 attaches to this bar only
                    ]}
                  >
                    <View style={styles.tooltip}>
                      <Text numberOfLines={1} style={styles.tooltipAmount}>
                        ₹{item.value.toLocaleString()}, {item.orders} Orders
                      </Text>
                      <Text numberOfLines={1} style={styles.tooltipName}>
                        {item.name}
                      </Text>
                    </View>
                    <View style={styles.tooltipArrow} />
                  </View>
                )}

              </View>

              <Image source={{ uri: item.avatar }} style={styles.avatar} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 30,
  },

  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 230,
    alignItems: 'flex-end',
  },

  barWrapper: {
    alignItems: 'center',
    width: 65,
  },

  barArea: {
    height: CHART_HEIGHT,
    justifyContent: 'flex-end',
    position: 'relative',
    width: 40, // 👈 important: match bar width
  },

  bar: {
    width: 40,
    borderRadius: 8,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginTop: -20,
  },

  /* Tooltip */

  tooltipContainer: {
    position: 'absolute',
    left: '50%',               // 👈 center horizontally
    transform: [{ translateX: -75 }], // half of tooltip width
    alignItems: 'center',
    zIndex: 1000,
    elevation: 10,             // Android fix
  },

  tooltip: {
    backgroundColor: '#111',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 150,
    alignItems: 'center',
  },

  tooltipAmount: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },

  tooltipName: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
  },

  tooltipArrow: {
    width: 14,
    height: 14,
    backgroundColor: '#111',
    transform: [{ rotate: '45deg' }],
    marginTop: -7,
  },
});