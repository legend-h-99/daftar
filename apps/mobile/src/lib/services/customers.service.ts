import { apiClient } from '../api';
import { getAllPages } from './paged';

export interface Customer {
  id: string;
  name: string;
  phone?: string | null;
}

export interface CreateCustomerPayload {
  name: string;
  phone?: string;
}

export const customersService = {
  list: () => getAllPages<Customer>('/customers'),

  get: (id: string) =>
    apiClient.get<Customer>(`/customers/${id}`),

  create: (payload: CreateCustomerPayload) =>
    apiClient.post<Customer>('/customers', payload),
};
