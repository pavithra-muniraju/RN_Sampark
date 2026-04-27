import appTheme from '@/constants/theme';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const FilterComp = () => {
    const [customerType, setCustomerType] = useState("Retailer");
    const [showCustomerTypeDropdown, setShowCustomerTypeDropdown] =
        useState(false);
    return (
        <View style={styles.filterDropdownContainer}>
            {/* <TouchableOpacity
                style={styles.filterButton}
                onPress={() => setShowFilter(true)}
              >
                <Text style={styles.filterText}>Filters</Text>
              </TouchableOpacity> */}
            <View style={styles.filterContainer}>
                <Text style={styles.filterText}>Filter</Text>
                <TouchableOpacity>
                    <Image
                        source={require("@/assets/images/filter.png")}
                        style={styles.filterIcon}
                    />
                </TouchableOpacity>
            </View>

            {/* DROPDOWN */}
            <View style={{ position: "relative" }}>
                <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() =>
                        setShowCustomerTypeDropdown((p) => !p)
                    }
                >
                    <Text style={styles.dropdownText}>
                        {customerType}
                    </Text>
                    <Image source={require("@/assets/images/arrow-down2.png")} style={styles.dropdownArrow} />
                </TouchableOpacity>

                {showCustomerTypeDropdown && (
                    <View style={styles.dropdownMenu}>
                        {["All", "Retailer", "Mechanic", "Prospect"].map(
                            (item) => (
                                <TouchableOpacity
                                    key={item}
                                    style={styles.dropdownItem}
                                    onPress={() => {
                                        setCustomerType(item);
                                        setShowCustomerTypeDropdown(false);
                                    }}
                                >
                                    <Text style={styles.dropdownItemText}>
                                        {item}
                                    </Text>
                                </TouchableOpacity>
                            )
                        )}
                    </View>
                )}
            </View>
        </View>
    )
}

export default FilterComp

const styles = StyleSheet.create({
    filterDropdownContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    filterContainer: {
        flexDirection: "row",
        alignItems: "center",
        height: 32,
        paddingHorizontal: 10,
        borderRadius: 8,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        gap: 4,
    },
    filterText: {
        fontSize: 14,
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: "Archivo-VariableFont_wdth-wght",
        fontWeight: "200",
    },
    filterIcon: {
        width: 22,
        height: 22,
        resizeMode: "contain",
    },

    dropdown: {
        marginLeft: 10,
        flexDirection: "row",
        alignItems: "center",
        height: 32,
        paddingHorizontal: 10,
        borderRadius: 8,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderWidth: 1,
        borderColor: appTheme.COLORS.colorEEEEEE,
        gap: 4,
    },

    dropdownText: {
        fontSize: 14,
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: "Archivo-VariableFont_wdth-wght",
        fontWeight: "200",
    },

    dropdownArrow: {
        height: 16,
        width: 16,
    },

    dropdownMenu: {
        position: "absolute",
        top: 44,
        left: 0,
        width: 140,
        backgroundColor: "#fff",
        borderRadius: 12,
        paddingVertical: 6,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 6,
        zIndex: 999,
    },

    dropdownItem: {
        paddingVertical: 10,
        paddingHorizontal: 14,
    },

    dropdownItemText: {
        fontSize: 14,
        color: appTheme.COLORS.color1E1E1E,
    },
    locationContainer: {

    },
})