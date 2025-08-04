import { describe, it, expect, beforeEach, vi } from 'vitest';
import authService from '../../services/authService';
import { LoginCredentials } from '../../types';

// Mock axios
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
      post: vi.fn(),
      get: vi.fn(),
    })),
  },
}));

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Clear localStorage
    localStorage.clear();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const credentials: LoginCredentials = {
        username: 'professor_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user.username).toBe('professor_demo');
      expect(result.user.role).toBe('professor');
      expect(result.user.name).toBe('张教授');
    });

    it('should login successfully for student', async () => {
      const credentials: LoginCredentials = {
        username: 'student_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result.user.role).toBe('student');
      expect(result.user.name).toBe('李同学');
    });

    it('should login successfully for secretary', async () => {
      const credentials: LoginCredentials = {
        username: 'secretary_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result.user.role).toBe('secretary');
      expect(result.user.name).toBe('王秘书');
    });

    it('should login successfully for leader', async () => {
      const credentials: LoginCredentials = {
        username: 'leader_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result.user.role).toBe('leader');
      expect(result.user.name).toBe('刘院长');
    });

    it('should reject login with invalid username', async () => {
      const credentials: LoginCredentials = {
        username: 'invalid_user',
        password: 'demo123',
      };

      await expect(authService.login(credentials)).rejects.toThrow('用户名或密码错误');
    });

    it('should reject login with invalid password', async () => {
      const credentials: LoginCredentials = {
        username: 'professor_demo',
        password: 'wrong_password',
      };

      await expect(authService.login(credentials)).rejects.toThrow('用户名或密码错误');
    });

    it('should simulate API delay', async () => {
      const credentials: LoginCredentials = {
        username: 'professor_demo',
        password: 'demo123',
      };

      const startTime = Date.now();
      await authService.login(credentials);
      const endTime = Date.now();

      // Should take at least 1000ms due to simulated delay
      expect(endTime - startTime).toBeGreaterThanOrEqual(1000);
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      const startTime = Date.now();
      await authService.logout();
      const endTime = Date.now();

      // Should simulate API delay
      expect(endTime - startTime).toBeGreaterThanOrEqual(500);
    });
  });

  describe('user permissions', () => {
    it('should assign correct permissions to professor', async () => {
      const credentials: LoginCredentials = {
        username: 'professor_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result.user.permissions).toEqual(['course.create', 'course.edit', 'student.view', 'grade.edit']);
    });

    it('should assign correct permissions to student', async () => {
      const credentials: LoginCredentials = {
        username: 'student_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result.user.permissions).toEqual(['course.view', 'assignment.submit', 'grade.view']);
    });

    it('should assign correct permissions to secretary', async () => {
      const credentials: LoginCredentials = {
        username: 'secretary_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result.user.permissions).toEqual(['course.manage', 'data.export', 'user.manage', 'system.admin']);
    });

    it('should assign all permissions to leader', async () => {
      const credentials: LoginCredentials = {
        username: 'leader_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result.user.permissions).toEqual(['all']);
    });
  });

  describe('user data validation', () => {
    it('should return valid user structure', async () => {
      const credentials: LoginCredentials = {
        username: 'professor_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result.user).toMatchObject({
        id: expect.any(String),
        username: expect.any(String),
        email: expect.any(String),
        role: expect.any(String),
        name: expect.any(String),
        department: expect.any(String),
        permissions: expect.any(Array),
        createdAt: expect.any(Date),
        lastLogin: expect.any(Date),
      });
    });

    it('should return valid token', async () => {
      const credentials: LoginCredentials = {
        username: 'professor_demo',
        password: 'demo123',
      };

      const result = await authService.login(credentials);

      expect(result.token).toEqual(expect.any(String));
      expect(result.token).toContain('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
    });
  });
});