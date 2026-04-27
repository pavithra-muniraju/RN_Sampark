import { CustomLoaderPillsType } from '@/components/mobile/CustomLoaderPillsType';
import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Modal from 'react-native-modal';

interface OrderSavingOverlayProps {
    visible: boolean;
    onClose: () => void;
    manualStep?: 'loading' | 'success' | null; // If provided, controls the step externally
    loadingTitle?: string;
    loadingSubtitle?: string;
    successTitle?: string;
    successSubtitle?: string;
    retailerName?: string;
}

export default function OrderSavingOverlay({
    visible,
    onClose,
    manualStep,
    loadingTitle = "Confirming your order..",
    loadingSubtitle = "this may take a few seconds..",
    successTitle = "Order Confirmed",
    successSubtitle = "Order will be shipped and billed to",
    retailerName = "Nisha Auto Motors"
}: Readonly<OrderSavingOverlayProps>) {
    const [internalStep, setInternalStep] = useState<'loading' | 'success'>('loading');

    // Use manualStep if provided, otherwise use internalStep
    const step = manualStep ?? internalStep;

    useEffect(() => {
        if (visible && !manualStep) {
            setInternalStep('loading');

            // Transition to success after 2 seconds
            const successTimer = setTimeout(() => {
                setInternalStep('success');
            }, 2000);

            // Close overlay after another 2 seconds
            const closeTimer = setTimeout(() => {
                onClose();
            }, 4000);

            return () => {
                clearTimeout(successTimer);
                clearTimeout(closeTimer);
            };
        }
    }, [visible, onClose, manualStep]);

    return (
        <Modal
            isVisible={visible}
            style={styles.modal}
            animationIn="fadeIn"
            animationOut="fadeOut"
            useNativeDriver
            backdropOpacity={1} // Full opacity to hide content behind
        >
            <View style={[styles.container, step === 'success' ? styles.successBackground : styles.loadingBackground]}>
                {step === 'loading' ? (
                    <View style={styles.content}>
                        <View style={styles.loaderContainer}>
                            <CustomLoaderPillsType color="#000" />
                        </View>
                        <Text style={styles.title}>{loadingTitle}</Text>
                        <Text style={styles.subtitle}>{loadingSubtitle}</Text>
                    </View>
                ) : (
                    <View style={styles.content}>
                        <View style={styles.successIconContainer}>
                            <Feather name="check" size={40} color="#22C55E" />
                        </View>
                        <Text style={styles.successTitle}>{successTitle}</Text>
                        <Text style={styles.successSubtitle}>{successSubtitle}</Text>
                        <Text style={styles.successSubtitle}>{retailerName}</Text>
                    </View>
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modal: {
        margin: 0,
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingBackground: {
        backgroundColor: '#fff',
    },
    successBackground: {
        backgroundColor: '#22C55E', // Green
    },
    content: {
        alignItems: 'center',
    },
    loaderContainer: {
        marginBottom: 24,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#6B7280',
    },
    successIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 12,
    },
    successSubtitle: {
        fontSize: 16,
        color: '#fff',
        opacity: 0.9,
    },
});
