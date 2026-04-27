import CustomerProfile from '@/features/admin/customers/CustomerProfile';
import { useLocalSearchParams } from 'expo-router';

export default function UserProfileRoute() {
  const { id } = useLocalSearchParams();
  
  return <CustomerProfile customerId={id as string} />;
}