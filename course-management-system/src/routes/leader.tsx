import { RouteObject } from 'react-router-dom';
import { lazy } from 'react';
import ProtectedRoute from '../components/common/ProtectedRoute';

const LeaderDashboard = lazy(() => import('../pages/leader/Dashboard'));
const CurriculumDesign = lazy(() => import('../pages/leader/CurriculumDesign'));
const DataOverview = lazy(() => import('../pages/leader/DataOverview'));
const Reports = lazy(() => import('../pages/leader/Reports'));
const DecisionSupport = lazy(() => import('../pages/leader/DecisionSupport'));
const Governance = lazy(() => import('../pages/leader/Governance'));

const leaderRoutes: RouteObject[] = [
  {
    path: 'leader',
    element: <ProtectedRoute allowedRoles={['leader']} />,
    children: [
      {
        path: 'dashboard',
        element: <LeaderDashboard />,
      },
      {
        path: 'curriculum-design',
        element: <CurriculumDesign />,
      },
      {
        path: 'data-overview',
        element: <DataOverview />,
      },
      {
        path: 'reports',
        element: <Reports />,
      },
      {
        path: 'decision-support',
        element: <DecisionSupport />,
      },
      {
        path: 'governance',
        element: <Governance />,
      },
    ],
  },
];

export default leaderRoutes;