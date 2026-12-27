import { apiClient } from '../api';
import { collectPages } from './paged-core';

/** Supabase returns arrays rather than a { data, total } envelope. */
export async function getAllPages<T>(path: string, params?: Record<string, string | number>): Promise<T[]> {
  return collectPages<T>(async (page, limit) => {
    const response = await apiClient.get<unknown>(path, { params: { ...params, page, limit } });
    return response.data;
  });
}
