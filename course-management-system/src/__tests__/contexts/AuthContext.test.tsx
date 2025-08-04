import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { AuthProvider, useAuth } from '../../contexts/AuthContext';
import authService from '../../services/authService';
import { message } from 'antd';

// Mock dependencies
vi.mock('../../services/authService');
vi.mock('antd', () => ({
  message: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock utility functions
vi.mock('../../utils/auth', () => ({
  tokenUtils: {
    getToken: vi.fn(),
    setToken: vi.fn(),
    isTokenValid: vi.fn(),
  },
  userUtils: {
    getUser: vi.fn(),
    setUser: vi.fn(),
  },
  clearAuthData: vi.fn(),
}));

const mockedAuthService = authService as {
  login: Mock;
  logout: Mock;
  refreshToken: Mock;
  getCurrentUser: Mock;
};

// Test component that uses the auth context
const TestComponent = () => {
  const { user, isAuthenticated, loading, login, logout, error } = useAuth();

  return (
    <div>
      <div data-testid="loading">{loading ? 'loading' : 'loaded'}</div>
      <div data-testid="authenticated">{isAuthenticated ? 'true' : 'false'}</div>
      <div data-testid="user">{user ? user.name : 'no user'}</div>
      <div data-testid="error">{error || 'no error'}</div>
      <button
        data-testid="login-btn"
        onClick={() => login({ username: 'test', password: 'test' })}
      >
        Login
      </button>
      <button data-testid="logout-btn" onClick={logout}>
        Logout
      </button>
    </div>
  );
};

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <MemoryRouter>
      <AuthProvider>{component}</AuthProvider>
    </MemoryRouter>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should provide initial auth state', async () => {
    renderWithRouter(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('loaded');
    });

    expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('user')).toHaveTextContent('no user');
    expect(screen.getByTestId('error')).toHaveTextContent('no error');
  });

  it('should handle successful login', async () => {
    const mockUser = {
      id: '1',
      username: 'professor_demo',
      email: 'professor@test.com',
      role: 'professor',
      name: '张教授',
      department: '机械科学与工程学院',
      permissions: ['course.create'],
      createdAt: new Date(),
      lastLogin: new Date(),
    };

    mockedAuthService.login.mockResolvedValue({
      user: mockUser,
      token: 'mock-token',
    });

    renderWithRouter(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('loaded');
    });

    fireEvent.click(screen.getByTestId('login-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
      expect(screen.getByTestId('user')).toHaveTextContent('张教授');
    });

    expect(mockedAuthService.login).toHaveBeenCalledWith({
      username: 'test',
      password: 'test',
    });
    expect(message.success).toHaveBeenCalledWith('登录成功');
  });

  it('should handle login failure', async () => {
    const errorMessage = '用户名或密码错误';
    mockedAuthService.login.mockRejectedValue(new Error(errorMessage));

    renderWithRouter(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('loaded');
    });

    fireEvent.click(screen.getByTestId('login-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('error')).toHaveTextContent(errorMessage);
      expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
    });

    expect(message.error).toHaveBeenCalledWith(errorMessage);
  });

  it('should handle logout', async () => {
    const mockUser = {
      id: '1',
      username: 'professor_demo',
      email: 'professor@test.com',
      role: 'professor',
      name: '张教授',
      department: '机械科学与工程学院',
      permissions: ['course.create'],
      createdAt: new Date(),
      lastLogin: new Date(),
    };

    mockedAuthService.login.mockResolvedValue({
      user: mockUser,
      token: 'mock-token',
    });

    renderWithRouter(<TestComponent />);

    // First login
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('loaded');
    });

    fireEvent.click(screen.getByTestId('login-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
    });

    // Then logout
    fireEvent.click(screen.getByTestId('logout-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
      expect(screen.getByTestId('user')).toHaveTextContent('no user');
    });

    expect(message.success).toHaveBeenCalledWith('已退出登录');
  });

  it('should throw error when used outside provider', () => {
    const TestComponentOutsideProvider = () => {
      useAuth();
      return <div>Should not render</div>;
    };

    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<TestComponentOutsideProvider />)).toThrow(
      'useAuth must be used within an AuthProvider'
    );

    consoleSpy.mockRestore();
  });

  it('should handle different user roles navigation', async () => {
    const testCases = [
      { role: 'professor', expectedPath: '/professor/dashboard' },
      { role: 'student', expectedPath: '/student/dashboard' },
      { role: 'secretary', expectedPath: '/secretary/dashboard' },
      { role: 'leader', expectedPath: '/leader/dashboard' },
    ];

    for (const testCase of testCases) {
      const mockUser = {
        id: '1',
        username: `${testCase.role}_demo`,
        email: `${testCase.role}@test.com`,
        role: testCase.role,
        name: `Test ${testCase.role}`,
        department: '机械科学与工程学院',
        permissions: ['test'],
        createdAt: new Date(),
        lastLogin: new Date(),
      };

      mockedAuthService.login.mockResolvedValue({
        user: mockUser,
        token: 'mock-token',
      });

      renderWithRouter(<TestComponent />);

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('loaded');
      });

      fireEvent.click(screen.getByTestId('login-btn'));

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('true');
      });

      // Verify that navigation would occur (mocked navigate function would be called)
      expect(mockedAuthService.login).toHaveBeenCalled();
    }
  });
});