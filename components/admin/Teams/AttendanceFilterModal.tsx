import React from 'react';
import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import { COLORS, SIZES, FONT_FAMILY } from '@/constants/theme';
import CustomButton from '@components/admin/ui/CustomButton';
import CustomSelect from '@components/admin/ui/CustomSelect';
import { Check } from 'lucide-react-native';

const CheckIcon = Check as any;

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  dayFilter: 'start' | 'end' | null;
  setDayFilter: (val: 'start' | 'end' | null) => void;
  timeAfter: string;
  setTimeAfter: (val: string) => void;
  timeBefore: string;
  setTimeBefore: (val: string) => void;
  selectedRoles: string[];
  toggleRole: (role: string) => void;
  rolesList: string[];
  timeOptionsList: string[];
  onClear: () => void;
  onApply: () => void;
}

export default function AttendanceFilterModal({
  visible,
  onClose,
  dayFilter,
  setDayFilter,
  timeAfter,
  setTimeAfter,
  timeBefore,
  setTimeBefore,
  selectedRoles,
  toggleRole,
  rolesList,
  timeOptionsList,
  onClear,
  onApply,
}: Readonly<FilterModalProps>) {
  return (
    <Modal visible={visible} transparent={true} animationType="fade">
      <Pressable style={styles.filterOverlay} onPress={onClose}>
        <Pressable style={styles.filterModal} onPress={(e) => e.stopPropagation() as any}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filters</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text>x</Text>
            </Pressable>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.sectionTitle}>Day</Text>
            <View style={{ gap: 9, marginBottom: 18 }}>
              <Pressable style={styles.checkRow} onPress={() => setDayFilter('start')}>
                <View style={styles.radioOuter}>
                  {dayFilter === 'start' && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.checkText}>Day Start</Text>
              </Pressable>
              <Pressable style={styles.checkRow} onPress={() => setDayFilter('end')}>
                <View style={styles.radioOuter}>
                  {dayFilter === 'end' && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.checkText}>Day End</Text>
              </Pressable>
            </View>

            <Text style={styles.sectionTitle}>Time</Text>
            <View style={{ flexDirection: 'row', gap: 9, marginBottom: 18, zIndex: 100 }}>
              <View style={{ flex: 1 }}>
                <CustomSelect label="" value={timeAfter} options={timeOptionsList} onSelect={setTimeAfter} placeholder="After" />
              </View>
              <View style={{ flex: 1 }}>
                <CustomSelect label="" value={timeBefore} options={timeOptionsList} onSelect={setTimeBefore} placeholder="Before" />
              </View>
            </View>

            <Text style={styles.sectionTitle}>Role</Text>
            <View style={{ gap: 9 }}>
              {rolesList.map((role) => {
                const isSelected = selectedRoles.includes(role);
                return (
                  <Pressable key={role} style={styles.checkRow} onPress={() => toggleRole(role)}>
                    <View style={[styles.checkbox, isSelected && { backgroundColor: COLORS.color1E1E1E }]}>
                      {isSelected && <CheckIcon size={8} color="#FFF" />}
                    </View>
                    <Text style={styles.checkText}>{role}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.modalFooter}>
            <CustomButton title="Clear All" variant="outline" onPress={onClear} style={{ flex: 1 }} />
            <CustomButton title="Apply" onPress={onApply} style={{ flex: 1 }} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  filterOverlay: { flex: 1, backgroundColor: COLORS.color00030, justifyContent: 'flex-end', alignItems: 'flex-end', paddingRight: 40 },
  filterModal: { width: 360, backgroundColor: COLORS.colorFFFFFF, borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden', boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)' as any },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, borderBottomWidth: 1, borderBottomColor: COLORS.colorEEEEEE },
  modalTitle: { fontSize: SIZES.fontSizeXL, fontFamily: FONT_FAMILY.ArchivoBold, color: COLORS.color1E1E1E },
  closeBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.colorEEEEEE, justifyContent: 'center', alignItems: 'center' },
  modalContent: { padding: 18 },
  sectionTitle: { fontSize: SIZES.fontSizeM, fontFamily: FONT_FAMILY.ArchivoSemiBold, color: COLORS.color1E1E1E, marginBottom: 9 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  radioOuter: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: COLORS.color1E1E1E, justifyContent: 'center', alignItems: 'center' },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.color1E1E1E },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 1.25, borderColor: COLORS.color1E1E1E, justifyContent: 'center', alignItems: 'center' },
  checkText: { fontSize: SIZES.fontSizeXM, fontFamily: FONT_FAMILY.archivoRegular, color: COLORS.color545454 },
  modalFooter: { flexDirection: 'row', gap: 12, padding: 18, borderTopWidth: 1, borderTopColor: COLORS.colorEEEEEE },
});