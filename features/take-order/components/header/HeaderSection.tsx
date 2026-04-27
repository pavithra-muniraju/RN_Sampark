import { selectCurrentRetailer } from '@/redux/slices/retailerSlice';
import { useRef } from 'react';
import { TextInput, View } from 'react-native';
import { useSelector } from 'react-redux';
import Header from '../Header';
import SearchBar from '../SearchBar';
import CustomerInfo from './CustomerInfo';

export default function HeaderSection({
    onFocus,
}: Readonly<{
    onFocus: () => void;
}>) {
    const inputRef = useRef<TextInput>(null);
    const retailer = useSelector(selectCurrentRetailer);
    const customerId = retailer?.customerId;

    const handleFocus = () => {
        // 👇 blur BEFORE navigation
        inputRef.current?.blur();
        onFocus();
    };

    if(!customerId) return null;


    return (
        <View
            style={{
                backgroundColor: '#E1EBF5',
                borderBottomEndRadius: 20,
                borderBottomStartRadius: 20,
                paddingBottom: 12,
                marginBottom: 12,
            }}
        >
            <Header />
            <CustomerInfo />

            <SearchBar
                onFocus={handleFocus}
                inputRef={inputRef} // 👈 pass ref down
            />
        </View>
    );
}
