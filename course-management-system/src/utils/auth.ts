import type { UserRole } from '../types/auth';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

export const tokenUtils = {
  getToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken: (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
  },

  removeToken: (): void => {
    localStorage.removeItem(TOKEN_KEY);
  },

  isTokenValid: (token: string): boolean => {
    if (!token) return false;
    
    try {
      // Decode JWT token
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationTime = payload.exp * 1000;
      return Date.now() < expirationTime;
    } catch (error) {
      return false;
    }
  },
};

export const userUtils = {
  getUser: () => {
    const userStr = localStorage.getItem(USER_KEY);
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch (error) {
      return null;
    }
  },

  setUser: (user: any): void => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  removeUser: (): void => {
    localStorage.removeItem(USER_KEY);
  },

  hasRole: (userRole: UserRole | undefined, allowedRoles: UserRole[]): boolean => {
    if (!userRole) return false;
    return allowedRoles.includes(userRole);
  },

  hasPermission: (userPermissions: string[] | undefined, requiredPermissions: string[]): boolean => {
    if (!userPermissions || !requiredPermissions.length) return false;
    return requiredPermissions.every(permission => userPermissions.includes(permission));
  },
};

export const clearAuthData = (): void => {
  tokenUtils.removeToken();
  userUtils.removeUser();
};

export const isAuthenticated = (): boolean => {
  const token = tokenUtils.getToken();
  return token !== null && tokenUtils.isTokenValid(token);
};

export const checkRouteAccess = (
  userRole: UserRole | undefined,
  userPermissions: string[] | undefined,
  routeRoles?: UserRole[],
  routePermissions?: string[],
  requireAll: boolean = false
): boolean => {
  // If no restrictions, allow access
  if (!routeRoles?.length && !routePermissions?.length) {
    return true;
  }

  const hasRequiredRole = !routeRoles?.length || userUtils.hasRole(userRole, routeRoles);
  const hasRequiredPermission = !routePermissions?.length || userUtils.hasPermission(userPermissions, routePermissions);

  if (requireAll) {
    return hasRequiredRole && hasRequiredPermission;
  }

  return hasRequiredRole || hasRequiredPermission;
};