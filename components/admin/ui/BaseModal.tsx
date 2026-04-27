import { COLORS } from '@/constants/theme';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

interface BaseModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  align?: 'center' | 'flex-end'; // Center for alerts, flex-end for side modals
}

export default function BaseModal({ visible, onClose, children, align = 'center' }: Readonly<BaseModalProps>) {
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { justifyContent: align }]}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.contentContainer}>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: COLORS.color00030, // 30% opacity black
    alignItems: 'center',
    padding: 18, // Scaled from 24
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  contentContainer: {
    zIndex: 1,
    // Max width to ensure it doesn't stretch too far on large web screens
    maxWidth: '100%', 
  }
});