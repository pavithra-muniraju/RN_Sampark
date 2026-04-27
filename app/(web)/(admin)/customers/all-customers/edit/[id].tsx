import EditCustomer from '@/features/admin/customers/EditCustomer';
import { useLocalSearchParams } from 'expo-router';

export default function EditCustomerRoute() {
  const { id } = useLocalSearchParams();
  return <EditCustomer customerId={id as string} />;
}