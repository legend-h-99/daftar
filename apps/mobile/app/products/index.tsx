import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, ScreenContainer, Text } from '../../src/components/ui';
import { productsService } from '../../src/lib/services/products.service';
import { formatSAR } from '../../src/lib/format';
import { Colors, Spacing } from '../../src/constants';

export default function ProductsScreen() {
  const { data, isLoading, isError, isRefetching, refetch } = useQuery({
    queryKey: ['products'], queryFn: productsService.list,
  });

  return (
    <ScreenContainer onRefresh={refetch} refreshing={isRefetching}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button"><Text color="brandDeep">رجوع</Text></Pressable>
        <Text variant="title">المنتجات والوصفات</Text>
      </View>
      <Button title="إضافة منتج" onPress={() => router.push('/products/new')} />
      {isLoading && <Text color="inkSecondary">جاري تحميل المنتجات…</Text>}
      {isError && <Text color="danger">تعذر تحميل المنتجات؛ اسحب للتحديث.</Text>}
      {!isLoading && !isError && data?.length === 0 && <Card><Text color="inkSecondary">لم تضف منتجات بعد. ابدأ بإنشاء وصفة لمنتجك.</Text></Card>}
      {data?.map((product) => (
        <Card key={product.id} style={styles.card}>
          <Text variant="headline">{product.name}</Text>
          {product.category ? <Text color="inkSecondary">{product.category}</Text> : null}
          <View style={styles.figures}>
            <Text>سعر البيع المقترح: {formatSAR(product.sellingPrice, 2)}</Text>
            <Text color="inkSecondary">التكلفة: {formatSAR(product.totalCost, 2)}</Text>
          </View>
          <Text variant="label" color="inkSecondary">{product.recipeItems?.length ?? 0} مكونات في الوصفة</Text>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  card: { marginTop: Spacing.sm, gap: Spacing.xs },
  figures: { flexDirection: 'row-reverse', justifyContent: 'space-between', flexWrap: 'wrap', gap: Spacing.xs, borderTopWidth: 1, borderColor: Colors.borderSubtle, paddingTop: Spacing.xs },
});
