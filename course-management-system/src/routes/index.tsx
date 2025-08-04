import { createBrowserRouter, RouteObject, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Spin } from 'antd';

// App Router wrapper
import { AppRouter } from './AppRouter';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';

// Auth Pages
import Login from '../pages/auth/Login';

// Role-specific route imports
import professorRoutes from './professor';
import studentRoutes from './student';
import secretaryRoutes from './secretary';
import leaderRoutes from './leader';
import sharedRoutes from './shared';

// Error Pages
import NotFound from '../pages/errors/NotFound';
import Unauthorized from '../pages/errors/Unauthorized';

// Loading component
const PageLoader = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '100vh' 
  }}>
    <Spin size="large" tip="加载中..." />
  </div>
);

// Lazy load dashboard
const Dashboard = lazy(() => import('../pages/Dashboard'));

// Public routes that don't require authentication
const publicRoutes: RouteObject[] = [
  {
    element: <AuthLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/login" replace />,
      },
      {
        path: 'login',
        element: <Login />,
      },
    ],
  },
];

// Protected routes that require authentication
const protectedRoutes: RouteObject[] = [
  {
    element: <MainLayout />,
    children: [
      {
        path: 'dashboard',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Dashboard />
          </Suspense>
        ),
      },
      ...professorRoutes,
      ...studentRoutes,
      ...secretaryRoutes,
      ...leaderRoutes,
      ...sharedRoutes,
    ],
  },
];

// Error routes
const errorRoutes: RouteObject[] = [
  {
    path: '/unauthorized',
    element: <Unauthorized />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
];

// Create and export the router with AppRouter wrapper
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppRouter />,
    children: [
      ...publicRoutes,
      ...protectedRoutes,
      ...errorRoutes,
    ],
  },
]);

// Export route paths for easy reference
export const ROUTE_PATHS = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  
  // Professor routes
  PROFESSOR_DASHBOARD: '/professor/dashboard',
  PROFESSOR_COURSES: '/professor/courses',
  PROFESSOR_LAB_ROTATION: '/professor/courses/lab-rotation',
  PROFESSOR_COMPREHENSIVE_EVAL: '/professor/courses/comprehensive-eval',
  
  // Student routes
  STUDENT_DASHBOARD: '/student/dashboard',
  STUDENT_COURSES: '/student/courses',
  STUDENT_LAB_ROTATION: '/student/courses/lab-rotation',
  STUDENT_COMPREHENSIVE_EVAL: '/student/courses/comprehensive-eval',
  
  // Secretary routes
  SECRETARY_DASHBOARD: '/secretary/dashboard',
  SECRETARY_COURSE_MANAGEMENT: '/secretary/course-management',
  SECRETARY_DATA_MANAGEMENT: '/secretary/data-management',
  
  // Leader routes
  LEADER_DASHBOARD: '/leader/dashboard',
  LEADER_CURRICULUM_DESIGN: '/leader/curriculum-design',
  LEADER_DATA_OVERVIEW: '/leader/data-overview',
  
  // Shared routes
  NOTIFICATIONS: '/shared/notifications',
  CALENDAR: '/shared/calendar',
  DOCUMENTS: '/shared/documents',
  HELP: '/shared/help',
  PROFILE: '/profile',
};