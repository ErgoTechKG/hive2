import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Space, Badge, Button } from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  BookOutlined,
  TeamOutlined,
  FileTextOutlined,
  CalendarOutlined,
  FolderOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { NavigationItem } from '../types/routes';
import type { MenuProps } from 'antd';

const { Header, Sider, Content } = Layout;

// Navigation configurations for different roles
const navigationConfig: Record<string, NavigationItem[]> = {
  professor: [
    { key: 'dashboard', label: '工作台', icon: <DashboardOutlined />, path: '/professor/dashboard' },
    { key: 'courses', label: '课程管理', icon: <BookOutlined />, path: '/professor/courses' },
    { key: 'students', label: '学生管理', icon: <TeamOutlined />, path: '/professor/students' },
    { key: 'tasks', label: '任务管理', icon: <FileTextOutlined />, path: '/professor/tasks' },
    { key: 'resources', label: '资源管理', icon: <FolderOutlined />, path: '/professor/resources' },
  ],
  student: [
    { key: 'dashboard', label: '工作台', icon: <DashboardOutlined />, path: '/student/dashboard' },
    { key: 'courses', label: '课程中心', icon: <BookOutlined />, path: '/student/courses/enrolled' },
    { key: 'assignments', label: '作业管理', icon: <FileTextOutlined />, path: '/student/assignments' },
    { key: 'attendance', label: '考勤管理', icon: <CalendarOutlined />, path: '/student/attendance' },
    { key: 'profile', label: '个人中心', icon: <UserOutlined />, path: '/student/profile' },
  ],
  secretary: [
    { key: 'dashboard', label: '工作台', icon: <DashboardOutlined />, path: '/secretary/dashboard' },
    { key: 'course-management', label: '课程管理', icon: <BookOutlined />, path: '/secretary/course-management' },
    { key: 'data-management', label: '数据管理', icon: <FileTextOutlined />, path: '/secretary/data-management' },
    { key: 'monitoring', label: '监控预警', icon: <BellOutlined />, path: '/secretary/monitoring' },
    { key: 'system-admin', label: '系统管理', icon: <FolderOutlined />, path: '/secretary/system-admin' },
  ],
  leader: [
    { key: 'dashboard', label: '领导仪表板', icon: <DashboardOutlined />, path: '/leader/dashboard' },
    { key: 'curriculum-design', label: '课程体系设计', icon: <BookOutlined />, path: '/leader/curriculum-design' },
    { key: 'data-overview', label: '数据总览', icon: <FileTextOutlined />, path: '/leader/data-overview' },
    { key: 'reports', label: '报告管理', icon: <FolderOutlined />, path: '/leader/reports' },
    { key: 'governance', label: '治理管控', icon: <TeamOutlined />, path: '/leader/governance' },
  ],
};

// Shared navigation items
const sharedNavigation: NavigationItem[] = [
  { key: 'notifications', label: '通知中心', icon: <BellOutlined />, path: '/shared/notifications', badge: 5 },
  { key: 'calendar', label: '日程管理', icon: <CalendarOutlined />, path: '/shared/calendar' },
  { key: 'documents', label: '文档中心', icon: <FolderOutlined />, path: '/shared/documents' },
  { key: 'help', label: '帮助中心', icon: <QuestionCircleOutlined />, path: '/shared/help' },
];

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get navigation items based on user role
  const roleNavigation = user?.role ? navigationConfig[user.role] || [] : [];
  const allNavigation = [...roleNavigation, ...sharedNavigation];

  // Convert navigation items to Ant Design menu items
  const menuItems: MenuProps['items'] = allNavigation.map(item => ({
    key: item.path || item.key,
    icon: item.icon,
    label: item.badge ? (
      <Badge count={item.badge} offset={[10, 0]}>
        {item.label}
      </Badge>
    ) : item.label,
    onClick: () => item.path && navigate(item.path),
  }));

  // User dropdown menu
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
      onClick: () => navigate('/profile'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: logout,
    },
  ];

  const roleNames = {
    professor: '教授',
    student: '学生',
    secretary: '科研秘书',
    leader: '领导',
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="light"
        width={240}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid #f0f0f0',
        }}>
          <h2 style={{ margin: 0, fontSize: collapsed ? 16 : 20 }}>
            {collapsed ? 'CMS' : '课程管理系统'}
          </h2>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header style={{
          padding: 0,
          background: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingRight: 24,
          boxShadow: '0 1px 4px rgba(0,21,41,.08)',
        }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{
              fontSize: '16px',
              width: 64,
              height: 64,
            }}
          />
          <Space size="middle">
            <Badge count={5}>
              <Button
                type="text"
                icon={<BellOutlined />}
                onClick={() => navigate('/shared/notifications')}
              />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar style={{ backgroundColor: '#1890ff' }}>
                  {user?.name?.charAt(0) || 'U'}
                </Avatar>
                <span>{user?.name || '用户'}</span>
                <span style={{ color: '#999', fontSize: 12 }}>
                  ({user?.role ? roleNames[user.role as keyof typeof roleNames] : '未知'})
                </span>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{
          margin: '24px',
          padding: 24,
          background: '#fff',
          borderRadius: 8,
          minHeight: 280,
        }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;