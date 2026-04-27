import { COLORS, FONT_FAMILY, SIZES } from '@/constants/theme';
import { StyleSheet, Text, View } from 'react-native';

import BaseModal from '@/components/admin/ui/BaseModal';
import CustomButton from '@/components/admin/ui/CustomButton';
import { AlertCircle, CheckCircle2 } from 'lucide-react-native';

const AlertCircleIcon = AlertCircle as any;
const CheckCircle2Icon = CheckCircle2 as any;

interface FeedbackModalProps {
  visible: boolean;
  variant: 'success' | 'warning';
  title: string;
  subtitle: string;
  onClose: () => void;
  onConfirm?: () => void;
}

export default function FeedbackModal({ 
  visible, 
  variant, 
  title, 
  subtitle, 
  onClose, 
  onConfirm 
}: FeedbackModalProps) {
  
  if (variant === 'success') {
    return (
      <BaseModal visible={visible} onClose={onClose}>
        <View style={styles.successContainer}>
          <CheckCircle2Icon size={35} color={COLORS.colorFFFFFF} strokeWidth={1.5} /> {/* Scaled from 48 */}
          <Text style={styles.successTitle}>{title}</Text>
          <Text style={styles.successSubtitle}>{subtitle}</Text>
        </View>
      </BaseModal>
    );
  }

  return (
    <BaseModal visible={visible} onClose={onClose}>
      <View style={styles.warningContainer}>
        <View style={styles.warningIconBg}>
          <AlertCircleIcon size={24} color={COLORS.colorAC2929} /> {/* Scaled from 24 */}
        </View>
        <Text style={styles.warningTitle}>{title}</Text>
        <Text style={styles.warningSubtitle}>
          {/* Support basic HTML-like bolding for the word 'delete' or 'download' if needed, otherwise just plain text */}
          {subtitle}
        </Text>
        
        <View style={styles.actionRow}>
          <CustomButton 
            title="Yes" 
            onPress={() => { onConfirm && onConfirm(); onClose(); }} 
            style={{ flex: 1 }} 
          />
          <CustomButton 
            title="No" 
            variant="outline" 
            onPress={onClose} 
            style={{ flex: 1 }} 
          />
        </View>
      </View>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  successContainer: {
    backgroundColor: COLORS.color09AE35, // Green background from theme
    padding: 40, // Scaled from 40
    borderRadius: 12, // Scaled from 16
    alignItems: 'center',
    width: 400, // Scaled from 400
    gap: 16, // Scaled from 16
  },
  
  
  successTitle: {
    fontSize: SIZES.fontSizeL,
    fontFamily: FONT_FAMILY.ArchivoBold,
    color: COLORS.colorFFFFFF,
  },
  
  // 👉 Mapped XM (14px) to XXS (10px) and replaced default fontWeight
  successSubtitle: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.colorFFFFFF,
    textAlign: 'center',
  },
  warningContainer: {
    backgroundColor: COLORS.colorFFFFFF,
    padding: 32, // Scaled from 32
    borderRadius: 12, // Scaled from 16
    alignItems: 'center',
    width: 400, // Scaled from 400
    gap: 16, // Scaled from 16
  },
  warningIconBg: {
    width: 48, // Scaled from 48
    height: 48, // Scaled from 48
    borderRadius: 8, // Scaled from 8
    backgroundColor: COLORS.colorFFE2E2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8, // Scaled from 8
  },
  
  // 👉 Mapped L (18px) to S (13px) and replaced fontWeight
  warningTitle: {
    fontSize: SIZES.fontSizeL,
    fontFamily: FONT_FAMILY.ArchivoBold,
    color: COLORS.color1E1E1E,
  },
  
  // 👉 Mapped XM (14px) to XXS (10px) and replaced default fontWeight
  warningSubtitle: {
    fontSize: SIZES.fontSizeXM,
    fontFamily: FONT_FAMILY.archivoRegular,
    color: COLORS.color545454,
    textAlign: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12, // Scaled from 16
    width: '100%',
    marginTop: 16, // Scaled from 16
  }
});