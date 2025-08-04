import { RouteObject } from 'react-router-dom';
import { lazy } from 'react';
import ProtectedRoute from '../components/common/ProtectedRoute';

const SecretaryDashboard = lazy(() => import('../pages/secretary/Dashboard'));
const CourseManagement = lazy(() => import('../pages/secretary/CourseManagement'));
const DataManagement = lazy(() => import('../pages/secretary/DataManagement'));
const Monitoring = lazy(() => import('../pages/secretary/Monitoring'));
const Activities = lazy(() => import('../pages/secretary/Activities'));
const LeaderSupport = lazy(() => import('../pages/secretary/LeaderSupport'));
const SystemAdmin = lazy(() => import('../pages/secretary/SystemAdmin'));

const secretaryRoutes: RouteObject[] = [
  {
    path: 'secretary',
    element: <ProtectedRoute allowedRoles={['secretary']} />,
    children: [
      {
        path: 'dashboard',
        element: <SecretaryDashboard />,
      },
      {
        path: 'course-management',
        element: <CourseManagement />,
      },
      {
        path: 'data-management',
        element: <DataManagement />,
      },
      {
        path: 'monitoring',
        element: <Monitoring />,
      },
      {
        path: 'activities',
        element: <Activities />,
      },
      {
        path: 'leader-support',
        element: <LeaderSupport />,
      },
      {
        path: 'system-admin',
        element: <SystemAdmin />,
      },
    ],
  },
];

export default secretaryRoutes;