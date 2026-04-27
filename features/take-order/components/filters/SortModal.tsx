import { MaterialIcons } from '@expo/vector-icons';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SortType } from './useProductFilters';

type Props = {
    visible: boolean;
    selected: SortType;
    onClose: () => void;
    onApply: (val: 'HIGH' | 'LOW') => void;
};

export default function SortModal({
    visible,
    selected,
    onClose,
    onApply,
}: Props) {
    return (
        <Modal transparent animationType="fade" visible={visible}>
            <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Sort By</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.close}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.option}
                        onPress={() => onApply('HIGH')}
                    >
                        <Text>Price: High to Low</Text>
                        {selected === 'HIGH' ? <MaterialIcons name="radio-button-checked" size={20} color="black" />
                            :
                            <MaterialIcons name="radio-button-unchecked" size={20} color="black" />
                        }
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.option}
                        onPress={() => onApply('LOW')}
                    >
                        <Text>Price: Low to High</Text>
                        {selected === 'LOW' ? <MaterialIcons name="radio-button-checked" size={20} color="black" />
                            :
                            <MaterialIcons name="radio-button-unchecked" size={20} color="black" />
                        }
                    </TouchableOpacity>
                </View>
            </View>
            </SafeAreaView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#fff',
        padding: 16,
        paddingBottom: 50,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
    },
    close: {
        fontSize: 18,
    },
    option: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 14,
    },
});
