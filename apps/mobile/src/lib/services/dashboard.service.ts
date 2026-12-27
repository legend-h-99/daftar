import { apiClient } from '../api';
import { riyadhMonth } from '../format';

export interface DashboardSummary {
  totalSales: number;
  totalExpenses: number;
  netProfit: number;
  unpaidInvoicesCount: number;
  unpaidInvoicesTotal: number;
  month?: string;
}

export const dashboardService = {
  summary: async (month = riyadhMonth()) => {
    const response = await apiClient.get<DashboardSummary>('/dashboard/summary', {
      params: month ? { month } : undefined,
    });
    for (const key of ['totalSales', 'totalExpenses', 'netProfit', 'unpaidInvoicesCount', 'unpaidInvoicesTotal'] as const) {
      if (typeof response.data[key] !== 'number' || !Number.isFinite(response.data[key])) {
        throw new Error('تعذر قراءة التقرير؛ بيانات الخادم غير مكتملة');
      }
    }
    return response;
  },
};
