import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, ScreenContainer, Text, TextInput } from '../../src/components/ui';
import { inventoryService } from '../../src/lib/services/inventory.service';
import { productsService, RecipeItem } from '../../src/lib/services/products.service';
import { formatSAR } from '../../src/lib/format';
import { Colors, Spacing } from '../../src/constants';

export default function NewProductScreen() {
  const qc = useQueryClient();
  const { data: materials = [], isError: materialsError } = useQuery({ queryKey: ['inventory'], queryFn: () => inventoryService.list().then((r) => r.data) });
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [overhead, setOverhead] = useState('0');
  const [margin, setMargin] = useState('30');
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const recipeItems: RecipeItem[] = materials.flatMap((material) => {
    const quantityUsed = Number(quantities[material.id]);
    return Number.isFinite(quantityUsed) && quantityUsed > 0 ? [{
      materialId: material.id, name: material.name, unit: material.unit,
      unitPrice: material.unitPrice, quantityUsed, type: 'RAW' as const,
    }] : [];
  });
  const extra = overhead.trim() ? Number(overhead) : NaN;
  const profitMargin = Number(margin);
  const cost = recipeItems.reduce((sum, item) => sum + item.unitPrice * item.quantityUsed, extra);
  const suggested = profitMargin >= 0 && profitMargin <= 95 ? cost / (1 - profitMargin / 100) : 0;

  const save = useMutation({
    mutationFn: () => productsService.create({ name: name.trim(), category: category.trim() || null, overheadCost: extra, profitMargin, recipeItems }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      router.back();
    },
    onError: () => setError('تعذر حفظ المنتج؛ تحقق من المقادير وحاول ثانية.'),
  });

  const submit = () => {
    if (!name.trim()) return setError('أدخل اسم المنتج');
    if (!Number.isFinite(extra) || extra < 0 || extra > 100_000_000) return setError('أدخل تكلفة إضافية صحيحة');
    if (!Number.isFinite(profitMargin) || profitMargin < 0 || profitMargin > 95) return setError('أدخل هامش ربح بين 0 و95');
    if (Object.values(quantities).some((value) => value.trim() && (!Number.isFinite(Number(value)) || Number(value) < 0))) return setError('أدخل مقادير صحيحة');
    if (recipeItems.length === 0 && extra === 0) return setError('أدخل مكونًا أو تكلفة إنتاج للمنتج');
    if (materialsError) return setError('تعذر تحميل الخامات؛ حاول ثانية');
    setError('');
    save.mutate();
  };

  return (
    <ScreenContainer>
      <View style={styles.header}><Pressable onPress={() => router.back()} accessibilityRole="button"><Text color="brandDeep">رجوع</Text></Pressable><Text variant="title">منتج جديد</Text></View>
      <View style={styles.form}>
        <TextInput label="اسم المنتج" value={name} onChangeText={setName} placeholder="مثال: علبة معمول" maxLength={200} />
        <TextInput label="الفئة (اختياري)" value={category} onChangeText={setCategory} placeholder="حلويات" maxLength={200} />
        <TextInput label="تكلفة إضافية للقطعة (ريال)" value={overhead} onChangeText={setOverhead} keyboardType="decimal-pad" />
        <TextInput label="هامش الربح %" value={margin} onChangeText={setMargin} keyboardType="decimal-pad" />
        <Text variant="headline">مكونات القطعة الواحدة</Text>
        {materialsError && <Text color="danger">تعذر تحميل الخامات. ارجع وحاول ثانية.</Text>}
        {materials.length === 0 && !materialsError && <Card><Text color="inkSecondary">لا خامات مسجلة. يمكنك إضافة تكلفة الإنتاج هنا، أو تسجيل خاماتك في المخزون أولًا.</Text></Card>}
        {materials.map((material) => (
          <View key={material.id} style={styles.material}>
            <View style={styles.materialInfo}><Text variant="body">{material.name}</Text><Text variant="label" color="inkSecondary">{formatSAR(material.unitPrice, 2)} / {material.unit}</Text></View>
            <TextInput label="المقدار" value={quantities[material.id] ?? ''} onChangeText={(value) => setQuantities((old) => ({ ...old, [material.id]: value }))} keyboardType="decimal-pad" style={styles.qty} accessibilityLabel={`مقدار ${material.name}`} />
          </View>
        ))}
        <Card style={styles.summary}>
          <Text>تكلفة تقديرية: {formatSAR(cost, 2)}</Text>
          <Text variant="headline">سعر بيع مقترح: {formatSAR(suggested, 2)}</Text>
          <Text variant="label" color="inkSecondary">يعيد الخادم الحساب عند الحفظ. لا تشمل التكلفة مصاريف لم تسجلها.</Text>
        </Card>
        {error ? <Text color="danger">{error}</Text> : null}
        <Button title="حفظ المنتج" onPress={submit} loading={save.isPending} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  form: { gap: Spacing.md },
  material: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md, borderBottomWidth: 1, borderColor: Colors.borderMedium, paddingBottom: Spacing.sm },
  materialInfo: { flex: 1, alignItems: 'flex-end' },
  qty: { width: 110 },
  summary: { gap: Spacing.xs },
});
