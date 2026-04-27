// components/DateSwitcher.tsx
import React, { useMemo } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import appTheme from "../../constants/theme";

/**
 * Reusable DateSwitcher
 * - Shows weekday + day/month
 * - "Today, ..." when current day is selected
 * - Arrows move one day at a time
 * - Range: today - 30 days → today
 * - Fully controlled from parent (via value + onChange)
 */

interface DateSwitcherProps {
  value: string;                    // ISO date string "YYYY-MM-DD"
  onChange: (newDate: string) => void;
  minDate?: string;                 // optional: "YYYY-MM-DD"
  maxDate?: string;                 // optional: defaults to today
}

const DateSwitcher: React.FC<DateSwitcherProps> = ({
  value,
  onChange,
  minDate,
  maxDate,
}) => {
  // Normalize to Date objects (midnight)
  const normalize = (dateStr: string): Date => {
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const today = normalize(new Date().toISOString().split("T")[0]);
  const selected = normalize(value);
  const min = minDate ? normalize(minDate) : new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

  const max = maxDate
  ? normalize(maxDate)
  : new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

  const canGoPrev = selected > min;
  const canGoNext = selected < max;

  const toYMD = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };


  const goPrev = () => {
    if (!canGoPrev) return;
    const prev = new Date(selected);
    prev.setDate(prev.getDate() - 1);
    onChange(toYMD(prev));
  };

  const goNext = () => {
    if (!canGoNext) return;
    const next = new Date(selected);
    next.setDate(next.getDate() + 1);
    onChange(toYMD(next));
  };

  // Formatting
  const formatted = useMemo(() => {
    const isToday = selected.toDateString() === today.toDateString();

    const dayPart = selected.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    });

    if (isToday) {
      return `Today, ${dayPart}`;
    }

    const weekday = selected.toLocaleDateString("en-US", {
      weekday: "long",
    });

    return `${weekday}, ${dayPart}`;
  }, [selected, today]);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={goPrev} disabled={!canGoPrev}>
        <Image
          source={require("../../assets/images/date-back.png")}
          style={[styles.arrow, !canGoPrev && styles.disabled]}
        />
      </TouchableOpacity>

      <Text style={styles.date}>{formatted}</Text>

      <TouchableOpacity onPress={goNext} disabled={!canGoNext}>
        <Image
          source={require("../../assets/images/date-next.png")}
          style={[styles.arrow, !canGoNext && styles.disabled]}
        />
      </TouchableOpacity>
    </View>
  );
};

export default DateSwitcher;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    backgroundColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 14,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    width: "100%",
    alignSelf: "center",
  },
  arrow: {
    width: 20,
    height: 20,
  },
  disabled: {
    opacity: 0.35,
  },
  date: {
    fontSize: 14,
    fontFamily: "Archivo-VariableFont_wdth-wght",
    color: appTheme.COLORS.colorFFFFFF,
  },
});