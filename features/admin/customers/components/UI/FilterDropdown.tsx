import appTheme from "@/constants/theme";
import { ChevronDown } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
const ChevronDownIcon = ChevronDown as any;

export default function FilterDropdown({ label, isDropDownOpen, setIsDropDownOpen, inputText, setInput, dropdownOptions }: any) {
    return (
        <View style={{ flex: 1, zIndex: 1000, position: 'relative' }}>
            <Text style={styles.colHeader}>{label}</Text>
            <Pressable
                style={[styles.inputBox, { justifyContent: 'space-between' }]}
                onPress={() => setIsDropDownOpen(!isDropDownOpen)}
            >
                <Text style={styles.inputText}>{inputText}</Text>
                <ChevronDownIcon size={12} color={appTheme.COLORS.color1E1E1E} />
            </Pressable>

            {/* Date Sort Dropdown Menu */}
            {isDropDownOpen && (
                <View style={styles.sortDropdown}>
                    {dropdownOptions.map((item: any, index: any) => {
                        const isSelected = inputText === item;
                        const isLast = index === dropdownOptions.length - 1;

                        return (
                            <Pressable
                                key={item}
                                style={[styles.sortOption, isLast && { borderBottomWidth: 0 }]}
                                onPress={() => {
                                    setInput(item)
                                    setIsDropDownOpen(false)
                                }}>

                                <View>
                                    <Text style={[styles.sortText, isSelected && styles.sortTextActive]}>{item}</Text>
                                </View>
                            </Pressable>
                        );
                    })}
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    colHeader: {
        fontSize: appTheme.SIZES.fontSizeXM,
        color: appTheme.COLORS.color1E1E1E,
        marginBottom: 6,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        borderRadius: 6,
        padding: 8,
        paddingLeft: 12,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
    },
    input: {
        flex: 1,
        fontSize: appTheme.SIZES.fontSizeXXS,
        color: appTheme.COLORS.color1E1E1E,
        outlineStyle: 'none',
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    } as any,
    inputText: {
        fontSize: appTheme.SIZES.fontSizeXM,
        color: appTheme.COLORS.color8C8C8C,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    },
    sortDropdown: {
        position: 'absolute',
        top: 55,
        left: 0,
        right: 0,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        borderRadius: 6,
        zIndex: 1001,
        boxShadow: '0px 3px 9px rgba(0, 0, 0, 0.1)',
    },
    sortOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 10,
    },
    sortText: {
        fontSize: appTheme.SIZES.fontSizeXM,
        color: appTheme.COLORS.color545454,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
    },
    sortTextActive: {
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 28,
        paddingHorizontal: 9,
        borderBottomWidth: 0.5,
        borderBottomColor: appTheme.COLORS.colorEEEEEE,
        gap: 7,
    },
})