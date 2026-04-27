import { Text, View } from "react-native";

interface EditCustomerAttributesProps {
    id: string;
}
export default function EditCustomerAttributes({id}:EditCustomerAttributesProps) {
    return (
        <View>
            <Text>Edit Customer Attributes</Text>
        </View>
    )
}