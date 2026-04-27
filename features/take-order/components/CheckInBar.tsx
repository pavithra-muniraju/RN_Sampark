import { Feather } from '@expo/vector-icons';
import { Switch, Text, View } from 'react-native';

export default function CheckInBar() {
    return (
        <View
            style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: 12,
                backgroundColor: '#E7F6EC',
            }}
        >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="clock" size={16} color="#16A34A" />
                <Text style={{ marginLeft: 8 }}>
                    Checked in: 03:44pm, 00:23:45
                </Text>
            </View>

            <Switch value />
        </View>
    );
}
