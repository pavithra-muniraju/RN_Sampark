import FilterInputColumn from "@/components/admin/FilterInputColumn";
import CustomButton from "@/components/admin/ui/CustomButton";
import appTheme from "@/constants/theme";
import { MoreVertical, Search } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Portal } from "react-native-paper";
import ActionMenuDropdown from "./components/ActionMenuDropdown";
import FeedbackModal from "./components/UI/FeedbackModal";
import FilterDropdown from "./components/UI/FilterDropdown";

const MOCK_DATA = [
    {
        id: '1',
        attributeName: 'Customer Type',
        inputType: 'Dropdown',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
    {
        id: '2',
        attributeName: 'Loyalty Tier',
        inputType: 'Radio Buttons',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
    {
        id: '3',
        attributeName: 'Customer Type',
        inputType: 'Dropdown',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
    {
        id: '4',
        attributeName: 'Loyalty Tier',
        inputType: 'Radio Buttons',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
    {
        id: '5',
        attributeName: 'Customer Type',
        inputType: 'Dropdown',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
    {
        id: '6',
        attributeName: 'Loyalty Tier',
        inputType: 'Radio Buttons',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
    {
        id: '7',
        attributeName: 'Customer Type',
        inputType: 'Dropdown',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
    {
        id: '8',
        attributeName: 'Loyalty Tier',
        inputType: 'Radio Buttons',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
    {
        id: '9',
        attributeName: 'Customer Type',
        inputType: 'Dropdown',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
    {
        id: '10',
        attributeName: 'Loyalty Tier',
        inputType: 'Radio Buttons',
        section: 'No',
        showToTeams: 'Yes',
        fieldOrder: '1',
        requiredInput: 'No'
    },
]
const SearchIcon = Search as any;
const MoreVerticalIcon = MoreVertical as any;

export default function CustomerAttributes() {
    const [attributeNameFilter, setAttributeNameFilter] = useState("");
    const [inputType, setInputType] = useState("All");
    const [isInputTypeDropdownOpen, setIsInputTypeDropdownOpen] = useState(false);

    const [section, setSection] = useState("All");
    const [isSectionDropdownOpen, setIsSectionDropdownOpen] = useState(false);

    const [showToTeams, setShowToTeams] = useState("All");
    const [isShowToTeamsDropdownOpen, setIsShowToTeamsDropdownOpen] = useState(false);

    const [fieldOrder, setFieldOrder] = useState("1");
    const [isFieldOrderDropdownOpen, setIsFieldOrderDropdownOpen] = useState(false);

    const [requiredInput, setRequiredInput] = useState('All');
    const [isRequiredInputDropdownOpen, setIsRequiredInputDropdownOpen] = useState(false);

    const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | null>(null);
    const [selectedAttribute, setSelectedAttribute] = useState<{
        id: string;
        attributeName: string;
        inputType: string;
        section: string;
        showToTeams: string;
        fieldOrder: string;
        requiredInput: string;
    } | null>(null)

    const [actionMenuId, setActionMenuUserId] = useState<string | null>(null);
    const [attributeDeleteModalVisible, setattributeDeleteModalVisible] = useState(false);

    return (
        <View style={styles.container}>
            <View style={styles.mainCard}>
                <View style={styles.headerRow}>
                    <View>
                        <Text style={styles.pageTitle}>Manage Customer Attributes </Text>
                        <Text style={styles.pageSubtitle}>Define attributes to customers profile</Text>
                    </View>

                    <View style={styles.headerActions}>
                        <CustomButton title="Configure" variant="outline" onPress={() => { }} style={{ flex: 1 }} />
                        <CustomButton title="Create Attribute" onPress={() => { }} />
                    </View>
                </View>

                <View style={styles.filtersRow}>
                    <FilterInputColumn
                        flex={1.5}
                        label="Attribute Name"
                        placeholder="Search by Name"
                        icon={<SearchIcon size={15} color={appTheme.COLORS.color8C8C8C} />}
                        value={attributeNameFilter}
                        onChangeText={setAttributeNameFilter}
                    />

                    <FilterDropdown
                        label="Input Type"
                        isDropDownOpen={isInputTypeDropdownOpen}
                        setIsDropDownOpen={setIsInputTypeDropdownOpen}
                        inputText={inputType}
                        setInput={setInputType}
                        dropdownOptions={["All", "Text", "Radio Buttons", "Dropdown"]}
                    />

                    <FilterDropdown
                        label="Section"
                        isDropDownOpen={isSectionDropdownOpen}
                        setIsDropDownOpen={setIsSectionDropdownOpen}
                        inputText={section}
                        setInput={setSection}
                        dropdownOptions={["All", "Yes", "No"]}
                    />

                    <FilterDropdown
                        label="Show to team on the App"
                        isDropDownOpen={isShowToTeamsDropdownOpen}
                        setIsDropDownOpen={setIsShowToTeamsDropdownOpen}
                        inputText={showToTeams}
                        setInput={setShowToTeams}
                        dropdownOptions={["All", "Yes", "No"]}
                    />

                    <FilterDropdown
                        label="Field Order"
                        isDropDownOpen={isFieldOrderDropdownOpen}
                        setIsDropDownOpen={setIsFieldOrderDropdownOpen}
                        inputText={fieldOrder}
                        setInput={setFieldOrder}
                        dropdownOptions={["All", "1", "2"]}
                    />

                    <FilterDropdown
                        label="Required Input"
                        isDropDownOpen={isRequiredInputDropdownOpen}
                        setIsDropDownOpen={setIsRequiredInputDropdownOpen}
                        inputText={requiredInput}
                        setInput={setRequiredInput}
                        dropdownOptions={["All", "Yes", "No"]}
                    />

                </View>
                <ScrollView style={styles.tableScroll} showsVerticalScrollIndicator={true}>
                    {MOCK_DATA.map((item) => {
                        const isMenuOpen = actionMenuId === item.id;
                        return (
                            <View key={item.id} style={styles.dataRow}>
                                <Text style={{ flex: 1.6, ...styles.tableData }}>{item.attributeName}</Text>
                                <Text style={{ flex: 1.2, ...styles.tableData }}>{item.inputType}</Text>
                                <Text style={{ flex: 1.1, ...styles.tableData }}>{item.section}</Text>
                                <Text style={{ flex: 1.1, ...styles.tableData }}>{item.showToTeams}</Text>
                                <Text style={{ flex: 1.1, ...styles.tableData }}>{item.fieldOrder}</Text>
                                <Text style={{ flex: 0.7, ...styles.tableData }}>{item.requiredInput}</Text>
                                <Pressable
                                    onPress={(e) => {
                                        if (isMenuOpen) {
                                            setActionMenuUserId(null);
                                            setMenuPosition(null);
                                            return;
                                        }

                                        const { pageX, pageY } = e.nativeEvent;

                                        setMenuPosition({ x: pageX, y: pageY });
                                        setActionMenuUserId(item.id);
                                    }}
                                >
                                    <MoreVerticalIcon size={16}  style={{ flex: 0.1 }} color={appTheme.COLORS.color545454} />
                                </Pressable>
                                </View>
                        );
                    })}
                </ScrollView>

                <Portal>
                    <FeedbackModal
                        visible={attributeDeleteModalVisible}
                        variant="warning"
                        title="Are you sure?"
                        subtitle="Are you sure you want to Delete
the selected Custom Attribute"
                        onClose={() => {
                            setattributeDeleteModalVisible(false);
                            setSelectedAttribute(null);
                        }}
                        onConfirm={() => {
                            setattributeDeleteModalVisible(false);
                            setSelectedAttribute(null);
                        }}
                    />
                </Portal>

                <Portal>
                    {actionMenuId && menuPosition && (
                        <>
                            <Pressable
                                style={StyleSheet.absoluteFill}
                                onPress={() => {
                                    setActionMenuUserId(null);
                                    setMenuPosition(null);
                                }}
                            />

                            <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
                                <View
                                    style={{
                                        position: "absolute",
                                        top: menuPosition.y,
                                        left: menuPosition.x - 130,
                                        zIndex: 9999,
                                        elevation: 9999,
                                    }}
                                >
                                    <ActionMenuDropdown
                                        id={actionMenuId}
                                        onClose={() => {
                                            setActionMenuUserId(null);
                                            setMenuPosition(null);
                                        }}
                                        onarchive={() => {
                                            setActionMenuUserId(null);
                                            setMenuPosition(null);
                                            setSelectedAttribute(
                                                MOCK_DATA.find((u) => u.id === actionMenuId) || null
                                            );
                                            setattributeDeleteModalVisible(true);
                                        }}
                                        comingFromCustAttributes = {true}
                                    />
                                </View>
                            </View>
                        </>
                    )}
                </Portal>
            </View>
        </View>
    )
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 14,
        backgroundColor: appTheme.COLORS.colorF4F8FC
    },
    mainCard: {
        flex: 1,
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 10,
        paddingVertical: 0,
        paddingHorizontal: 10,
        shadowColor: appTheme.COLORS.color000000,
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    headerRow: {
        flexDirection: 'row',
        backgroundColor: appTheme.COLORS.colorFFFFFF,
        borderRadius: 10,
        paddingVertical: 18,
        paddingLeft: 6,
        paddingRight: 6,
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
        zIndex: 1000
    },
    pageTitle: {
        fontSize: appTheme.SIZES.fontSizeM,
        color: appTheme.COLORS.color1E1E1E,
        fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold, // 600
    },
    pageSubtitle: {
        fontSize: appTheme.SIZES.fontSizeXM,
        color: appTheme.COLORS.color8C8C8C,
        marginTop: 6,
        fontFamily: appTheme.FONT_FAMILY.archivoRegular, // 400
    },
    headerActions: {
        flexDirection: 'row',
        gap: 15,
        // zIndex: 9999,
    },
    filtersRow: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        paddingVertical: 0,
        paddingHorizontal: 8,
        zIndex: 1000,
        gap: 20,
    },
    tableScroll: {
        flex: 1,
        marginTop: 20,
        paddingHorizontal: 6
    },
    dataRow: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 8,
        borderColor: appTheme.COLORS.colorEEEEEE
    },
    tableData: {
        fontFamily: appTheme.FONT_FAMILY.archivoRegular,
        fontSize: appTheme.SIZES.fontSizeXM,
        color: appTheme.COLORS.color545454
    }
})