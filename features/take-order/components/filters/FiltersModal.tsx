import { getAliasPaginated, getBS6Paginated, getBrandsByCategories, getCategoriesPaginated, getModelCcPaginated, getModelYearPaginated, getModelsPaginated } from '@/db/partsRepo';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
    visible: boolean;
    onClose: () => void;
    onApply: (filters: any) => void;
    optionsMap: Record<string, string[]>;
    initialFilters?: Record<string, string[]>;
};

const LABELS: Record<string, string> = {
    category_name: 'Part Group',
    brand: 'Sub Part Group',
    vehicle_model: 'Model Name',
    modelCC: 'Model CC',
    modelYear: 'Model Year',
    schemes: 'Schemes',
    aoSkus: 'AO SKUs',
    alias: 'Alias',
    bs6: 'BSVI'
};

export default function FiltersModal({
    visible,
    onClose,
    onApply,
    optionsMap,
    initialFilters = {},
}: Props) {
    const categories = useMemo(() => Object.keys(optionsMap), [optionsMap]);
    const [activeKey, setActiveKey] = useState(categories[0]);
    const [localFilters, setLocalFilters] = useState<Record<string, string[]>>(initialFilters);
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Debouncing logic
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
        }, 400); // 400ms is a sweet spot for "fast enough" but "smooth"
        return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        if (visible) {
            setLocalFilters(initialFilters);
        }
    }, [visible, initialFilters]);

    useEffect(() => {
        if (categories.length) {
            setActiveKey(categories[0]);
        }
    }, [categories]);

    const [partsGroups, setPartsGroups] = useState<{ id: string; name: string }[]>([]);
    const [pgOffset, setPgOffset] = useState(0);
    const [pgHasMore, setPgHasMore] = useState(true);

    const [subPartGroups, setSubPartGroups] = useState<{ brand: string }[]>([]);
    const [spgOffset, setSpgOffset] = useState(0);
    const [spgHasMore, setSpgHasMore] = useState(true);

    const [isLoading, setIsLoading] = useState(false);
    const LIMIT = 50;
    const insets = useSafeAreaInsets()

    // Generic state for other dynamic filters
    const [dynamicOptions, setDynamicOptions] = useState<any[]>([]);
    const [dynOffset, setDynOffset] = useState(0);
    const [dynHasMore, setDynHasMore] = useState(true);

    useEffect(() => {
        if (visible) {
            setPartsGroups([]);
            setPgOffset(0);
            setPgHasMore(true);

            // Reset sub-parts too
            setSubPartGroups([]);
            setSpgOffset(0);
            setSpgHasMore(true);

            setIsLoading(false);
            loadMorePartsGroups(0);
            // Don't load sub-parts immediately, let the tab switch or initial logic handle it if needed
            // But for safety/default we can load all or let the user click the tab
        }
    }, [visible]);

    // Re-fetch Dynamic Groups when switching tabs or searching
    useEffect(() => {
        if (activeKey === 'category_name') {
            setPartsGroups([]);
            setPgOffset(0);
            setPgHasMore(true);
            loadMorePartsGroups(0, debouncedSearch);
        } else if (activeKey === 'brand') {
            setSubPartGroups([]);
            setSpgOffset(0);
            setSpgHasMore(true);
            loadMoreSubPartGroups(0, debouncedSearch);
        } else if (['vehicle_model', 'modelCC', 'modelYear', 'alias', 'bs6'].includes(activeKey)) {
            setDynamicOptions([]);
            setDynOffset(0);
            setDynHasMore(true);
            loadMoreDynamicOptions(activeKey, 0, debouncedSearch);
        }
    }, [activeKey, debouncedSearch]);

    const loadMorePartsGroups = (offset: number, search?: string) => {
        setIsLoading(true);
        // Direct call without timeout for better responsiveness with debounced input
        const newGroups = getCategoriesPaginated(LIMIT, offset, search);
        if (newGroups.length < LIMIT) {
            setPgHasMore(false);
        }
        setPartsGroups((prev) => (offset === 0 ? newGroups : [...prev, ...newGroups]));
        setIsLoading(false);
    };

    const loadMoreSubPartGroups = (offset: number, search?: string) => {
        setIsLoading(true);
        const selectedCategories = localFilters['category_name'] || [];
        const newGroups = getBrandsByCategories(selectedCategories, LIMIT, offset, search);

        if (newGroups.length < LIMIT) {
            setSpgHasMore(false);
        }
        setSubPartGroups((prev) => (offset === 0 ? newGroups : [...prev, ...newGroups]));
        setIsLoading(false);
    };

    const loadMoreDynamicOptions = (key: string, offset: number, search?: string) => {
        setIsLoading(true);
        let newGroups: any[] = [];
        switch (key) {
            case 'vehicle_model':
                newGroups = getModelsPaginated(LIMIT, offset, search);
                break;
            case 'modelCC':
                newGroups = getModelCcPaginated(LIMIT, offset, search);
                break;
            case 'modelYear':
                newGroups = getModelYearPaginated(LIMIT, offset, search);
                break;
            case 'alias':
                newGroups = getAliasPaginated(LIMIT, offset, search);
                break;
            case 'bs6':
                newGroups = getBS6Paginated(LIMIT, offset, search);
                break;
        }

        if (newGroups.length < LIMIT) {
            setDynHasMore(false);
        }
        setDynamicOptions((prev) => (offset === 0 ? newGroups : [...prev, ...newGroups]));
        setIsLoading(false);
    };

    const handleLoadMore = () => {
        if (isLoading) return;

        if (activeKey === 'category_name' && pgHasMore) {
            const nextOffset = pgOffset + LIMIT;
            setPgOffset(nextOffset);
            loadMorePartsGroups(nextOffset, debouncedSearch);
        } else if (activeKey === 'brand' && spgHasMore) {
            const nextOffset = spgOffset + LIMIT;
            setSpgOffset(nextOffset);
            loadMoreSubPartGroups(nextOffset, debouncedSearch);
        } else if (['vehicle_model', 'modelCC', 'modelYear', 'alias', 'bs6'].includes(activeKey) && dynHasMore) {
            const nextOffset = dynOffset + LIMIT;
            setDynOffset(nextOffset);
            loadMoreDynamicOptions(activeKey, nextOffset, debouncedSearch);
        }
    };

    const toggleOption = (key: string, value: string) => {
        setLocalFilters((prev) => {
            const existing = prev[key] || [];
            const updated = existing.includes(value)
                ? existing.filter((v) => v !== value)
                : [...existing, value];

            return { ...prev, [key]: updated };
        });
    };

    const clearAll = () => {
        setLocalFilters({});
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.backdrop}>
                <View style={[styles.sheet, { paddingBottom: Platform.OS === 'android' ? insets.bottom : 0 }]}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.title}>Filters</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.close}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.content}>
                        {/* Left */}
                        <View style={styles.leftPane}>
                            {categories.map((key) => {
                                const active = key === activeKey;
                                return (
                                    <TouchableOpacity
                                        key={key}
                                        onPress={() => {
                                            setActiveKey(key);
                                            setSearchQuery('');
                                        }}
                                        style={[
                                            styles.leftItem,
                                            active && styles.leftItemActive,
                                        ]}
                                    >
                                        {active && <View style={styles.activeBar} />}
                                        <Text
                                            style={[
                                                styles.leftText,
                                                active && styles.leftTextActive,
                                            ]}
                                        >
                                            {LABELS[key] || key}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Right */}
                        <View style={styles.rightPane}>
                            <View style={styles.searchBox}>
                                <Ionicons name="search" size={20} color="#9CA3AF" />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search"
                                    value={searchQuery}
                                    onChangeText={(text) => {
                                        setSearchQuery(text);
                                        // Reset offsets and clear results immediately for better UX
                                        setPgOffset(0);
                                        setSpgOffset(0);
                                        setDynOffset(0);
                                        setPgHasMore(true);
                                        setSpgHasMore(true);
                                        setDynHasMore(true);
                                        setPartsGroups([]);
                                        setSubPartGroups([]);
                                        setDynamicOptions([]);
                                    }}
                                />
                            </View>

                            <FlatList
                                data={
                                    activeKey === 'category_name'
                                        ? partsGroups
                                        : activeKey === 'brand'
                                            ? subPartGroups
                                            : ['vehicle_model', 'modelCC', 'modelYear', 'alias', 'bs6'].includes(activeKey)
                                                ? dynamicOptions
                                                : (optionsMap[activeKey] || []).filter(v => v.toLowerCase().includes(searchQuery.toLowerCase()))
                                }
                                keyExtractor={(item: any, index) => {
                                    let key = '';
                                    if (typeof item === 'string') {
                                        key = item;
                                    } else if ('name' in item) {
                                        key = item.name;
                                    } else if ('brand' in item) {
                                        key = item.brand;
                                    } else if ('vehicle_model' in item) {
                                        key = item.vehicle_model;
                                    } else if ('modelCc' in item) {
                                        key = item.modelCc;
                                    } else if ('modelYear' in item) {
                                        key = item.modelYear;
                                    } else if ('alias' in item) {
                                        key = item.alias;
                                    } else if ('bs6' in item) {
                                        key = item.bs6;
                                    }
                                    return key + index;
                                }}
                                showsVerticalScrollIndicator={false}
                                onEndReached={handleLoadMore}
                                onEndReachedThreshold={0.5}
                                ListFooterComponent={
                                    isLoading && (activeKey === 'category_name' || activeKey === 'brand' || ['vehicle_model', 'modelCC', 'modelYear', 'alias', 'bs6'].includes(activeKey)) ? (
                                        <ActivityIndicator size="small" color="#000" style={{ padding: 10 }} />
                                    ) : null
                                }
                                renderItem={({ item }: { item: any }) => {
                                    let opt = '';
                                    if (typeof item === 'string') {
                                        opt = item;
                                    } else if ('name' in item) {
                                        opt = item.name;
                                    } else if ('brand' in item) {
                                        opt = item.brand;
                                    } else if ('vehicle_model' in item) {
                                        opt = item.vehicle_model;
                                    } else if ('modelCc' in item) {
                                        opt = item.modelCc;
                                    } else if ('modelYear' in item) {
                                        opt = item.modelYear;
                                    } else if ('alias' in item) {
                                        opt = item.alias;
                                    } else if ('bs6' in item) {
                                        opt = item.bs6;
                                    }

                                    const checked = localFilters[activeKey]?.includes(opt);
                                    if (opt.trim() === '') return null; // Skip empty options
                                    let displayText = opt;
                                    if (activeKey === 'bs6') {
                                        if (opt.toUpperCase() === 'Y') displayText = 'BSVI';
                                        else if (opt.toUpperCase() === 'N') displayText = 'Non BSVI';
                                    }

                                    return (
                                        <TouchableOpacity
                                            onPress={() => toggleOption(activeKey, opt)}
                                            style={styles.optionRow}
                                        >
                                            <View
                                                style={[
                                                    styles.checkbox,
                                                    checked && styles.checkboxChecked,
                                                ]}
                                            >
                                                {checked && <Text style={styles.check}>✓</Text>}
                                            </View>
                                            <Text style={styles.optionText}>{displayText}</Text>
                                            {/* <Text style={styles.optionText}>{opt}</Text> */}
                                        </TouchableOpacity>
                                    );
                                }}
                            />
                        </View>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.clearBtn} onPress={clearAll}>
                            <Text style={styles.clearText}>Clear All</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.applyBtn}
                            onPress={() => onApply(localFilters)}
                        >
                            <Text style={styles.applyText}>Apply</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: '85%',
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderColor: '#E5E7EB',
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
    },
    close: {
        fontSize: 20,
    },
    content: {
        flex: 1,
        flexDirection: 'row',
    },
    leftPane: {
        width: 140,
        backgroundColor: '#F3F4F6',
    },
    leftItem: {
        paddingVertical: 14,
        flexDirection: 'row',
        alignItems: 'center',
    },
    leftItemActive: {
        backgroundColor: '#EEF2F7',
    },
    leftText: {
        fontSize: 14,
        color: '#333',
        marginLeft: 12,
    },
    leftTextActive: {
        fontWeight: '600',
    },
    activeBar: {
        width: 4,
        height: '100%',
        backgroundColor: '#DC2626',
        borderRadius: 2,
    },
    rightPane: {
        flex: 1,
        padding: 16,
        paddingTop: 8,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        color: '#111827',
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 1.5,
        borderColor: '#111',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    checkboxChecked: {
        backgroundColor: '#111',
    },
    check: {
        color: '#fff',
        fontSize: 14,
    },
    optionText: {
        fontSize: 14,
    },
    footer: {
        flexDirection: 'row',
        gap: 12,
        padding: 16,
        borderTopWidth: 1,
        borderColor: '#E5E7EB',
        marginBottom: 16,
    },
    clearBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#111',
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
    },
    clearText: {
        fontWeight: '600',
    },
    applyBtn: {
        flex: 1,
        backgroundColor: '#111',
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
    },
    applyText: {
        color: '#fff',
        fontWeight: '600',
    },
});
