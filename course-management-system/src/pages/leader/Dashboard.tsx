import React from 'react';
import { Card, Row, Col, Statistic, Space, Typography, Progress } from 'antd';
import { 
  BookOutlined, 
  TeamOutlined, 
  TrophyOutlined,
  RiseOutlined,
  FallOutlined,
  LineChartOutlined,
  PieChartOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const LeaderDashboard: React.FC = () => {
  const navigate = useNavigate();

  // Mock data for charts (in real app, these would be actual chart components)
  const courseDistribution = [
    { type: '实验室轮转', value: 45, color: '#1890ff' },
    { type: '综合素质评价', value: 30, color: '#52c41a' },
    { type: '其他课程', value: 25, color: '#faad14' },
  ];

  const monthlyTrends = [
    { month: '1月', students: 420, courses: 38 },
    { month: '2月', students: 435, courses: 40 },
    { month: '3月', students: 450, courses: 42 },
    { month: '4月', students: 465, courses: 43 },
    { month: '5月', students: 480, courses: 45 },
    { month: '6月', students: 486, courses: 45 },
  ];

  return (
    <div>
      <Title level={2}>领导仪表板</Title>
      
      {/* Key Metrics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总课程数"
              value={45}
              prefix={<BookOutlined style={{ color: '#1890ff' }} />}
              suffix="门"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">较上月 </Text>
              <Text strong style={{ color: '#52c41a' }}>
                <RiseOutlined /> 12%
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="活跃学生"
              value={486}
              prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
              suffix="人"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">较上月 </Text>
              <Text strong style={{ color: '#52c41a' }}>
                <RiseOutlined /> 8%
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="教学质量"
              value={92.3}
              prefix={<TrophyOutlined style={{ color: '#722ed1' }} />}
              suffix="%"
              precision={1}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">较上月 </Text>
              <Text strong style={{ color: '#52c41a' }}>
                <RiseOutlined /> 5%
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="资源利用率"
              value={78.5}
              prefix={<PieChartOutlined style={{ color: '#faad14' }} />}
              suffix="%"
              precision={1}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary">较上月 </Text>
              <Text strong style={{ color: '#ff4d4f' }}>
                <FallOutlined /> 3%
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Analysis Cards */}
      <Row gutter={[16, 16]}>
        {/* Course Distribution */}
        <Col xs={24} lg={8}>
          <Card 
            title="课程类型分布"
            extra={<LineChartOutlined />}
            hoverable
            onClick={() => navigate('/leader/data-overview')}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              {courseDistribution.map((item, index) => (
                <div key={index}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text>{item.type}</Text>
                    <Text strong>{item.value}%</Text>
                  </div>
                  <Progress 
                    percent={item.value} 
                    showInfo={false}
                    strokeColor={item.color}
                  />
                </div>
              ))}
            </Space>
          </Card>
        </Col>

        {/* Quality Indicators */}
        <Col xs={24} lg={8}>
          <Card 
            title="质量指标"
            extra={<BarChartOutlined />}
            hoverable
            onClick={() => navigate('/leader/reports')}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text>学生满意度</Text>
                <Progress percent={94} status="success" />
              </div>
              <div>
                <Text>教学目标达成率</Text>
                <Progress percent={88} />
              </div>
              <div>
                <Text>创新项目完成率</Text>
                <Progress percent={76} strokeColor="#faad14" />
              </div>
              <div>
                <Text>就业率</Text>
                <Progress percent={96} status="success" />
              </div>
            </Space>
          </Card>
        </Col>

        {/* Recent Decisions */}
        <Col xs={24} lg={8}>
          <Card 
            title="待决策事项"
            extra={<Text type="secondary">3项</Text>}
            hoverable
            onClick={() => navigate('/leader/decision-support')}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div>
                <Text strong>新增AI实验室轮转课程</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  需要批准3位新教授的课程申请
                </Text>
              </div>
              <div>
                <Text strong>调整综合素质评价权重</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  基于上学期数据分析的建议方案
                </Text>
              </div>
              <div>
                <Text strong>年度预算分配</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  2025年度各实验室经费分配方案
                </Text>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default LeaderDashboard;