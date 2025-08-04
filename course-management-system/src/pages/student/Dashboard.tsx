import React from 'react';
import { Card, Row, Col, Statistic, List, Tag, Space, Button, Typography, Timeline, Progress } from 'antd';
import { 
  BookOutlined, 
  FileTextOutlined, 
  CalendarOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();

  // Mock data
  const pendingAssignments = [
    { id: 1, title: '机器学习算法实现', course: 'AI实验室轮转', deadline: '2025-08-08', difficulty: 'high' },
    { id: 2, title: '文献阅读报告', course: '机器人实验室', deadline: '2025-08-10', difficulty: 'medium' },
    { id: 3, title: '项目中期报告', course: 'AI实验室轮转', deadline: '2025-08-15', difficulty: 'high' },
  ];

  const todaySchedule = [
    { time: '08:00-10:00', title: '机器学习理论课', location: '教学楼A301' },
    { time: '14:00-16:00', title: 'AI实验室组会', location: '实验楼B205' },
    { time: '19:00-21:00', title: '自习时间', location: '图书馆' },
  ];

  const courseProgress = [
    { name: 'AI实验室轮转', progress: 65, credits: 4 },
    { name: '机器人实验室', progress: 45, credits: 3 },
    { name: '综合素质评价', progress: 80, credits: 2 },
  ];

  return (
    <div>
      <Title level={2}>学生工作台</Title>
      
      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="已选课程"
              value={4}
              prefix={<BookOutlined style={{ color: '#1890ff' }} />}
              suffix="门"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="待完成作业"
              value={6}
              prefix={<FileTextOutlined style={{ color: '#faad14' }} />}
              suffix="份"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="本周课时"
              value={24}
              prefix={<CalendarOutlined style={{ color: '#52c41a' }} />}
              suffix="节"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="平均成绩"
              value={85.5}
              prefix={<TrophyOutlined style={{ color: '#722ed1' }} />}
              suffix="分"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Pending Assignments */}
        <Col xs={24} lg={12}>
          <Card 
            title="待完成作业"
            extra={<Button type="link" onClick={() => navigate('/student/assignments')}>查看全部</Button>}
          >
            <List
              dataSource={pendingAssignments}
              renderItem={item => (
                <List.Item
                  actions={[
                    <Button 
                      type="link" 
                      icon={<RightOutlined />}
                      onClick={() => navigate(`/student/assignments/${item.id}`)}
                    >
                      去完成
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        {item.title}
                        <Tag color={item.difficulty === 'high' ? 'red' : item.difficulty === 'medium' ? 'orange' : 'green'}>
                          {item.difficulty === 'high' ? '高难度' : item.difficulty === 'medium' ? '中等' : '简单'}
                        </Tag>
                      </Space>
                    }
                    description={
                      <Space>
                        <Text type="secondary">{item.course}</Text>
                        <Text type="danger">截止：{item.deadline}</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* Today's Schedule */}
        <Col xs={24} lg={12}>
          <Card 
            title="今日课程"
            extra={<Button type="link" onClick={() => navigate('/shared/calendar')}>查看日程</Button>}
          >
            <Timeline
              items={todaySchedule.map(item => ({
                color: 'blue',
                children: (
                  <div>
                    <Text strong>{item.time}</Text>
                    <br />
                    <Text>{item.title}</Text>
                    <br />
                    <Text type="secondary">{item.location}</Text>
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>

        {/* Course Progress */}
        <Col xs={24}>
          <Card 
            title="课程学习进度"
            extra={<Button type="link" onClick={() => navigate('/student/courses/enrolled')}>查看课程</Button>}
          >
            <List
              dataSource={courseProgress}
              renderItem={item => (
                <List.Item>
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Space>
                        <Text strong>{item.name}</Text>
                        <Tag color="blue">{item.credits} 学分</Tag>
                      </Space>
                      <Text>{item.progress}%</Text>
                    </div>
                    <Progress percent={item.progress} showInfo={false} />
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

export default StudentDashboard;