import React from 'react';
import { Card, Row, Col, Statistic, List, Tag, Space, Button, Typography, Alert, Timeline } from 'antd';
import { 
  BookOutlined, 
  TeamOutlined, 
  FileTextOutlined, 
  BellOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const SecretaryDashboard: React.FC = () => {
  const navigate = useNavigate();

  // Mock data
  const pendingTasks = [
    { id: 1, title: '收集本周课程数据', priority: 'high', deadline: '2025-08-06' },
    { id: 2, title: '准备月度报告', priority: 'medium', deadline: '2025-08-10' },
    { id: 3, title: '处理学生选课冲突', priority: 'high', deadline: '2025-08-05' },
    { id: 4, title: '更新教授权限设置', priority: 'low', deadline: '2025-08-12' },
  ];

  const systemAlerts = [
    { type: 'warning', message: '3名学生未完成实验室轮转志愿填报' },
    { type: 'info', message: '下周三将进行系统维护，请提前通知相关人员' },
    { type: 'error', message: '发现2起选课时间冲突，需要手动调整' },
  ];

  const recentActivities = [
    { time: '10:30', action: '批准了5个新课程申请', user: '系统管理员' },
    { time: '09:15', action: '导出了上月课程数据报表', user: '王秘书' },
    { time: '昨天', action: '更新了实验室轮转匹配规则', user: '系统管理员' },
  ];

  return (
    <div>
      <Title level={2}>秘书工作台</Title>
      
      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="活跃课程"
              value={12}
              prefix={<BookOutlined style={{ color: '#1890ff' }} />}
              suffix="门"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="系统用户"
              value={156}
              prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
              suffix="人"
              valueStyle={{ color: '#52c41a' }}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">本月新增 </Text>
              <Text strong style={{ color: '#52c41a' }}>
                <RiseOutlined /> 12
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="待处理事项"
              value={23}
              prefix={<FileTextOutlined style={{ color: '#faad14' }} />}
              suffix="项"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="系统预警"
              value={3}
              prefix={<BellOutlined style={{ color: '#ff4d4f' }} />}
              suffix="条"
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      {/* System Alerts */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <Card title="系统预警" extra={<Button type="link" onClick={() => navigate('/secretary/monitoring')}>查看全部</Button>}>
            <Space direction="vertical" style={{ width: '100%' }}>
              {systemAlerts.map((alert, index) => (
                <Alert
                  key={index}
                  message={alert.message}
                  type={alert.type as any}
                  showIcon
                  action={
                    <Button size="small" type="link">
                      处理
                    </Button>
                  }
                />
              ))}
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Pending Tasks */}
        <Col xs={24} lg={12}>
          <Card 
            title="待处理任务"
            extra={<Button type="link" onClick={() => navigate('/secretary/data-management')}>管理任务</Button>}
          >
            <List
              dataSource={pendingTasks}
              renderItem={item => (
                <List.Item
                  actions={[
                    <Tag color={
                      item.priority === 'high' ? 'red' : 
                      item.priority === 'medium' ? 'orange' : 
                      'green'
                    }>
                      {item.priority === 'high' ? '高优先级' : 
                       item.priority === 'medium' ? '中等' : 
                       '低优先级'}
                    </Tag>
                  ]}
                >
                  <List.Item.Meta
                    title={item.title}
                    description={
                      <Space>
                        <ClockCircleOutlined />
                        <Text type="secondary">截止日期：{item.deadline}</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* Recent Activities */}
        <Col xs={24} lg={12}>
          <Card 
            title="最近操作"
            extra={<Button type="link" onClick={() => navigate('/secretary/system-admin')}>系统日志</Button>}
          >
            <Timeline
              items={recentActivities.map(activity => ({
                color: 'blue',
                children: (
                  <div>
                    <Text type="secondary">{activity.time}</Text>
                    <br />
                    <Text>{activity.action}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      操作人：{activity.user}
                    </Text>
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SecretaryDashboard;