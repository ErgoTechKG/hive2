import { RouteObject } from 'react-router-dom';
import { lazy } from 'react';
import ProtectedRoute from '../components/common/ProtectedRoute';

const StudentDashboard = lazy(() => import('../pages/student/Dashboard'));
const AvailableCourses = lazy(() => import('../pages/student/AvailableCourses'));
const EnrolledCourses = lazy(() => import('../pages/student/EnrolledCourses'));
const LabRotation = lazy(() => import('../pages/student/LabRotation'));
const ComprehensiveEvaluation = lazy(() => import('../pages/student/ComprehensiveEvaluation'));
const Assignments = lazy(() => import('../pages/student/Assignments'));
const Communication = lazy(() => import('../pages/student/Communication'));
const Attendance = lazy(() => import('../pages/student/Attendance'));
const Profile = lazy(() => import('../pages/student/Profile'));

const studentRoutes: RouteObject[] = [
  {
    path: 'student',
    element: <ProtectedRoute allowedRoles={['student']} />,
    children: [
      {
        path: 'dashboard',
        element: <StudentDashboard />,
      },
      {
        path: 'courses',
        children: [
          {
            path: 'available',
            element: <AvailableCourses />,
          },
          {
            path: 'enrolled',
            element: <EnrolledCourses />,
          },
          {
            path: 'lab-rotation/:courseId',
            element: <LabRotation />,
          },
          {
            path: 'comprehensive-eval/:courseId',
            element: <ComprehensiveEvaluation />,
          },
        ],
      },
      {
        path: 'assignments',
        element: <Assignments />,
      },
      {
        path: 'communication',
        element: <Communication />,
      },
      {
        path: 'attendance',
        element: <Attendance />,
      },
      {
        path: 'profile',
        element: <Profile />,
      },
    ],
  },
];

export default studentRoutes;