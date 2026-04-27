import EditCustomerAttributes from '@/features/admin/customers/EditCustomerAttribute';
import { useLocalSearchParams } from 'expo-router';

export default function EditCustomerAttributesRoute() {
  const { id } = useLocalSearchParams();
  return <EditCustomerAttributes id={id as string} />;
}