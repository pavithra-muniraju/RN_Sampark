import React from 'react';
import UserProfileScreen from '@/features/admin/Teams/User/UserProfileScreen';
import { useLocalSearchParams } from 'expo-router';

export default function UserProfileRoute() {
  // Grab the dynamic ID from the URL (e.g., /Teams/User/profile/123 -> id is "123")
  const { id } = useLocalSearchParams();
  
  return <UserProfileScreen userId={id as string} />;
}