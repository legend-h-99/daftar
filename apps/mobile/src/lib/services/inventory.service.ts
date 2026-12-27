import { apiClient } from '../api';
import type { MaterialUnit } from './products.service';

export interface Material {
  id: string;
  name: string;
  unit: MaterialUnit;
  purchasePrice: number;
  purchaseQty: number;
  unitPrice: number;
  stockQty: number;
  reorderLevel?: number | null;
  lowStock: boolean;
}

export interface CreateMaterialPayload {
  name: string;
  unit: MaterialUnit;
  purchasePrice: number;
  purchaseQty: number;
  initialQty: number;
  reorderLevel?: number;
}

export const inventoryService = {
  list: () => apiClient.get<Material[]>('/inventory'),
  create: (payload: CreateMaterialPayload) => apiClient.post<Material>('/materials', payload),
  adjust: (materialId: string, newQty: number, note: string) =>
    apiClient.post('/inventory/adjust', { materialId, newQty, note }),
};
