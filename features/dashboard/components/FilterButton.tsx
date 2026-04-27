
import CustomDateBottomSheet from "@/components/mobile/BottomSheetComponent/CustomDateBottomSheet";
import DateRangeBottomSheet from "@/components/mobile/BottomSheetComponent/DateRangeBottomSheet";
import appTheme from "@/constants/theme";
import { Ionicons } from '@expo/vector-icons';
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

const OPTIONS = [
    // "Today",
    // "Yesterday",
    // "This Week",
    // "Last Week",
    "This Month",
    "Last Month",
    // "Custom Date Range",
];

export default function FilterButton({
    selectedValue = "This Month",
    onChange,
    options = OPTIONS,
    title = "Select Duration",
}: Readonly<{
    selectedValue?: string;
    onChange?: (value: string) => void;
    options?: string[];
    title?: string;
}>) {
    const [showDurationSheet, setShowDurationSheet] = useState(false);
    const [showCustomDateSheet, setShowCustomDateSheet] = useState(false);

    const handleDateRangeChange = (value: string) => {
        if (value === "Custom Date Range") {
            setShowDurationSheet(false);
            setTimeout(() => setShowCustomDateSheet(true), 400);
        } else {
            onChange?.(value);
            setShowDurationSheet(false);
        }
    };

    return (
        <>
            <TouchableOpacity style={styles.dropdownBtn} onPress={() => setShowDurationSheet(true)}>
                <Text style={styles.dropdownText}>{selectedValue}</Text>
                <Ionicons name="chevron-down" size={18} color={appTheme.COLORS.color1E1E1E} />
            </TouchableOpacity>

            <DateRangeBottomSheet
                visible={showDurationSheet}
                onClose={() => setShowDurationSheet(false)}
                onApply={handleDateRangeChange}
                title={title}
                options={options}
                defaultSelected={selectedValue}
            />

            {showCustomDateSheet && (
                <CustomDateBottomSheet
                    visible={showCustomDateSheet}
                    onClose={() => setShowCustomDateSheet(false)}
                    onDone={(value) => {
                        onChange?.(typeof value === 'string' ? value : "Custom Date Range");
                        setShowCustomDateSheet(false);
                    }}
                />
            )}
        </>
    );
}

const styles = StyleSheet.create({
    dropdownBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        borderRadius: 12,
        paddingHorizontal: 8,
        height: 36,
        alignSelf: 'flex-start',
    },
    dropdownText: {
        fontSize: 14,
        color: appTheme.COLORS.color1E1E1E,
        marginRight: 4,
        fontWeight: '500',
    },
});