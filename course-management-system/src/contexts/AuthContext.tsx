import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { AuthContextType, LoginCredentials, User, AuthState } from '../types';
import { tokenUtils, userUtils, clearAuthData } from '../utils/auth';
import authService from '../services/authService';

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  error: null,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>(initialState);
  const navigate = useNavigate();

  // Check authentication status on mount
  const checkAuth = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true }));
    
    try {
      const token = tokenUtils.getToken();
      const user = userUtils.getUser();

      if (token && tokenUtils.isTokenValid(token) && user) {
        setState({
          user,
          token,
          isAuthenticated: true,
          loading: false,
          error: null,
        });
      } else {
        clearAuthData();
        setState({
          ...initialState,
          loading: false,
        });
      }
    } catch (error) {
      clearAuthData();
      setState({
        ...initialState,
        loading: false,
        error: '认证检查失败',
      });
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (credentials: LoginCredentials) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await authService.login(credentials);
      const { user, token } = response;

      tokenUtils.setToken(token);
      userUtils.setUser(user);

      setState({
        user,
        token,
        isAuthenticated: true,
        loading: false,
        error: null,
      });

      message.success('登录成功');
      
      // Navigate based on user role
      switch (user.role) {
        case 'professor':
          navigate('/professor/dashboard');
          break;
        case 'student':
          navigate('/student/dashboard');
          break;
        case 'secretary':
          navigate('/secretary/dashboard');
          break;
        case 'leader':
          navigate('/leader/dashboard');
          break;
        default:
          navigate('/dashboard');
      }
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message || '登录失败',
      }));
      message.error(error.message || '登录失败');
    }
  };

  const logout = () => {
    clearAuthData();
    setState(initialState);
    message.success('已退出登录');
    navigate('/login');
  };

  const clearError = () => {
    setState(prev => ({ ...prev, error: null }));
  };

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    checkAuth,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};