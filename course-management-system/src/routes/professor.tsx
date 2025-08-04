import { RouteObject } from 'react-router-dom';
import { lazy } from 'react';
import ProtectedRoute from '../components/common/ProtectedRoute';

const ProfessorDashboard = lazy(() => import('../pages/professor/Dashboard'));
const CourseManagement = lazy(() => import('../pages/professor/CourseManagement'));
const LabRotationCourse = lazy(() => import('../pages/professor/LabRotationCourse'));
const ComprehensiveEval = lazy(() => import('../pages/professor/ComprehensiveEval'));
const StudentManagement = lazy(() => import('../pages/professor/StudentManagement'));
const TaskManagement = lazy(() => import('../pages/professor/TaskManagement'));
const Resources = lazy(() => import('../pages/professor/Resources'));

const professorRoutes: RouteObject[] = [
  {
    path: 'professor',
    element: <ProtectedRoute allowedRoles={['professor']} />,
    children: [
      {
        path: 'dashboard',
        element: <ProfessorDashboard />,
      },
      {
        path: 'courses',
        children: [
          {
            index: true,
            element: <CourseManagement />,
          },
          {
            path: 'lab-rotation/:courseId',
            element: <LabRotationCourse />,
          },
          {
            path: 'comprehensive-eval/:courseId',
            element: <ComprehensiveEval />,
          },
        ],
      },
      {
        path: 'students',
        element: <StudentManagement />,
      },
      {
        path: 'tasks',
        element: <TaskManagement />,
      },
      {
        path: 'resources',
        element: <Resources />,
      },
    ],
  },
];

export default professorRoutes;