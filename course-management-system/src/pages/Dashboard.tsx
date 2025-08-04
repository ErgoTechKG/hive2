import React from 'react';
import { Card, Row, Col, Statistic, Button, Space, Typography } from 'antd';
import { 
  BookOutlined, 
  TeamOutlined, 
  FileTextOutlined, 
  CalendarOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const { Title, Paragraph } = Typography;

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Role-specific dashboard content
  const getDashboardContent = () => {
    switch (user?.role) {
      case 'professor':
        return {
          title: '教授工作台',
          stats: [
            { title: '管理课程', value: 3, icon: <BookOutlined />, color: '#1890ff' },
            { title: '指导学生', value: 24, icon: <TeamOutlined />, color: '#52c41a' },
            { title: '待批作业', value: 8, icon: <FileTextOutlined />, color: '#faad14' },
            { title: '本周会议', value: 5, icon: <CalendarOutlined />, color: '#722ed1' },
          ],
          quickActions: [
            { label: '创建课程', path: '/professor/courses' },
            { label: '查看学生', path: '/professor/students' },
            { label: '任务管理', path: '/professor/tasks' },
          ],
        };
      case 'student':
        return {
          title: '学生工作台',
          stats: [
            { title: '已选课程', value: 4, icon: <BookOutlined />, color: '#1890ff' },
            { title: '待完成作业', value: 6, icon: <FileTextOutlined />, color: '#faad14' },
            { title: '本周课程', value: 12, icon: <CalendarOutlined />, color: '#52c41a' },
            { title: '平均成绩', value: 85.5, icon: <TeamOutlined />, color: '#722ed1', suffix: '分' },
          ],
          quickActions: [
            { label: '选课中心', path: '/student/courses/available' },
            { label: '作业列表', path: '/student/assignments' },
            { label: '考勤打卡', path: '/student/attendance' },
          ],
        };
      case 'secretary':
        return {
          title: '秘书工作台',
          stats: [
            { title: '活跃课程', value: 12, icon: <BookOutlined />, color: '#1890ff' },
            { title: '系统用户', value: 156, icon: <TeamOutlined />, color: '#52c41a' },
            { title: '待处理事项', value: 23, icon: <FileTextOutlined />, color: '#faad14' },
            { title: '本月活动', value: 8, icon: <CalendarOutlined />, color: '#722ed1' },
          ],
          quickActions: [
            { label: '课程管理', path: '/secretary/course-management' },
            { label: '数据统计', path: '/secretary/data-management' },
            { label: '系统监控', path: '/secretary/monitoring' },
          ],
        };
      case 'leader':
        return {
          title: '领导仪表板',
          stats: [
            { title: '总课程数', value: 45, icon: <BookOutlined />, color: '#1890ff', trend: 12 },
            { title: '活跃学生', value: 486, icon: <TeamOutlined />, color: '#52c41a', trend: 8 },
            { title: '教学质量', value: 92.3, icon: <FileTextOutlined />, color: '#722ed1', suffix: '%', trend: 5 },
            { title: '资源利用率', value: 78.5, icon: <CalendarOutlined />, color: '#faad14', suffix: '%', trend: -3 },
          ],
          quickActions: [
            { label: '数据分析', path: '/leader/data-overview' },
            { label: '报告中心', path: '/leader/reports' },
            { label: '决策支持', path: '/leader/decision-support' },
          ],
        };
      default:
        return {
          title: '欢迎使用课程管理系统',
          stats: [],
          quickActions: [],
        };
    }
  };

  const dashboardContent = getDashboardContent();

  return (
    <div>
      <Title level={2}>{dashboardContent.title}</Title>
      <Paragraph>
        欢迎回来，{user?.name}！这是您的个人工作台概览。
      </Paragraph>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {dashboardContent.stats.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card hoverable>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={<div style={{ color: stat.color }}>{stat.icon}</div>}
                suffix={stat.suffix}
                valueStyle={{ color: stat.color }}
              />
              {stat.trend && (
                <div style={{ marginTop: 8, fontSize: 14 }}>
                  <span style={{ color: stat.trend > 0 ? '#52c41a' : '#ff4d4f' }}>
                    {stat.trend > 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                    {Math.abs(stat.trend)}%
                  </span>
                  <span style={{ marginLeft: 8, color: '#8c8c8c' }}>较上月</span>
                </div>
              )}
            </Card>
          </Col>
        ))}
      </Row>

      {/* Quick Actions */}
      {dashboardContent.quickActions.length > 0 && (
        <Card title="快速操作" style={{ marginBottom: 24 }}>
          <Space size="middle">
            {dashboardContent.quickActions.map((action, index) => (
              <Button
                key={index}
                type="primary"
                ghost
                onClick={() => navigate(action.path)}
              >
                {action.label}
              </Button>
            ))}
          </Space>
        </Card>
      )}

      {/* Recent Activities */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="最近活动">
            <div style={{ minHeight: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8c8c8c' }}>
              活动列表开发中...
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="待办事项">
            <div style={{ minHeight: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8c8c8c' }}>
              待办事项开发中...
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;