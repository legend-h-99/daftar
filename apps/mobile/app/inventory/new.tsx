import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, ScreenContainer, Text, TextInput } from '../../src/components/ui';
import { inventoryService } from '../../src/lib/services/inventory.service';
import type { MaterialUnit } from '../../src/lib/services/products.service';
import { Colors, Radius, Spacing } from '../../src/constants';

const UNITS: Record<MaterialUnit, string> = { KG: 'كيلو', GRAM: 'جرام', LITER: 'لتر', ML: 'مل', PIECE: 'حبة' };

export default function NewMaterialScreen() {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [unit, setUnit] = useState<MaterialUnit>('PIECE');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [purchaseQty, setPurchaseQty] = useState('');
  const [initialQty, setInitialQty] = useState('0');
  const [reorderLevel, setReorderLevel] = useState('');
  const [error, setError] = useState('');

  const save = useMutation({
    mutationFn: () => inventoryService.create({
      name: name.trim(), unit, purchasePrice: Number(purchasePrice), purchaseQty: Number(purchaseQty),
      initialQty: Number(initialQty), reorderLevel: reorderLevel.trim() ? Number(reorderLevel) : undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory'] });
      router.back();
    },
    onError: () => setError('تعذر حفظ الخامة؛ تحقق من الأرقام وحاول ثانية.'),
  });

  const submit = () => {
    if (!name.trim()) return setError('أدخل اسم الخامة');
    if (!purchasePrice.trim() || !Number.isFinite(Number(purchasePrice)) || Number(purchasePrice) < 0) return setError('أدخل سعر الشراء');
    if (!purchaseQty.trim() || !Number.isFinite(Number(purchaseQty)) || Number(purchaseQty) <= 0) return setError('أدخل كمية الشراء');
    if (!Number.isFinite(Number(initialQty)) || Number(initialQty) < 0) return setError('أدخل رصيد افتتاح صحيحًا');
    if (reorderLevel.trim() && (!Number.isFinite(Number(reorderLevel)) || Number(reorderLevel) < 0)) return setError('أدخل حد طلب صحيحًا');
    setError('');
    save.mutate();
  };

  return (
    <ScreenContainer>
      <View style={styles.header}><Pressable onPress={() => router.back()} accessibilityRole="button"><Text color="brandDeep">رجوع</Text></Pressable><Text variant="title">خامة جديدة</Text></View>
      <View style={styles.form}>
        <TextInput label="اسم الخامة" value={name} onChangeText={setName} placeholder="مثال: دقيق" maxLength={200} />
        <Text variant="label" color="inkSecondary">الوحدة</Text>
        <View style={styles.units}>{(Object.keys(UNITS) as MaterialUnit[]).map((key) => <Pressable key={key} onPress={() => setUnit(key)} style={[styles.unit, unit === key && styles.selected]} accessibilityRole="radio" accessibilityState={{ selected: unit === key }}><Text variant="label" style={unit === key ? styles.selectedText : undefined}>{UNITS[key]}</Text></Pressable>)}</View>
        <TextInput label="سعر الشراء (ريال)" value={purchasePrice} onChangeText={setPurchasePrice} keyboardType="decimal-pad" placeholder="مثال: 20" />
        <TextInput label={`كمية الشراء (${UNITS[unit]})`} value={purchaseQty} onChangeText={setPurchaseQty} keyboardType="decimal-pad" placeholder="مثال: 5" />
        <TextInput label={`الرصيد الافتتاحي (${UNITS[unit]})`} value={initialQty} onChangeText={setInitialQty} keyboardType="decimal-pad" />
        <TextInput label="حد إعادة الطلب (اختياري)" value={reorderLevel} onChangeText={setReorderLevel} keyboardType="decimal-pad" />
        <Text variant="label" color="inkSecondary">تكلفة الوحدة = سعر الشراء ÷ كمية الشراء. يتحقق الخادم من الأرقام عند الحفظ.</Text>
        {error ? <Text color="danger">{error}</Text> : null}
        <Button title="حفظ الخامة" onPress={submit} loading={save.isPending} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.lg },
  form: { gap: Spacing.md },
  units: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: Spacing.xs },
  unit: { borderWidth: 1, borderColor: Colors.borderMedium, borderRadius: Radius.full, paddingHorizontal: 14, paddingVertical: 10 },
  selected: { backgroundColor: Colors.brandDeep, borderColor: Colors.brandDeep },
  selectedText: { color: Colors.surfaceCard },
});
