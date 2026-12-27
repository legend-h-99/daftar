import React, { useEffect, useRef, useState } from 'react';
import { Redirect, router } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { useAuthStore, BIOMETRIC_KEY } from '../src/store/auth.store';
import { getToken, clearToken } from '../src/lib/api';
import { Button, Text } from '../src/components/ui';
import { Colors, Spacing } from '../src/constants';

export default function Index() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const sessionError = useAuthStore((s) => s.sessionError);
  const loadMe = useAuthStore((s) => s.loadMe);
  const biometricAttempted = useRef(false);
  const [biometricPending, setBiometricPending] = useState(false);

  useEffect(() => {
    if (isLoading || sessionError || biometricAttempted.current) return;

    async function tryBiometric() {
      biometricAttempted.current = true;

      const token = await getToken();
      if (!token) return;

      const enrolled = await SecureStore.getItemAsync(BIOMETRIC_KEY);
      if (enrolled !== 'true') return;

      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) return;

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) return;

      let attempts = 0;
      while (attempts < 3) {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'الدخول إلى دفتر',
          cancelLabel: 'إلغاء',
          fallbackLabel: '',
          disableDeviceFallback: true,
        });

        if (result.success) {
          // Validate token is still accepted by the server before navigating
          try {
            await useAuthStore.getState().loadMe();
            const state = useAuthStore.getState();
            if (state.isAuthenticated) router.replace(state.user?.businessId ? '/(tabs)/dashboard' : '/onboarding');
          } catch {
            // Token expired or revoked — clear and go to login
            await clearToken();
            await SecureStore.deleteItemAsync(BIOMETRIC_KEY);
            router.replace('/(auth)/login');
          }
          return;
        }

        if (result.error === 'user_cancel' || result.error === 'system_cancel') {
          router.replace('/(auth)/login');
          return;
        }

        attempts++;
      }

      // 3 failures — fall back silently
      router.replace('/(auth)/login');
    }

    if (!isAuthenticated) {
      setBiometricPending(true);
      (async () => {
        await tryBiometric();
        setBiometricPending(false);
      })();
    }
  }, [isLoading, isAuthenticated, sessionError]);

  if (isLoading || biometricPending) return null;

  if (sessionError) return (
    <View style={styles.retry}>
      <Text variant="title">تعذر الاتصال بدفتر</Text>
      <Text variant="body" color="inkSecondary">حسابك محفوظ على الجهاز. تحقق من اتصالك ثم حاول ثانية.</Text>
      <Button title="إعادة المحاولة" onPress={() => { void loadMe(); }} />
    </View>
  );

  return isAuthenticated
    ? <Redirect href={user?.businessId ? '/(tabs)/dashboard' : '/onboarding'} />
    : <Redirect href="/(auth)/login" />;
}

const styles = StyleSheet.create({
  retry: { flex: 1, backgroundColor: Colors.surfaceApp, justifyContent: 'center', padding: Spacing.lg, gap: Spacing.md },
});
