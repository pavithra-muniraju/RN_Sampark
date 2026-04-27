import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Toast from 'react-native-toast-message';

interface RemarkSectionProps {
    remark: string;
    setRemark: React.Dispatch<React.SetStateAction<string>>;
}

export default function RemarkSection({ remark, setRemark }: Readonly<RemarkSectionProps>) {
    const handleTextChange = (text: string) => {
        if (text.length > 200) {
            Toast.show({
                type: 'error',
                text1: 'Warning',
                text2: 'Maximum 200 characters allowed.',
                position: 'top',
                visibilityTime: 2000,
            });
            setRemark(text.substring(0, 200));
        } else {
            setRemark(text);
        }
    };

    return (
        <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Add Remark</Text>
            </View>
            <TextInput
                placeholder="Type here (max 200 characters allowed)"
                style={styles.textArea}
                multiline
                value={remark}
                onChangeText={handleTextChange}
                maxLength={200}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    sectionContainer: {
        backgroundColor: '#fff',
    },
    sectionHeader: {
        padding: 16,
        paddingBottom: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },
    textArea: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 12,
        marginHorizontal: 16,
        height: 80,
        backgroundColor: '#FAFAFA',
        textAlignVertical: 'top',
        color: '#111827',
        fontSize: 14,
        fontStyle: 'italic'
    },
});
