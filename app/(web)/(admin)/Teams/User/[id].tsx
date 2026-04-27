import React from 'react';
import UserProfileScreen from '@/features/admin/Teams/User/UserProfileScreen';
import { useLocalSearchParams } from 'expo-router';

export default function UserProfileRoute() {
  const { id } = useLocalSearchParams();
  return <UserProfileScreen userId={id as string} />;
}