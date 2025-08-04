import React from 'react';
import { Card, Row, Col, Statistic, List, Tag, Space, Button, Typography, Progress } from 'antd';
import { 
  BookOutlined, 
  TeamOutlined, 
  FileTextOutlined, 
  CalendarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const ProfessorDashboard: React.FC = () => {
  const navigate = useNavigate();

  // Mock data
  const recentTasks = [
    { id: 1, title: '批改机器学习课程作业', course: '实验室轮转-AI实验室', deadline: '2025-08-10', status: 'pending' },
    { id: 2, title: '准备下周组会内容', course: '实验室轮转-机器人实验室', deadline: '2025-08-08', status: 'pending' },
    { id: 3, title: '审核学生提交的项目报告', course: '综合素质评价', deadline: '2025-08-15', status: 'completed' },
  ];

  const upcomingMeetings = [
    { id: 1, title: 'AI实验室周会', time: '2025-08-05 14:00', location: '实验楼A301' },
    { id: 2, title: '学生答辩会', time: '2025-08-07 09:00', location: '教学楼B203' },
    { id: 3, title: '课题组讨论会', time: '2025-08-09 15:30', location: '线上会议' },
  ];

  const studentProgress = [
    { name: '张三', course: 'AI实验室', progress: 85, trend: 'up' },
    { name: '李四', course: '机器人实验室', progress: 72, trend: 'stable' },
    { name: '王五', course: 'AI实验室', progress: 65, trend: 'down' },
  ];

  return (
    <div>
      <Title level={2}>教授工作台</Title>
      
      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="管理课程"
              value={3}
              prefix={<BookOutlined style={{ color: '#1890ff' }} />}
              suffix="门"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="指导学生"
              value={24}
              prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
              suffix="人"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="待批作业"
              value={8}
              prefix={<FileTextOutlined style={{ color: '#faad14' }} />}
              suffix="份"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="本周会议"
              value={5}
              prefix={<CalendarOutlined style={{ color: '#722ed1' }} />}
              suffix="场"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Recent Tasks */}
        <Col xs={24} lg={12}>
          <Card 
            title="待办任务"
            extra={<Button type="link" onClick={() => navigate('/professor/tasks')}>查看全部</Button>}
          >
            <List
              dataSource={recentTasks}
              renderItem={item => (
                <List.Item
                  actions={[
                    <Tag 
                      color={item.status === 'completed' ? 'success' : 'warning'}
                      icon={item.status === 'completed' ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
                    >
                      {item.status === 'completed' ? '已完成' : '待处理'}
                    </Tag>
                  ]}
                >
                  <List.Item.Meta
                    title={item.title}
                    description={
                      <Space>
                        <Text type="secondary">{item.course}</Text>
                        <Text type="secondary">截止：{item.deadline}</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* Upcoming Meetings */}
        <Col xs={24} lg={12}>
          <Card 
            title="近期会议"
            extra={<Button type="link" onClick={() => navigate('/shared/calendar')}>查看日程</Button>}
          >
            <List
              dataSource={upcomingMeetings}
              renderItem={item => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<CalendarOutlined style={{ fontSize: 24, color: '#1890ff' }} />}
                    title={item.title}
                    description={
                      <Space direction="vertical" size={0}>
                        <Text type="secondary">{item.time}</Text>
                        <Text type="secondary">{item.location}</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* Student Progress */}
        <Col xs={24}>
          <Card 
            title="学生学习进度"
            extra={<Button type="link" onClick={() => navigate('/professor/students')}>管理学生</Button>}
          >
            <List
              dataSource={studentProgress}
              renderItem={item => (
                <List.Item>
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Space>
                        <Text strong>{item.name}</Text>
                        <Text type="secondary">{item.course}</Text>
                      </Space>
                      <Space>
                        {item.trend === 'up' && <Tag color="success">进步</Tag>}
                        {item.trend === 'stable' && <Tag color="default">稳定</Tag>}
                        {item.trend === 'down' && <Tag color="error">需关注</Tag>}
                      </Space>
                    </div>
                    <Progress 
                      percent={item.progress} 
                      strokeColor={item.trend === 'down' ? '#ff4d4f' : undefined}
                    />
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ProfessorDashboard;