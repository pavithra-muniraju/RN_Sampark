
import CustomButton from '@/components/admin/ui/CustomButton';
import appTheme, { COLORS } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons'; // For the close (X) icon, install with: expo install @expo/vector-icons
import { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

type FilterOption = {
  key: string;
  label: string;
};

type FilterCategory = {
  key: string;
  label: string;
  type?: 'checkbox' | 'radio' | 'search-checkbox' | 'search-radio';
  options?: FilterOption[];
};
const FILTER_CATEGORIES: FilterCategory[] = [
  {
    key: 'subtype',
    label: 'Sort by Subtype',
    // type: 'search-checkbox',
    options: [
      { key: 'retailer', label: 'Retailer' },
      { key: 'mechanic', label: 'Mechanic' },
      { key: 'technician', label: 'Technician' },
    ],
  },
  {
    key: 'searchByPDSE',
    label: 'Search by PDSE',
    // type: 'search-checkbox',
    options: [
      { key: 'assam', label: 'Assam D NE' },
      { key: 'bengaluru', label: 'Bengaluru' },
      { key: 'bhopal', label: 'Bhopal' },
      { key: 'chandigarh', label: 'Chandigarh' },
      { key: 'chennai', label: 'Chennai' },
      { key: 'delhi', label: 'Delhi' },
      { key: 'hyderabad', label: 'Hyderabad' },
      { key: 'jaipur', label: 'Jaipur' },
      { key: 'kochi', label: 'Kochi' },
    ],
  },
  {
    key: 'lastVisited',
    label: 'Last Visited',
    type: 'radio',
    options: [
      { key: '7days', label: '7 Days' },
      { key: '15days', label: '15 Days' },
      { key: 'more30', label: 'More than 30 Days' },
    ],
  },
  {
    key: 'noDispatch',
    label: 'No dispatch',
    type: 'radio',
    options: [
      { key: 'yes', label: 'Yes' },
      { key: 'no', label: 'No' },
    ],
  },
  {
    key: 'fosterRetailer',
    label: 'Foster Retailer',
    type: 'radio',
    options: [
      { key: 'yes', label: 'Yes' },
      { key: 'no', label: 'No' },
    ],
  },
  {
    key: 'customerStatus', label: 'Customer Status',
    // type: 'search-checkbox',
    options: [
      { key: 'approved', label: 'Approved' },
      { key: 'pending', label: 'Pending' },
      { key: 'rejected', label: 'Rejected' },
    ],
  },
  {
    key: 'geoLocationStatus', label: 'Geo-location Status',
    // type: 'search-checkbox',
    options: [
      { key: 'available', label: 'Available' },
      { key: 'notAvailable', label: 'Not Available' },
      { key: 'locked', label: 'Locked' },
    ],
  },
  { key: 'hgpdCode', label: 'HGPD Code', type: 'search-checkbox', },
  { key: 'areaOffice', label: 'Area Office', type: 'search-checkbox', },
];

type Props = {
  visible: boolean;
  onClose: () => void;
  onApply: (selectedFilters: Record<string, string[]>) => void;
};

export default function FilterModal({ visible, onClose, onApply }: Props) {
  const [selectedCategory, setSelectedCategory] = useState(FILTER_CATEGORIES[0].key);
  const [searchTerm, setSearchTerm] = useState('');
  // Store selected options as array of keys per category
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});

  const category = FILTER_CATEGORIES.find((cat) => cat.key === selectedCategory);

  // Filter options by search term
  const filteredOptions = useMemo(() => {
    if (!category?.options) return [];
    if (!searchTerm.trim()) return category.options;

    const lowerTerm = searchTerm.toLowerCase();
    return category.options.filter((opt) =>
      opt.label.toLowerCase().includes(lowerTerm)
    );
  }, [category, searchTerm]);

  // Toggle checkbox selection
  function toggleCheckbox(key: string) {
    setSelectedFilters((prev) => {
      const current = prev[selectedCategory] || [];
      if (current.includes(key)) {
        return { ...prev, [selectedCategory]: current.filter((k) => k !== key) };
      } else {
        return { ...prev, [selectedCategory]: [...current, key] };
      }
    });
  }

  // Select radio option (only one)
  function selectRadio(key: string) {
    setSelectedFilters((prev) => ({
      ...prev,
      [selectedCategory]: [key],
    }));
  }

function clearAll() {
  const clearedFilters = {};
  setSelectedFilters(clearedFilters);
  setSearchTerm('');
  onApply(clearedFilters);
  onClose();
}

  // Apply filters callback
  function applyFilters() {
    onApply(selectedFilters);
    onClose();
  }

  // Helper for isChecked state
  function isChecked(key: string) {
    return selectedFilters[selectedCategory]?.includes(key);
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.scopedOverlay}>
        <View style={styles.modalPositioner}>
          <View style={styles.modalContainer}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Filters</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color="#444" />
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              {/* Left Menu */}
              <ScrollView style={styles.menu}>
                {FILTER_CATEGORIES.map(({ key, label }) => (
                  <TouchableOpacity
                    key={key}
                    onPress={() => {
                      setSelectedCategory(key);
                      setSearchTerm('');
                    }}
                    style={[
                      styles.menuItem,
                      selectedCategory === key && styles.menuItemSelected,
                    ]}
                    activeOpacity={0.7}
                  >
                    {selectedCategory === key && <View style={styles.activeIndicator} />}
                    <Text
                      style={[
                        styles.menuText,
                        selectedCategory === key && styles.menuTextSelected,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Right Panel */}
              <View style={styles.options}>
                {/* Search input only for search types */}
                {(category?.type === 'search-checkbox' || category?.type === 'search-radio') && (
                  <TextInput
                    placeholder={`Search ${category.label}`}
                    value={searchTerm}
                    onChangeText={setSearchTerm}
                    style={styles.searchInput}
                  />
                )}

                <ScrollView>
                  {filteredOptions.length === 0 ? (
                    <Text style={{ padding: 10, color: '#666' }}>
                      No results found
                    </Text>
                  ) : (
                    filteredOptions.map(({ key, label }) => {
                      const checked = isChecked(key);

                      if (category?.type === 'radio' || category?.type === 'search-radio') {
                        return (
                          <TouchableOpacity
                            key={key}
                            style={styles.optionItem}
                            onPress={() => selectRadio(key)}
                            activeOpacity={0.7}
                          >
                            <View style={[styles.radioOuter, checked && styles.radioOuterChecked]}>
                              {checked && <View style={styles.radioInner} />}
                            </View>
                            <Text style={styles.optionText}>{label}</Text>
                          </TouchableOpacity>
                        );
                      }

                      // checkbox or search-checkbox
                      return (
                        <TouchableOpacity
                          key={key}
                          style={styles.optionItem}
                          onPress={() => toggleCheckbox(key)}
                          activeOpacity={0.7}
                        >
                          <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                            {checked && (
                              <Ionicons name="checkmark" size={16} color="white" />
                            )}
                          </View>
                          <Text style={styles.optionText}>{label}</Text>
                        </TouchableOpacity>
                      );
                    })
                  )}
                </ScrollView>
              </View>
            </View>

            {/* Footer Buttons */}
            <View style={styles.footer}>
              <CustomButton title="Clear All" variant="outline" onPress={clearAll} style={{ flex: 1 }} />
              <CustomButton title="Apply" onPress={applyFilters} style={{ flex: 1 }} />
              {/* <TouchableOpacity style={[styles.button, styles.clearButton]} onPress={clearAll}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.applyButton]} onPress={applyFilters}>
              <Text style={styles.applyButtonText}>Apply</Text>
            </TouchableOpacity> */}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const BOX_SIZE = 16;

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
    width: 400,
    //  height: 500,
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderRadius: 15,
    // paddingVertical: 16,
    // paddingHorizontal: 10,
    boxShadow: '0px 3px 18px rgba(0, 0, 0, 0.15)', // Scaled from 4px 24px
    shadowColor: appTheme.COLORS.color000000,
    shadowOpacity: 0.1, shadowRadius: 40,
    elevation: 10, gap: 16,

  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE }, // Scaled from 20
  title: { fontSize: appTheme.SIZES.fontSizeL, fontFamily: appTheme.FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },

  content: {
    flexDirection: 'row',
    height: 350,
  },
  menu: {
    // width: 350, 
    backgroundColor: COLORS.colorF4F8FC, paddingVertical: 9
  },
  menuItem: { paddingVertical: 12, paddingHorizontal: 15, position: 'relative' }, // Scaled from 16, 20
  menuItemSelected: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
  },
  activeIndicator: { position: 'absolute', left: 0, top: 7, bottom: 7, width: 3, backgroundColor: COLORS.colorAC2929, borderTopRightRadius: 3, borderBottomRightRadius: 3 }, // Scaled from 10, 4, 4

  menuText: {
    fontFamily: appTheme.FONT_FAMILY.ArchivoMedium,
    color: appTheme.COLORS.color545454,
    fontSize: appTheme.SIZES.fontSizeS
  },
  menuTextSelected: {
    fontFamily: appTheme.FONT_FAMILY.ArchivoBold,
    color: appTheme.COLORS.color1E1E1E,
  },
  options: {
    width: '60%',
    paddingHorizontal: 10,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorEEEEEE,
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  checkbox: {
    width: BOX_SIZE, height: BOX_SIZE, borderWidth: 1,
    borderRadius: 4,
    borderColor: appTheme.COLORS.color00030,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxChecked: { backgroundColor: COLORS.color1E1E1E, borderColor: COLORS.color1E1E1E },

  // 👉 Mapped XM (14px) to XXS (10px)
  radioOuter: {
    width: BOX_SIZE, height: BOX_SIZE, borderWidth: 1,
    borderRadius: BOX_SIZE / 2,
    borderColor: appTheme.COLORS.color00030,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioOuterChecked: {
    borderColor: appTheme.COLORS.color000000,
  },
  radioInner: {
    width: BOX_SIZE / 2,
    height: BOX_SIZE / 2,
    borderRadius: BOX_SIZE / 4,
    backgroundColor: appTheme.COLORS.color000000,
  },
  optionText: {
    fontSize: appTheme.SIZES.fontSizeS,
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: appTheme.FONT_FAMILY.archivoRegular,
  },
  footer: { flexDirection: 'row', padding: 15, borderTopWidth: 1, borderTopColor: COLORS.colorEEEEEE, gap: 12 } // Scaled from 20, 16
  ,
  button: {
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 20,
    minWidth: 170,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: appTheme.COLORS.color00030,
  },
  clearButtonText: {
    color: appTheme.COLORS.color1E1E1E70,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
  applyButton: {
    backgroundColor: appTheme.COLORS.color000000,
  },
  applyButtonText: {
    color: appTheme.COLORS.colorFFFFFF,
    fontFamily: appTheme.FONT_FAMILY.ArchivoSemiBold,
  },
});