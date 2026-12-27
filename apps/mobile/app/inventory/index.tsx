import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, ScreenContainer, Text, TextInput } from '../../src/components/ui';
import { inventoryService, Material } from '../../src/lib/services/inventory.service';
import { formatSAR } from '../../src/lib/format';
import { Colors, Spacing } from '../../src/constants';

const UNITS = { KG: 'كيلو', GRAM: 'جرام', LITER: 'لتر', ML: 'مل', PIECE: 'حبة' } as const;

export default function InventoryScreen() {
  const qc = useQueryClient();
  const { data, isLoading, isError, isRefetching, refetch } = useQuery({
    queryKey: ['inventory'], queryFn: () => inventoryService.list().then((r) => r.data),
  });
  const [selected, setSelected] = useState<Material | null>(null);
  const [newQty, setNewQty] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const adjust = useMutation({
    mutationFn: () => inventoryService.adjust(selected!.id, Number(newQty), note.trim()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory'] });
      setSelected(null);
      setNote('');
      setError('');
    },
    onError: () => setError('تعذر تعديل الرصيد؛ حدّث المخزون وحاول ثانية.'),
  });

  const submit = () => {
    if (!Number.isFinite(Number(newQty)) || newQty.trim() === '' || Number(newQty) < 0 || Number(newQty) > 100_000_000) return setError('أدخل رصيدًا صحيحًا');
    if (!note.trim()) return setError('اذكر سبب التسوية');
    setError('');
    adjust.mutate();
  };

  return (
    <ScreenContainer onRefresh={refetch} refreshing={isRefetching}>
      <View style={styles.header}><Pressable onPress={() => router.back()} accessibilityRole="button"><Text color="brandDeep">رجوع</Text></Pressable><Text variant="title">المخزون</Text></View>
      <Button title="إضافة خامة" onPress={() => router.push('/inventory/new')} />
      {isLoading && <Text color="inkSecondary">جاري تحميل المخزون…</Text>}
      {isError && <Text color="danger">تعذر تحميل المخزون؛ اسحب للتحديث.</Text>}
      {!isLoading && !isError && data?.length === 0 && <Card><Text color="inkSecondary">المخزون خالٍ. أضف أول خامة لتربطها بوصفات المنتجات.</Text></Card>}
      {data?.map((material) => (
        <Card key={material.id} style={styles.card}>
          <View style={styles.line}><Text variant="headline">{material.name}</Text><Text color={material.lowStock ? 'danger' : 'brandDeep'}>{material.stockQty} {UNITS[material.unit]}</Text></View>
          <Text color="inkSecondary">تكلفة الوحدة: {formatSAR(material.unitPrice, 2)}</Text>
          {material.lowStock && <Text variant="label" color="danger">بلغ حد إعادة الطلب</Text>}
          <Pressable onPress={() => { setSelected(material); setNewQty(String(material.stockQty)); }} accessibilityRole="button"><Text color="brandDeep">تسوية الرصيد</Text></Pressable>
        </Card>
      ))}
      <Modal visible={selected !== null} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={styles.overlay}>
          <Card style={styles.dialog}>
            <Text variant="title">تسوية {selected?.name}</Text>
            <Text color="inkSecondary">الرصيد الحالي: {selected?.stockQty} {selected ? UNITS[selected.unit] : ''}</Text>
            <TextInput label="الرصيد الصحيح" value={newQty} onChangeText={setNewQty} keyboardType="decimal-pad" />
            <TextInput label="سبب التسوية" value={note} onChangeText={setNote} placeholder="مثال: جرد المخزون" />
            {error ? <Text color="danger">{error}</Text> : null}
            <Button title="حفظ التسوية" onPress={submit} loading={adjust.isPending} />
            <Pressable onPress={() => { setSelected(null); setError(''); }} accessibilityRole="button"><Text color="inkSecondary">إلغاء</Text></Pressable>
          </Card>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.lg },
  card: { marginTop: Spacing.sm, gap: Spacing.xs },
  line: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: Spacing.lg },
  dialog: { gap: Spacing.md, backgroundColor: Colors.surfaceCard },
});
