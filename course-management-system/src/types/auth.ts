// User roles in the system
export type UserRole = 'professor' | 'student' | 'secretary' | 'leader';

// User interface
export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  name: string;
  department?: string;
  avatar?: string;
  permissions?: string[];
  createdAt: Date;
  lastLogin?: Date;
}

// Login credentials interface
export interface LoginCredentials {
  username: string;
  password: string;
  rememberMe?: boolean;
}

// Auth state interface
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// Auth context type interface
export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

// Permission interface
export interface Permission {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: string;
}

// Route permission interface
export interface RoutePermission {
  roles?: UserRole[];
  permissions?: string[];
  requireAll?: boolean;
}