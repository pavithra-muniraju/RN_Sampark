import appTheme from '@/constants/theme';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import NotesCard from './NotesCard';

type Props = {
    onOpenDateRange: () => void;
    groupedNotes: any;
    onAddNotePress: () => void;
    dateOption: string;
};

const NotesTab = ({ onOpenDateRange, groupedNotes, onAddNotePress, dateOption }: Props) => {
    return (
        <>
            {/* Header */}
            <View style={styles.activityHeader}>
                <Text style={styles.schemeMonth}>Notes</Text>
                <TouchableOpacity onPress={onAddNotePress}>
                    <Text style={styles.addActivity}>+ Add Notes</Text>
                </TouchableOpacity>
            </View>

            {/* Filters */}
            <View style={styles.activityFiltersRow}>
                <TouchableOpacity style={styles.orderFilterButton} onPress={onOpenDateRange}>
                    <Text style={styles.orderFilterText}>{!dateOption ? 'Date Range' : dateOption}</Text>
                    <Image
                        source={require("../../assets/images/calendar.png")}
                        style={styles.orderFilterIcon}
                    />
                </TouchableOpacity>
            </View>

            <View style={{ marginTop: 30 }}>

                {/* Notes List */}
                <ScrollView>
                    {Object.keys(groupedNotes).length === 0 ? (
                        <Text style={styles.emptyText}>No notes found</Text>
                    ) : (
                        Object.entries(groupedNotes).map(([month, monthNotes]: any) => (
                            <View key={month}>
                                <Text style={styles.noteSectionMonth}>{month}</Text>

                                {monthNotes.map((note: any) => (
                                    <NotesCard
                                        key={note.id}
                                        date={note.date.toLocaleDateString("en-IN", {
                                            day: "2-digit",
                                            month: "short",
                                        })}
                                        time={note.date.toLocaleTimeString("en-IN", {
                                            hour: "numeric",
                                            minute: "2-digit",
                                        })}
                                        txt={note.text}
                                    />
                                ))}
                            </View>
                        ))
                    )}
                </ScrollView>

            </View>
        </>
    )
}

export default NotesTab

const styles = StyleSheet.create({
    activityHeader: {
        marginHorizontal: 20,
        marginTop: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    addActivity: {
        fontSize: 14,
        color: appTheme.COLORS.color1E1E1E,
        fontWeight: "500",
    },
    activityFiltersRow: {
        flexDirection: "row",
        marginHorizontal: 20,
        marginTop: 12,
        flexWrap: "wrap",
        gap: 10,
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
    emptyText: {
        fontSize: 14,
        color: appTheme.COLORS.color1E1E1E,
        fontWeight: '400',
        fontFamily: "Archivo-VariableFont_wdth-wght",
        marginTop: 15,
        textAlign: 'center',
    },
    noteSectionMonth: {
        marginHorizontal: 20,
        marginTop: 20,
        marginBottom: 15,
        fontSize: 14,
        color: appTheme.COLORS.color545454,
        fontWeight: "700",
    },
    schemeHeader: {
        width: '100%',
        marginHorizontal: 20,
        marginTop: 20,
    },
    schemeMonth: {
        fontSize: 18,
        color: appTheme.COLORS.color1E1E1E,
        fontWeight: '500',
        fontFamily: "Archivo-VariableFont_wdth-wght",
    },
    schemeAchivement: {
        flexDirection: "row",
        // justifyContent: "space-between",
        alignItems: 'center',
        marginTop: 10,
    },
    achivement: {
        fontSize: 14,
        lineHeight: 17,
        color: appTheme.COLORS.color545454,
        fontWeight: '100',
        fontFamily: "Archivo-VariableFont_wdth-wght",
    },
    acvimentValues: {
        flexDirection: "row",
        alignItems: 'center',
        backgroundColor: appTheme.COLORS.color09AE35,
        height: 23,
        width: 35,
        borderRadius: 21,
        justifyContent: 'center',
        marginLeft: 5,
    },
    achivementGet: {
        fontSize: 14,
        lineHeight: 17,
        color: appTheme.COLORS.colorFFFFFF,
        fontWeight: '200',
        fontFamily: "Archivo-VariableFont_wdth-wght",
    },
    achivementAll: {
        fontSize: 12,
        lineHeight: 17,
        color: appTheme.COLORS.colorFFFFFF,
        fontWeight: '100',
        fontFamily: "Archivo-VariableFont_wdth-wght",
    },
    schemeCards: {
        marginTop: 20,
    },
})