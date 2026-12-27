import { apiClient } from '../api';
import { getAllPages } from './paged';

export type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID';

export interface InvoiceItem {
  id: string;
  productId?: string | null;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  number: string | number;
  customerId?: string | null;
  customer?: { name: string; phone?: string | null } | null;
  status: InvoiceStatus;
  total: number;
  paidAmount?: number | null;
  items: InvoiceItem[];
  notes?: string | null;
  createdAt?: string;
  dueDate?: string | null;
}

export interface CreateInvoicePayload {
  customerId?: string;
  items: {
    productId?: string;
    name: string;
    quantity: number;
    unitPrice: number;
  }[];
  notes?: string;
  dueDate?: string;
}

export const invoicesService = {
  list: () => getAllPages<Invoice>('/invoices'),

  get: (id: string) =>
    apiClient.get<Invoice>(`/invoices/${id}`),

  create: (payload: CreateInvoicePayload, idempotencyKey: string) =>
    apiClient.post<Invoice>('/invoices', payload, { headers: { 'Idempotency-Key': idempotencyKey } }),

  setPayment: (id: string, status: InvoiceStatus, paidAmount: number, expectedPaidAmount: number) =>
    apiClient.patch<Invoice>(`/invoices/${id}`, { status, paidAmount, expectedPaidAmount }),
};
