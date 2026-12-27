import { apiClient } from '../api';
import { getAllPages } from './paged';

export type ExpenseCategory = 'RENT' | 'SALARIES' | 'INGREDIENTS' | 'PACKAGING' | 'MARKETING' | 'DELIVERY' | 'UTILITIES' | 'OTHER';

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  RENT: 'إيجار', SALARIES: 'رواتب', INGREDIENTS: 'مواد خام', PACKAGING: 'تغليف',
  MARKETING: 'تسويق', DELIVERY: 'توصيل', UTILITIES: 'فواتير خدمات', OTHER: 'أخرى',
};

export interface Expense {
  id: string;
  amount: number;
  note?: string | null;
  category: ExpenseCategory;
  date: string;
}

export interface CreateExpensePayload {
  amount: number;
  note?: string;
  category: ExpenseCategory;
  date: string;
}

export const expensesService = {
  list: (params?: { month?: string }) =>
    getAllPages<Expense>('/expenses', params),

  create: (payload: CreateExpensePayload) =>
    apiClient.post<Expense>('/expenses', payload),
};
