import React, { useState } from 'react';
import { Switch, View, StyleSheet } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useAuthStore } from '../src/store/auth.store';
import { Button, ScreenContainer, Text, TextInput } from '../src/components/ui';
import { Colors, Spacing } from '../src/constants';

const VAT_NUMBER = /^3\d{13}3$/;

export default function OnboardingScreen() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const onboard = useAuthStore((s) => s.onboard);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [vatEnabled, setVatEnabled] = useState(false);
  const [vatNumber, setVatNumber] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  if (user?.businessId) return <Redirect href="/(tabs)/dashboard" />;

  const save = async () => {
    if (!name.trim()) return setError('أدخل اسم النشاط');
    const taxNumber = vatNumber.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/\s/g, '');
    if (vatEnabled && !VAT_NUMBER.test(taxNumber)) return setError('أدخل رقمًا ضريبيًا صحيحًا من 15 رقمًا');
    setError('');
    setSaving(true);
    try {
      await onboard({ name: name.trim(), city: city.trim() || undefined, vatEnabled, vatNumber: vatEnabled ? taxNumber : undefined });
      router.replace('/(tabs)/dashboard');
    } catch {
      setError('تعذر إعداد النشاط. تحقق من الاتصال وحاول ثانية.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.content}>
        <Text variant="title">جهّز دفتر نشاطك</Text>
        <Text variant="body" color="inkSecondary">أدخل بيانات نشاطك لتبدأ تسجيل المنتجات والمبيعات.</Text>
        <TextInput label="اسم النشاط" value={name} onChangeText={setName} maxLength={120} placeholder="مثال: حلويات أم نورة" />
        <TextInput label="المدينة (اختياري)" value={city} onChangeText={setCity} maxLength={120} placeholder="الرياض" />
        <View style={styles.vatRow}>
          <Switch value={vatEnabled} onValueChange={setVatEnabled} accessibilityLabel="المنشأة مسجلة في ضريبة القيمة المضافة" />
          <Text variant="body">منشأتي مسجلة في ضريبة القيمة المضافة</Text>
        </View>
        {vatEnabled && <TextInput label="الرقم الضريبي" value={vatNumber} onChangeText={setVatNumber} keyboardType="number-pad" maxLength={20} placeholder="3XXXXXXXXXXXXX3" />}
        {error ? <Text variant="label" color="danger">{error}</Text> : null}
        <Button title="حفظ النشاط" onPress={save} loading={saving} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.md, paddingTop: Spacing.xl },
  vatRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm, paddingVertical: Spacing.sm, borderTopWidth: 1, borderColor: Colors.borderMedium },
});
