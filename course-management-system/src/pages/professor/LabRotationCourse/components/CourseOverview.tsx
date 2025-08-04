import React, { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Statistic,
  Progress,
  Table,
  Timeline,
  Tag,
  Space,
  Button,
  Typography,
  Alert,
  Spin,
  Empty,
} from 'antd';
import {
  TeamOutlined,
  ProjectOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { LabRotationCourse, StudentApplication, LabProject } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text } = Typography;

interface CourseOverviewProps {
  course: LabRotationCourse;
  onRefresh: () => void;
}

const CourseOverview: React.FC<CourseOverviewProps> = ({ course, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<LabProject[]>([]);
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  useEffect(() => {
    fetchOverviewData();
  }, [course.id]);

  const fetchOverviewData = async () => {
    try {
      setLoading(true);
      const [projectsRes, applicationsRes] = await Promise.all([
        labRotationService.getProjects(course.id),
        labRotationService.getApplications({ project: [course.id] }),
      ]);
      
      setProjects(projectsRes.projects);
      setApplications(applicationsRes.applications);
      
      // Mock recent activities
      setRecentActivities([
        {
          id: 1,
          type: 'application',
          title: '新的申请提交',
          description: '王同学申请了智能制造系统研究项目',
          time: new Date('2024-08-03'),
          status: 'info',
        },
        {
          id: 2,
          type: 'project',
          title: '项目发布',
          description: '新能源汽车动力系统优化项目已发布',
          time: new Date('2024-08-02'),
          status: 'success',
        },
        {
          id: 3,
          type: 'matching',
          title: '匹配算法运行',
          description: '自动匹配算法已完成，匹配成功率85%',
          time: new Date('2024-08-01'),
          status: 'success',
        },
      ]);
    } catch (error) {
      console.error('Failed to fetch overview data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      draft: 'default',
      published: 'blue',
      registration: 'orange',
      matching: 'purple',
      active: 'green',
      completed: 'cyan',
      archived: 'gray',
    };
    return colors[status as keyof typeof colors] || 'default';
  };

  const getCourseProgress = () => {
    const now = new Date();
    const start = new Date(course.courseStartDate);
    const end = new Date(course.courseEndDate);
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    const total = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();
    return Math.round((elapsed / total) * 100);
  };

  const getRegistrationProgress = () => {
    return Math.round((course.currentStudents / course.maxStudents) * 100);
  };

  const projectColumns = [
    {
      title: '项目名称',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: LabProject) => (
        <div>
          <div style={{ fontWeight: 500 }}>{title}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.professorName}
          </Text>
        </div>
      ),
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      render: (difficulty: string) => {
        const config = {
          beginner: { color: 'green', text: '初级' },
          intermediate: { color: 'orange', text: '中级' },
          advanced: { color: 'red', text: '高级' },
        };
        const { color, text } = config[difficulty as keyof typeof config] || config.beginner;
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '容量',
      key: 'capacity',
      render: (record: LabProject) => (
        <span>{record.currentApplications}/{record.capacity}</span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const config = {
          draft: { color: 'default', text: '草稿' },
          published: { color: 'green', text: '已发布' },
          closed: { color: 'red', text: '已关闭' },
        };
        const { color, text } = config[status as keyof typeof config] || config.draft;
        return <Tag color={color}>{text}</Tag>;
      },
    },
  ];

  const timelineItems = recentActivities.map(activity => ({
    dot: activity.status === 'success' ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> : 
         activity.status === 'warning' ? <ExclamationCircleOutlined style={{ color: '#faad14' }} /> :
         <ClockCircleOutlined style={{ color: '#1890ff' }} />,
    children: (
      <div>
        <div style={{ fontWeight: 500 }}>{activity.title}</div>
        <div style={{ color: '#666', fontSize: '12px', marginTop: 4 }}>
          {activity.description}
        </div>
        <div style={{ color: '#999', fontSize: '11px', marginTop: 2 }}>
          {activity.time.toLocaleString('zh-CN')}
        </div>
      </div>
    ),
  }));

  return (
    <div>
      <Spin spinning={loading}>
        {/* Course Status Alert */}
        {course.status === 'draft' && (
          <Alert
            message="课程为草稿状态"
            description="请完善课程信息并发布项目后，将课程状态更改为已发布。"
            type="warning"
            showIcon
            style={{ marginBottom: 24 }}
            action={
              <Button size="small" type="primary">
                发布课程
              </Button>
            }
          />
        )}

        {/* Overview Statistics */}
        <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="课程进度"
                value={getCourseProgress()}
                suffix="%"
                prefix={<ClockCircleOutlined />}
              />
              <Progress percent={getCourseProgress()} size="small" style={{ marginTop: 8 }} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="学生注册"
                value={course.currentStudents}
                suffix={`/ ${course.maxStudents}`}
                prefix={<TeamOutlined />}
              />
              <Progress percent={getRegistrationProgress()} size="small" style={{ marginTop: 8 }} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="项目总数"
                value={projects.length}
                prefix={<ProjectOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="申请总数"
                value={applications.length}
                prefix={<TrophyOutlined />}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[24, 24]}>
          {/* Projects Overview */}
          <Col span={16}>
            <Card title="项目概览" extra={<Button type="link">查看全部</Button>}>
              {projects.length > 0 ? (
                <Table
                  dataSource={projects.slice(0, 5)}
                  columns={projectColumns}
                  pagination={false}
                  size="small"
                  rowKey="id"
                />
              ) : (
                <Empty
                  description="暂无项目"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                >
                  <Button type="primary">发布首个项目</Button>
                </Empty>
              )}
            </Card>
          </Col>

          {/* Recent Activities */}
          <Col span={8}>
            <Card title="最近活动">
              {recentActivities.length > 0 ? (
                <Timeline items={timelineItems} size="small" />
              ) : (
                <Empty
                  description="暂无活动记录"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              )}
            </Card>
          </Col>
        </Row>

        {/* Course Timeline */}
        <Card title="课程时间线" style={{ marginTop: 24 }}>
          <Row gutter={[24, 16]}>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="报名截止"
                  value={course.registrationDeadline.toLocaleDateString('zh-CN')}
                  valueStyle={{ fontSize: '14px' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="课程开始"
                  value={course.courseStartDate.toLocaleDateString('zh-CN')}
                  valueStyle={{ fontSize: '14px' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="课程结束"
                  value={course.courseEndDate.toLocaleDateString('zh-CN')}
                  valueStyle={{ fontSize: '14px' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="课程周期"
                  value={Math.ceil(
                    (course.courseEndDate.getTime() - course.courseStartDate.getTime()) / (1000 * 60 * 60 * 24 * 7)
                  )}
                  suffix="周"
                  valueStyle={{ fontSize: '14px' }}
                />
              </Card>
            </Col>
          </Row>
        </Card>
      </Spin>
    </div>
  );
};

export default CourseOverview;