import React from 'react';
import EditUserScreen from '@/features/admin/Teams/User/EditUserScreen';
import { useLocalSearchParams } from 'expo-router';

export default function EditUserRoute() {
  const { id } = useLocalSearchParams();
  return <EditUserScreen userId={id as string} />;
}