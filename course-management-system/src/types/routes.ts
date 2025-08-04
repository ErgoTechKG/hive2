import { ReactNode } from 'react';
import type { UserRole } from './auth';

export interface RouteConfig {
  path: string;
  element?: ReactNode;
  children?: RouteConfig[];
  index?: boolean;
  loader?: () => Promise<any>;
  errorElement?: ReactNode;
  handle?: RouteHandle;
}

export interface RouteHandle {
  crumb?: (data?: any) => string;
  title?: string;
  roles?: UserRole[];
  permissions?: string[];
  requireAuth?: boolean;
}

export interface BreadcrumbItem {
  path: string;
  title: string;
  clickable?: boolean;
}

export interface NavigationItem {
  key: string;
  label: string;
  icon?: ReactNode;
  path?: string;
  children?: NavigationItem[];
  roles?: UserRole[];
  permissions?: string[];
  badge?: number | string;
  disabled?: boolean;
}

export interface PageMeta {
  title: string;
  description?: string;
  keywords?: string[];
  requireAuth?: boolean;
  roles?: UserRole[];
  permissions?: string[];
}