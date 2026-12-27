/**
 * الزباين — Customers screen ("لي عند")
 *
 * The customer endpoint returns identity details. Receivables are shown on
 * the dashboard until the API can provide a complete per-customer balance.
 */
import React from 'react';
import { Feather } from '@expo/vector-icons';
import {
  View,
  FlatList,
  StyleSheet,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { customersService, Customer } from '../../src/lib/services/customers.service';
import { Colors, Spacing, Radius, FontFamily } from '../../src/constants';
import { Text, EmptyState } from '../../src/components/ui';

function CustomerRow({ customer }: { customer: Customer }) {
  return (
    <View style={styles.row}>
      {/* Avatar — far right in RTL */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {customer.name.charAt(0)}
        </Text>
      </View>

      {/* Info — center */}
      <View style={styles.info}>
        <Text variant="headline" style={styles.name}>{customer.name}</Text>
        {customer.phone ? (
          <Text variant="label" color="inkTertiary" style={styles.phone}>
            {customer.phone}
          </Text>
        ) : null}
      </View>

    </View>
  );
}

export default function CustomersScreen() {
  const insets = useSafeAreaInsets();

  const { data, isLoading, isError, isRefetching, refetch } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customersService.list(),
  });

  return (
    <View style={[styles.flex, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.titleBar}>
        <Text variant="title">الزباين</Text>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <CustomerRow customer={item} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={
          isLoading || isError ? (
            <Text variant="body" color="inkSecondary" style={styles.loading}>
              {isError ? 'تعذر تحميل الزباين؛ اسحب للتحديث' : 'جاري التحميل…'}
            </Text>
          ) : (
            <EmptyState
              icon={<Feather name="users" size={28} color={Colors.brandDeep} />}
              title="لا يوجد زباين بعد"
              subtitle="أضف أول زبون عند إنشاء الفاتورة"
            />
          )
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.surfaceApp },

  titleBar: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    alignItems: 'flex-end',
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSubtle,
    backgroundColor: Colors.surfaceApp,
  },

  totalBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.dangerWash,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  totalLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.danger,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  totalAmount: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: Colors.danger,
    textAlign: 'right',
    writingDirection: 'rtl',
  },

  listContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: 120,
  },

  /* Customer row */
  row: {
    backgroundColor: Colors.surfaceCard,
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
    minHeight: 68,
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: Radius.full,
    backgroundColor: Colors.brandWash,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.brandLight,
  },
  avatarText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
    color: Colors.brandDeep,
  },

  info: {
    flex: 1,
    alignItems: 'flex-end',
    gap: 2,
  },
  name: {
    textAlign: 'right',
    color: Colors.inkPrimary,
  },
  phone: {
    textAlign: 'right',
    fontFamily: FontFamily.regular,
  },

  /* Debt box */
  debtBox: {
    backgroundColor: Colors.dangerWash,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.danger,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 80,
  },
  debtLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: Colors.danger,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 2,
  },
  debtAmount: {
    fontFamily: FontFamily.extraBold,
    fontSize: 14,
    color: Colors.danger,
    textAlign: 'center',
    writingDirection: 'rtl',
  },

  /* Settled box */
  settledBox: {
    backgroundColor: Colors.successWash,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.success,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 68,
    gap: 2,
  },
  settledText: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.success,
    textAlign: 'center',
  },
  settledLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.success,
    textAlign: 'center',
    writingDirection: 'rtl',
  },

  separator: { height: Spacing.sm },
  loading: { textAlign: 'center', marginTop: Spacing.xl },
  emptyIcon: { fontSize: 24 },
});
