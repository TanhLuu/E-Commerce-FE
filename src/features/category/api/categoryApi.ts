import axiosAuth from '../../../shared/api/axiosAuth';
import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../../category/types/category';

export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const res = await axiosAuth.get('/categories');
    return res.data;
  },
  getActive: async (): Promise<Category[]> => {
    const res = await axiosAuth.get('/categories/active');
    return res.data;
  },
  create: async (data: CreateCategoryRequest): Promise<void> => {
    await axiosAuth.post('/categories', data);
  },
  update: async (id: string, data: UpdateCategoryRequest): Promise<void> => {
    await axiosAuth.put(`/categories/update/${id}`, data);
  },
  delete: async (id: string): Promise<void> => {
    await axiosAuth.delete(`/categories/${id}`);
  },
  toggleActive: async (id: string, isActive: boolean): Promise<void> => {
    await axiosAuth.patch(`/categories/${id}/active?isActive=${isActive}`);
  },
};
