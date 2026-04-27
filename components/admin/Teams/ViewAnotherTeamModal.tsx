import Pill from '@/components/admin/ui/Pill';
import { COLORS, FONT_FAMILY, FONT_SIZES, SIZES } from '@/constants/theme';
import CustomButton from '@components/admin/ui/CustomButton';
import { Search, User } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const SearchIcon = Search as any;
const UserIcon = User as any;

const MOCK_HO = Array.from({ length: 10 }).map((_, i) => ({
  id: `ho_${i}`,
  name: `HO Manager ${i + 1}`,
  designation: 'HO',
  role: 'Manager'
}));

const MOCK_TEAM = [
  { id: 'team_1', name: 'Aman Gupta', designation: 'ZPSM', role: 'Manager' },
  { id: 'team_2', name: 'Tripati Shukla', designation: 'ZPSM', role: 'Manager' },
];

interface ViewAnotherTeamModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ViewAnotherTeamModal({ visible, onClose }: Readonly<ViewAnotherTeamModalProps>) {
  const [selectedHO, setSelectedHO] = useState<string | null>(null);
  const [selectedTeamMember, setSelectedTeamMember] = useState<string | null>(null);

  // 👉 NEW: Search state
  const [searchQuery, setSearchQuery] = useState('');

  const handleClear = () => {
    setSelectedHO(null);
    setSelectedTeamMember(null);
    setSearchQuery(''); // Also clear search on reset
  };

  // 👉 NEW: Filtering Logic
  const filteredHO = MOCK_HO.filter(ho =>
    ho.name.toLowerCase().includes(searchQuery.toLowerCase())
    || ho.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTeam = MOCK_TEAM.filter(member =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase())
    || member.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Modal visible={visible} transparent={true} animationType="fade">
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation() as any}>
          <View style={styles.header}>
            <Text style={styles.title}>View Activities For</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>×</Text>
            </Pressable>
          </View>

          <View style={styles.content}>
            <View style={styles.searchBox}>
              <SearchIcon size={16} color={COLORS.color8C8C8C} />
              <TextInput
                placeholder="Search by User ID or Name"
                style={styles.searchInput}
                placeholderTextColor={COLORS.color8C8C8C}
                value={searchQuery} // 👉 Bound value
                onChangeText={setSearchQuery} // 👉 Bound onChange
              />
            </View>

            <ScrollView style={styles.listArea} showsVerticalScrollIndicator={false}>
              {/* If no results found, show a friendly message */}
              {filteredHO.length === 0 && (
                <Text style={{ textAlign: 'center', color: COLORS.color8C8C8C, marginTop: 20 }}>
                  No users found.
                </Text>
              )}

              {/* 👉 Use filteredHO instead of MOCK_HO */}
              {filteredHO.map((item) => (
                <View key={item.id} style={{ marginBottom: 9 }}>

                  {/* HO ITEM */}
                  <Pressable
                    style={[styles.teamCard, selectedHO === item.id && styles.teamCardActive]}
                    onPress={() => {
                      setSelectedHO(selectedHO === item.id ? null : item.id);
                      setSelectedTeamMember(null);
                    }}
                  >
                    <View style={styles.radioOuter}>
                      {selectedHO === item.id && <View style={styles.radioInner} />}
                    </View>
                    <View style={styles.avatar}><UserIcon size={12} color={COLORS.color1E1E1E} fill={COLORS.color1E1E1E} /></View>
                    <View>
                      <Text style={styles.nameText}>{item.name}</Text>
                      <Text style={styles.subText}>Designation : {item.designation}</Text>
                    </View>
                    <View style={{ marginLeft: 'auto' }}>
                      <Pill
                        text={item.role}
                        backgroundColor="#F4F8FC"
                        textColor="#545454"
                      />
                    </View>
                  </Pressable>

                  {/* EXPANDS SPECIFIC TEAM RIGHT BELOW THE SELECTED HO */}
                  {selectedHO === item.id && filteredTeam.length > 0 && (
                    <View style={styles.teamSection}>
                      <Text style={styles.sectionLabel}>Team</Text>
                      <View style={{ gap: 9 }}>
                        {/* 👉 Use filteredTeam instead of MOCK_TEAM */}
                        {filteredTeam.map((teamItem) => (
                          <Pressable
                            key={teamItem.id}
                            style={[styles.teamCard, selectedTeamMember === teamItem.id && styles.teamCardActive]}
                            onPress={() => setSelectedTeamMember(teamItem.id)}
                          >
                            <View style={styles.radioOuter}>
                              {selectedTeamMember === teamItem.id && <View style={styles.radioInner} />}
                            </View>
                            <View style={styles.avatar}><UserIcon size={12} color={COLORS.color1E1E1E} /></View>
                            <View>
                              <Text style={styles.nameText}>{teamItem.name}</Text>
                              <Text style={styles.subText}>Designation : {teamItem.designation}</Text>
                              {/* <Text style={styles.subText}>Role : {teamItem.role}</Text> */}
                            </View>
                            <View style={{ marginLeft: 'auto' }}>
                              <Pill
                                text={item.role}
                                backgroundColor="#F4F8FC"
                                textColor="#545454"
                              />
                            </View>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.footer}>
            <CustomButton title="Clear" variant="outline" onPress={handleClear} style={{ flex: 1 }} />
            <CustomButton title="Apply" onPress={onClose} style={{ flex: 1 }} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.color00030,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingRight: 40
  },
  modalContainer: {

    width: 400,
    backgroundColor: COLORS.colorFFFFFF,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    overflow: 'hidden',
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)' as any
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE },
  title: { fontSize: SIZES.fontSizeL, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  closeBtn: { width: 25, height: 25, borderRadius: 10, backgroundColor: COLORS.colorF4F8FC, justifyContent: 'center', alignItems: 'center' },
  closeBtnText: { fontSize: 18, color: COLORS.color1E1E1E, fontFamily: FONT_FAMILY.ArchivoBold, marginTop: -2 },

  content: { padding: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 6, paddingHorizontal: 9, height: 32, gap: 6, marginBottom: 12 },
  searchInput: { flex: 1, fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, outlineStyle: 'none' } as any,

  listArea: { maxHeight: 300 },

  teamCard: { flexDirection: 'row', alignItems: 'center', padding: 9, borderWidth: 1, borderColor: COLORS.colorEEEEEE, borderRadius: 6, gap: 9 },
  teamCardActive: { borderColor: COLORS.color1E1E1E },
  radioOuter: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: COLORS.color1E1E1E, justifyContent: 'center', alignItems: 'center' },
  radioInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.color1E1E1E },
  avatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.colorF4F8FC, justifyContent: 'center', alignItems: 'center' },
  nameText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E },
  subText: { fontSize: FONT_SIZES.paragraph2, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454, marginTop: 2 },

  teamSection: { marginTop: 9, paddingLeft: 22 },
  sectionLabel: { fontSize: SIZES.fontSizeXXS, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E, marginBottom: 9 },

  footer: { flexDirection: 'row', gap: 12, padding: 16, borderTopWidth: 1, borderTopColor: COLORS.colorEEEEEE }
});