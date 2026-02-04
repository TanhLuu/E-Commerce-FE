import axiosAuth from '../../../shared/api/axiosAuth';
import axiosClient from '../../../shared/api/axiosClient';
import type { User, CreateUserRequest, UpdateProfileRequest, MyProfile } from '../types/user';

export const userApi = {
  // Get my profile
  getMyProfile: async (): Promise<MyProfile> => {
    const res = await axiosAuth.get('/users/me');
    return res.data;
  },

  // Public - Register new customer
  register: async (data: CreateUserRequest): Promise<void> => {
    await axiosClient.post('/users/register', data);
  },

  // Admin - Get all users (Admin sees all, Staff sees only customers)
  getAllUsers: async (): Promise<User[]> => {
    const res = await axiosAuth.get('/users');
    return res.data;
  },

  // Admin - Create staff account
  createStaff: async (data: CreateUserRequest): Promise<void> => {
    await axiosAuth.post('/users/create-staff', data);
  },

  // User - Update own profile
  updateProfile: async (data: UpdateProfileRequest): Promise<void> => {
    await axiosAuth.put('/users/profile', data);
  },

  // Admin - Toggle user active status
  toggleActive: async (userId: string, isActive: boolean): Promise<void> => {
    await axiosAuth.patch(`/users/${userId}/active?isActive=${isActive}`);
  },
};
