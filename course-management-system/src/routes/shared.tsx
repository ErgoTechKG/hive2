import { RouteObject } from 'react-router-dom';
import { lazy } from 'react';
import ProtectedRoute from '../components/common/ProtectedRoute';

const Notifications = lazy(() => import('../pages/shared/Notifications'));
const Calendar = lazy(() => import('../pages/shared/Calendar'));
const Documents = lazy(() => import('../pages/shared/Documents'));
const Help = lazy(() => import('../pages/shared/Help'));
const Feedback = lazy(() => import('../pages/shared/Feedback'));

const sharedRoutes: RouteObject[] = [
  {
    path: 'shared',
    element: <ProtectedRoute />,
    children: [
      {
        path: 'notifications',
        element: <Notifications />,
      },
      {
        path: 'calendar',
        element: <Calendar />,
      },
      {
        path: 'documents',
        element: <Documents />,
      },
      {
        path: 'help',
        element: <Help />,
      },
      {
        path: 'feedback',
        element: <Feedback />,
      },
    ],
  },
];

export default sharedRoutes;