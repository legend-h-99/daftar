import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '../../src/store/auth.store';
export default function InventoryLayout() {
  const user = useAuthStore((s) => s.user);
  if (!user?.businessId) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
