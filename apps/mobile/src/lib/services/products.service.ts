import { apiClient } from '../api';
import { getAllPages } from './paged';

export type MaterialUnit = 'KG' | 'GRAM' | 'LITER' | 'ML' | 'PIECE';
export type RecipeItemType = 'RAW' | 'PACKAGING';

export interface RecipeItem {
  materialId?: string | null;
  name: string;
  unit: MaterialUnit;
  unitPrice: number;
  quantityUsed: number;
  type: RecipeItemType;
}

export interface Product {
  id: string;
  name: string;
  category?: string | null;
  sellingPrice: number;
  totalCost: number;
  profitMargin: number;
  overheadCost?: number | null;
  recipeItems: RecipeItem[];
}

export const productsService = {
  list: () => getAllPages<Product>('/products'),
  get: (id: string) => apiClient.get<Product>(`/products/${id}`),
  create: (payload: Omit<Product, 'id' | 'sellingPrice' | 'totalCost'>) =>
    apiClient.post<Product>('/products', payload),
  update: (id: string, payload: Partial<Omit<Product, 'id' | 'sellingPrice' | 'totalCost'>>) =>
    apiClient.patch<Product>(`/products/${id}`, payload),
};
