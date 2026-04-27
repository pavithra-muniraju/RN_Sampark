import appTheme from "@/constants/theme";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface FilterChipProps {
    label: string;
    onRemove: () => void;
}
const FilterChip = ({ label, onRemove }:FilterChipProps) => (

        <View style={styles.filterChip}>
            <Text style={styles.filterChipText}>{label}</Text>
            <TouchableOpacity onPress={onRemove} hitSlop={8}>
                <Image
                    source={require("../../assets/images/close-search.png")}
                    style={styles.filterChipClose}
                />
            </TouchableOpacity>
        </View>
    );

export default FilterChip;
    const styles = StyleSheet.create({
          filterChip: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: appTheme.COLORS.color8C8C8C,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
    },

    filterChipText: {
        fontSize: 14,
        color: appTheme.COLORS.color1E1E1E,
        marginRight: 8,
    },

    filterChipClose: {
        //   fontSize: 16,
        //   color: appTheme.COLORS.color545454,
        //   fontWeight: "500",
        height: 16,
        width: 16,
    },  
    })