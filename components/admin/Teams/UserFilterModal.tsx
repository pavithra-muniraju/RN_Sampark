import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { Check, Search, X } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import CustomButton from '../ui/CustomButton';

const XIcon = X as any;
const CheckIcon = Check as any;
const SearchIcon = Search as any;

const TABS = ['Sort by Team', 'Inactive since', 'User Status', 'Designation', 'HGPD Code'];

const FILTER_DATA = {
  'Sort by Team': ['APSM', 'ZPSM', 'HO', 'TPSM', 'PDSM', 'PDSE', 'HGPD', 'PD'],
  'Inactive since': ['Today', 'Yesterday', 'Last 7 days', 'Last 15 days', 'Last 30 days', 'Last 60 days', 'Last 90 days'],
  'User Status': ['Active', 'Inactive', 'Invited', 'Not Invited'],
  'Designation': ['APSM', 'ZPSM', 'HO', 'TPSM', 'PDSM', 'PDSE', 'HGPD', 'PD'],
};

interface UserFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply?: (filters: any) => void;
}

export default function UserFilterModal({ visible, onClose, onApply }: Readonly<UserFilterModalProps>) {
  const [activeTab, setActiveTab] = useState(TABS[0]);
  
  // States for each filter category
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [selectedInactive, setSelectedInactive] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [selectedDesignations, setSelectedDesignations] = useState<string[]>([]);
  const [hgpdCode, setHgpdCode] = useState('');

  // If not visible, render nothing (replaces standard Modal behavior)
  if (!visible) return null;

  const getActiveListAndSetter = () => {
    switch (activeTab) {
      case 'Sort by Team': return { list: selectedTeams, setter: setSelectedTeams, options: FILTER_DATA['Sort by Team'] };
      case 'Inactive since': return { list: selectedInactive, setter: setSelectedInactive, options: FILTER_DATA['Inactive since'] };
      case 'User Status': return { list: selectedStatus, setter: setSelectedStatus, options: FILTER_DATA['User Status'] };
      case 'Designation': return { list: selectedDesignations, setter: setSelectedDesignations, options: FILTER_DATA['Designation'] };
      default: return null;
    }
  };

  const toggleCheckbox = (item: string) => {
    const activeData = getActiveListAndSetter();
    if (!activeData) return;
    const { setter } = activeData;
    setter((prev: string[]) => prev.includes(item) ? prev.filter(t => t !== item) : [...prev, item]);
  };

  const clearAll = () => {
    setSelectedTeams([]);
    setSelectedInactive([]);
    setSelectedStatus([]);
    setSelectedDesignations([]);
    setHgpdCode('');
  };

  const handleApply = () => {
    if (onApply) {
      onApply({
        teams: selectedTeams,
        inactiveSince: selectedInactive,
        status: selectedStatus,
        designations: selectedDesignations,
        hgpdCode: hgpdCode,
      });
    }
    onClose();
  };

  const renderContent = () => {
    if (activeTab === 'HGPD Code') {
      return (
        <View style={{ padding: 18 }}> {/* Scaled from 24 */}
          <View style={styles.hgpdSearchBox}>
            <SearchIcon size={13} color={COLORS.color8C8C8C} /> {/* Scaled from 18 */}
            <TextInput 
              placeholder="HGPD Code" 
              style={styles.hgpdInput} 
              placeholderTextColor={COLORS.color8C8C8C}
              value={hgpdCode}
              onChangeText={setHgpdCode}
            />
          </View>
        </View>
      );
    }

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
                {isSelected && <CheckIcon size={9} color={COLORS.colorFFFFFF} />} {/* Scaled from 12 */}
              </View>
              <Text style={styles.checkboxLabel}>{item}</Text>
            </Pressable>
          );
        }}
      />
    );
  };

  return (
    // Scoped Overlay: Covers only the parent container (which is `styles.mainContent` in UserListScreen)
    <Pressable style={styles.scopedOverlay} onPress={onClose}>
      
      {/* Positioner: Pushes the modal box to the bottom-right */}
      <View style={styles.modalPositioner}>
        
        {/* The Modal Box itself. `stopPropagation` prevents clicks inside from closing it */}
        <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation() as any}>
          
          <View style={styles.header}>
            <Text style={styles.title}>Filters</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <XIcon size={12} color={COLORS.color1E1E1E} /> {/* Scaled from 16 */}
            </Pressable>
          </View>

          <View style={styles.body}>
            <View style={styles.sidebar}>
              {TABS.map(tab => (
                <Pressable 
                  key={tab} 
                  style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
                  onPress={() => setActiveTab(tab)}
                >
                  {activeTab === tab && <View style={styles.activeIndicator} />}
                  <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                    {tab}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.contentArea}>
              {renderContent()}
            </View>
          </View>

          <View style={styles.footer}>
            <CustomButton title="Clear All" variant="outline" onPress={clearAll} style={{ flex: 1 }} />
            <CustomButton title="Apply" onPress={handleApply} style={{ flex: 1 }} />
          </View>

        </Pressable>
      </View>
    </Pressable>
  );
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
    width: 329, // Scaled from 450
    backgroundColor: COLORS.colorFFFFFF, 
    borderTopLeftRadius: 15, // Scaled from 20
    borderTopRightRadius: 15, // Scaled from 20
    overflow: 'hidden', 
    boxShadow: '0px 3px 18px rgba(0, 0, 0, 0.15)' // Scaled from 4px 24px
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE }, // Scaled from 20
  
  // 👉 Mapped L (18px) to S (13px)
  title: { fontSize: SIZES.fontSizeS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  
  closeBtn: { padding: 4, backgroundColor: COLORS.colorF4F8FC, borderRadius: 15 }, // Scaled from 6, 20
  body: { flexDirection: 'row', height: 256 }, // Scaled from 350
  sidebar: { width: 131, backgroundColor: COLORS.colorF4F8FC, paddingVertical: 9 }, // Scaled from 180, 12
  tabBtn: { paddingVertical: 12, paddingHorizontal: 15, position: 'relative' }, // Scaled from 16, 20
  tabBtnActive: { backgroundColor: COLORS.colorFFFFFF },
  activeIndicator: { position: 'absolute', left: 0, top: 7, bottom: 7, width: 3, backgroundColor: COLORS.colorAC2929, borderTopRightRadius: 3, borderBottomRightRadius: 3 }, // Scaled from 10, 4, 4
  
  // 👉 Mapped XM (14px) to XXS (10px)
  tabText: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoMedium, color: COLORS.color545454 },
  
  tabTextActive: { color: COLORS.color1E1E1E, fontFamily: FONT_FAMILY.ArchivoBold },
  
  contentArea: { flex: 1, backgroundColor: COLORS.colorFFFFFF },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 9 }, // Scaled from 12
  checkbox: { width: 13, height: 13, borderWidth: 1, borderColor: COLORS.color8C8C8C, borderRadius: 3, justifyContent: 'center', alignItems: 'center' }, // Scaled from 18, 18, 4
  checkboxActive: { backgroundColor: COLORS.color1E1E1E, borderColor: COLORS.color1E1E1E },
  
  // 👉 Mapped XM (14px) to XXS (10px)
  checkboxLabel: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  
  hgpdSearchBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 6, paddingHorizontal: 9, height: 29, gap: 6 }, // Scaled from 8, 12, 40, 8
  
  // 👉 Mapped XM (14px) to XXS (10px)
  hgpdInput: { flex: 1, fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.archivoRegular, outlineStyle: 'none' } as any,
  
  footer: { flexDirection: 'row', padding: 15, borderTopWidth: 1, borderTopColor: COLORS.colorEEEEEE, gap: 12 } // Scaled from 20, 16
});