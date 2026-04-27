import { COLORS, FONT_FAMILY, SIZES } from "@/constants/theme";
import { Check, Search, X } from 'lucide-react-native';
import { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, View, } from "react-native";
import CustomButton from "../ui/CustomButton";
const XIcon = X as any;
const CheckIcon = Check as any;
const SearchIcon = Search as any;
interface FilterConfig {
    key: string;
    label: string;
    options: string[];
}
interface TeamActivityFilterModalProps {
    visible: boolean;
    onClose: () => void;
    onApply: (filters: any) => void;
    filtersConfig: FilterConfig[];
}

// const TABS = ['Activity Type', 'Activity Status', 'Sub Type', 'Geotagging'];

// const FILTER_DATA = {
//     activityType: ['Take Order', 'Call', 'Visit Note', 'BTL Activity', 'Workflow', 'Demo'],
//     activityDone: ['Yes', 'No'],
//     subType: ['Retailer', 'HGPD', 'Mechanic', 'ARS'],
//     geotagged: ['Geotagged', 'No Activity Location Captured'],
// };

export default function TeamActivityFilterModal({ visible, onClose, onApply, filtersConfig }: TeamActivityFilterModalProps) {
    const [activeTab, setActiveTab] = useState(filtersConfig[0]?.label || '');
    const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>(
        Object.fromEntries(filtersConfig.map(f => [f.key, []]))
    );
    if (!visible) return null;

    const getActiveListAndSetter = () => {
        const current = filtersConfig.find(f => f.label === activeTab);
        if (!current) return null;

        return {
            list: selectedFilters[current.key] || [],
            setter: (value: string[]) =>
                setSelectedFilters(prev => ({ ...prev, [current.key]: value })),
            options: current.options,
        };
    };
    const toggleCheckbox = (item: string) => {
        const activeData = getActiveListAndSetter();
        if (!activeData) return;
        const { list, setter } = activeData;
        setter(list.includes(item) ? list.filter(t => t !== item) : [...list, item]);
    };

    const handleApply = () => {
        if (onApply) {
            onApply(selectedFilters);
            onClose();
        }
    };
    const clearAll = () => {
        const cleared = Object.fromEntries(
            filtersConfig.map(f => [f.key, []])
        );

        setSelectedFilters(cleared);
        onApply(cleared);
        onClose();
    };


    const renderContent = () => {
        const activeData = getActiveListAndSetter();
        if (!activeData) return null;

        return (
            <FlatList
                data={activeData.options}
                keyExtractor={(item) => item}
                contentContainerStyle={{ gap: 12, padding: 18 }} // Scaled from 16, 24
                renderItem={({ item }) => {
                    const isSelected = activeData.list.includes(item);
                    return (
                        <Pressable style={styles.checkboxRow} onPress={() => toggleCheckbox(item)}>
                            <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
                                {isSelected && <CheckIcon size={12} color={COLORS.colorFFFFFF} />}
                            </View>
                            <Text style={styles.checkboxLabel}>{item}</Text>
                        </Pressable>
                    );
                }}
            />
        );
    };
    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.scopedOverlay}>
                <View style={styles.modalPositioner}>
                    <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation() as any}>

                        <View style={styles.header}>
                            <Text style={styles.title}>Filters</Text>
                            <Pressable onPress={onClose} style={styles.closeBtn}>
                                <XIcon size={12} color={COLORS.color1E1E1E} /> {/* Scaled from 16 */}
                            </Pressable>
                        </View>

                        <View style={styles.body}>
                            <View style={styles.sidebar}>
                                {filtersConfig.map(tab => (
                                    <Pressable
                                        key={tab.label}
                                        style={[styles.tabBtn, activeTab === tab.label && styles.tabBtnActive]}
                                        onPress={() => setActiveTab(tab.label)}
                                    >
                                        {activeTab === tab.label && <View style={styles.activeIndicator} />}
                                        <Text style={[styles.tabText, activeTab === tab.label && styles.tabTextActive]}>
                                            {tab.label}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                            <View style={styles.contentArea}>
                                {renderContent()}
                            </View>
                        </View>

                        <View style={styles.modalFooter}>
                            <CustomButton title="Clear All" variant="outline" onPress={clearAll} style={{ flex: 1 }} />
                            <CustomButton title="Apply" onPress={handleApply} style={{ flex: 1 }} />
                        </View>
                    </Pressable>
                </View>
            </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    scopedOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: COLORS.color00030,
        zIndex: 100,
    },
    modalPositioner: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
        paddingRight: 29, // Scaled from 40
    },
    modalContainer: {
        width: 350, // Scaled from 450
        backgroundColor: COLORS.colorFFFFFF,
        borderTopLeftRadius: 20, // Scaled from 20
        borderTopRightRadius: 20, // Scaled from 20
        overflow: 'hidden',
        boxShadow: '0px 3px 18px rgba(0, 0, 0, 0.15)' // Scaled from 4px 24px
    },

    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE }, // Scaled from 20
    closeBtn: { padding: 4, backgroundColor: COLORS.colorF4F8FC, borderRadius: 15 }, // Scaled from 6, 20

    title: { fontSize: SIZES.fontSizeL, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
    body: { flexDirection: 'row', height: 350 }, // Scaled from 350
    sidebar: { width: 150, backgroundColor: COLORS.colorF4F8FC, paddingVertical: 9 }, // Scaled from 180, 12
    tabBtn: { paddingVertical: 12, paddingHorizontal: 15, position: 'relative' }, // Scaled from 16, 20
    tabBtnActive: { backgroundColor: COLORS.colorFFFFFF },
    activeIndicator: { position: 'absolute', left: 0, top: 7, bottom: 7, width: 3, backgroundColor: COLORS.colorAC2929, borderTopRightRadius: 3, borderBottomRightRadius: 3 }, // Scaled from 10, 4, 4

    // 👉 Mapped XM (14px) to XXS (10px)
    tabText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color545454 },

    tabTextActive: { color: COLORS.color1E1E1E, fontFamily: FONT_FAMILY.ArchivoBold },

    contentArea: { flex: 1, backgroundColor: COLORS.colorFFFFFF },
    checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 12 }, // Scaled from 12
    checkbox: { width: 18, height: 18, borderRadius: 5, borderWidth: 1.25, borderColor: COLORS.color1E1E1E, justifyContent: 'center', alignItems: 'center' },
    checkboxActive: { backgroundColor: COLORS.color1E1E1E, borderColor: COLORS.color1E1E1E },

    checkboxLabel: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
    modalFooter: { flexDirection: 'row', gap: 12, padding: 18, borderTopWidth: 1, borderTopColor: COLORS.colorEEEEEE },

})