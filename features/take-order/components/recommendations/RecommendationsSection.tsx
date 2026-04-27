import { View } from 'react-native';
import ProposedOrderCard from '../ProposedOrderCard';
import RepeatOrders from '../RepeatOrders';

export default function RecommendationsSection() {
    return (
        <View style={{ paddingBottom: 12 }}>
            <ProposedOrderCard />
            <RepeatOrders />
        </View>
    );
}
