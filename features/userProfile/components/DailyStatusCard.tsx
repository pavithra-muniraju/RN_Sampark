

import ScheduleCalendar from "@/features/createSchedule/components/ScheduleCalendar";
import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
    month: number;
    year: number;
    onMonthChange: (m: number) => void;
    onYearChange: (y: number) => void;

    approvedDates: number[];
    rejectedDates: number[];
    dateStatusMap: Record<number, string>;
    attendanceDetailsMap: Record<number, any>;
}



export default function DailyStatusCard({ month, year, onMonthChange, onYearChange, approvedDates, rejectedDates, dateStatusMap, attendanceDetailsMap }: Props) {
    const [showCalendar, setShowCalendar] = useState(true);

    const [selectedDate, setSelectedDate] = useState<number | null>(null);

    const today = new Date();

    const selectedDay =
        selectedDate ?? today.getDate();

    const selectedData =
        attendanceDetailsMap?.[selectedDay] ??
        (selectedDate === null
            ? attendanceDetailsMap?.[today.getDate()]
            : null) ??
        {};

    const formatTime = (time?: string) => {
        if (!time) return "Not Marked";

        try {
            const date = new Date(`1970-01-01T${time}`);
            return date.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
            });
        } catch {
            return "Not Marked";
        }
    };

    const getHoursWorked = (inTime?: string, outTime?: string) => {
        if (!inTime || !outTime) return "Not Marked";

        try {
            const inDate = new Date(`1970-01-01T${inTime}`);
            const outDate = new Date(`1970-01-01T${outTime}`);

            const diff = (outDate.getTime() - inDate.getTime()) / 1000;

            const hrs = Math.floor(diff / 3600);
            const mins = Math.floor((diff % 3600) / 60);

            return `${hrs}h ${mins}m`;
        } catch {
            return "Not Marked";
        }
    };

    const formatDate = (day: number | null) => {
        let date: Date;

        if (day) {
            date = new Date(year, month, day);
        } else {
            date = new Date();
        }

        const formatted = date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
        });

        return day ? formatted : `Today, ${formatted}`;
    };

    return (
        <View style={styles.container}>

            <Text style={styles.header}>Daily Status</Text>

            <View style={styles.card}>

                <Text style={styles.date}>
                    {formatDate(selectedDate)}
                </Text>

                <View style={styles.row}>
                    <View>
                        <Text style={styles.label}>Duty In</Text>
                        <Text>{formatTime(selectedData?.dutyIn)}</Text>
                    </View>

                    <View>
                        <Text style={styles.label}>Duty Out</Text>
                        <Text style={styles.red}>
                            {formatTime(selectedData?.dutyOut)}
                        </Text>
                    </View>

                    <View>
                        <Text style={styles.label}>Hours Worked</Text>
                        <Text style={styles.red}>
                            {getHoursWorked(
                                selectedData?.dutyIn,
                                selectedData?.dutyOut
                            )}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* ✅ CALENDAR ONLY */}
                {showCalendar && (
                    <ScheduleCalendar
                        month={month}
                        year={year}
                        selectedDates={selectedDate ? [selectedDate] : []}
                        scheduledDates={approvedDates} // present = green
                        savedDates={[]} // optional
                        dateStatusMap={dateStatusMap}
                        onSelectDate={(day) => {
                            setSelectedDate((prev) => (prev === day ? null : day));
                        }}
                        onSelectWeekday={() => { }}
                        selectedWeekdays={[]}
                        onMonthChange={(m, y) => {
                            onMonthChange(m);
                            onYearChange(y);
                        }}
                        attendanceMode={true}
                    />
                )}

                <TouchableOpacity
                    onPress={() => setShowCalendar(!showCalendar)}
                    style={styles.toggle}
                >
                    <Text style={styles.toggleText}>
                        {showCalendar ? "Hide Calendar" : "View Calendar"}
                    </Text>

                    <Feather
                        name={showCalendar ? "chevron-up" : "chevron-down"}
                        size={16}
                    />
                </TouchableOpacity>

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 16,
        // paddingHorizontal: 16,
    },

    header: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 10,
    },

    card: {
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 14,
    },

    date: {
        fontWeight: "600",
        marginBottom: 10,
        textAlign: "center",
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    label: {
        fontSize: 12,
        color: "#777",
    },

    red: {
        color: "red",
    },

    divider: {
        height: 1,
        backgroundColor: "#EEE",
        marginVertical: 12,
    },

    calendarHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
        paddingHorizontal: 20,
    },

    month: {
        fontWeight: "600",
    },

    toggle: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
        gap: 6,
    },

    toggleText: {
        fontSize: 13,
    },
});