import axios from 'axios';
import { LoginCredentials, User } from '../types';

// Mock API URL - replace with actual API endpoint
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock users for demo - remove in production
const mockUsers: Record<string, { user: User; token: string }> = {
  professor_demo: {
    user: {
      id: '1',
      username: 'professor_demo',
      email: 'professor@hust.edu.cn',
      role: 'professor',
      name: '张教授',
      department: '机械科学与工程学院',
      permissions: ['course.create', 'course.edit', 'student.view', 'grade.edit'],
      createdAt: new Date('2024-01-01'),
      lastLogin: new Date(),
    },
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEiLCJyb2xlIjoicHJvZmVzc29yIiwiZXhwIjoxNzU0MzI0NDAwfQ.mock',
  },
  student_demo: {
    user: {
      id: '2',
      username: 'student_demo',
      email: 'student@hust.edu.cn',
      role: 'student',
      name: '李同学',
      department: '机械科学与工程学院',
      permissions: ['course.view', 'assignment.submit', 'grade.view'],
      createdAt: new Date('2024-09-01'),
      lastLogin: new Date(),
    },
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjIiLCJyb2xlIjoic3R1ZGVudCIsImV4cCI6MTc1NDMyNDQwMH0.mock',
  },
  secretary_demo: {
    user: {
      id: '3',
      username: 'secretary_demo',
      email: 'secretary@hust.edu.cn',
      role: 'secretary',
      name: '王秘书',
      department: '机械科学与工程学院',
      permissions: ['course.manage', 'data.export', 'user.manage', 'system.admin'],
      createdAt: new Date('2023-06-01'),
      lastLogin: new Date(),
    },
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjMiLCJyb2xlIjoic2VjcmV0YXJ5IiwiZXhwIjoxNzU0MzI0NDAwfQ.mock',
  },
  leader_demo: {
    user: {
      id: '4',
      username: 'leader_demo',
      email: 'leader@hust.edu.cn',
      role: 'leader',
      name: '刘院长',
      department: '机械科学与工程学院',
      permissions: ['all'],
      createdAt: new Date('2020-01-01'),
      lastLogin: new Date(),
    },
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQiLCJyb2xlIjoibGVhZGVyIiwiZXhwIjoxNzU0MzI0NDAwfQ.mock',
  },
};

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const authService = {
  login: async (credentials: LoginCredentials): Promise<{ user: User; token: string }> => {
    // Mock login - replace with actual API call
    const mockUser = mockUsers[credentials.username];
    
    if (mockUser && credentials.password === 'demo123') {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      return mockUser;
    }
    
    throw new Error('用户名或密码错误');
    
    // Actual API call would be:
    // const response = await apiClient.post('/auth/login', credentials);
    // return response.data;
  },

  logout: async (): Promise<void> => {
    // Mock logout - replace with actual API call if needed
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Actual API call would be:
    // await apiClient.post('/auth/logout');
  },

  refreshToken: async (): Promise<{ token: string }> => {
    // Mock refresh - replace with actual API call
    const response = await apiClient.post('/auth/refresh');
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    // Mock get current user - replace with actual API call
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  updatePassword: async (oldPassword: string, newPassword: string): Promise<void> => {
    await apiClient.post('/auth/password', { oldPassword, newPassword });
  },
};

export default authService;