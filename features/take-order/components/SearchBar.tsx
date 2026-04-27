import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { TextInput, TouchableOpacity, View } from 'react-native';

type Props = {
    onFocus?: () => void;
    onChangeText?: (text: string) => void;
    autoFocus?: boolean;
    inputRef?: React.RefObject<TextInput | null>;
    value?: string;
};


export default function SearchBar({
    onFocus,
    onChangeText,
    autoFocus = false,
    value,
    inputRef,
}: Props) {
    return (
        <View
            style={{
                margin: 16,
                backgroundColor: '#FFF',
                borderRadius: 12,
                paddingHorizontal: 12,
                flexDirection: 'row',
                alignItems: 'center',
            }}
        >
            <TextInput
                ref={inputRef}
                placeholder="Enter product name or SKU"
                style={{ flex: 1, height: 44 }}
                onFocus={onFocus}
                onChangeText={onChangeText}
                autoFocus={autoFocus}
                value={value}
            />

            <View style={{ width: 1, height: 24, backgroundColor: '#ccc', marginHorizontal: 8 }} />

            <TouchableOpacity
                onPress={() => router.push('/pdse/(stack)/take-order/scan-product/scan-product-screen')}
            >
                <MaterialCommunityIcons name="barcode-scan" size={24} color="black" />
            </TouchableOpacity>
        </View>
    );
}
