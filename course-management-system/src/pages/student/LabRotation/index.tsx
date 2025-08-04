import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Tabs,
  Button,
  Space,
  Tag,
  Progress,
  Statistic,
  Alert,
  Empty,
} from 'antd';
import {
  ProjectOutlined,
  FormOutlined,
  CalendarOutlined,
  TrophyOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { LabRotationCourse } from '../../../types/labRotation';
import labRotationService from '../../../services/labRotationService';
import ProjectBrowsing from './components/ProjectBrowsing';
import ApplicationManagement from './components/ApplicationManagement';
import LearningProgress from './components/LearningProgress';
import Achievements from './components/Achievements';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const LabRotation: React.FC = () => {
  const [courses, setCourses] = useState<LabRotationCourse[]>([]);
  const [activeCourse, setActiveCourse] = useState<LabRotationCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('projects');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await labRotationService.getCourses({
        status: ['registration', 'active']
      });
      setCourses(response.courses);
      
      // Set first available course as active
      if (response.courses.length > 0) {
        setActiveCourse(response.courses[0]);
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusTag = (status: string) => {
    const statusConfig = {
      draft: { color: 'default', text: '草稿' },
      published: { color: 'blue', text: '已发布' },
      registration: { color: 'orange', text: '报名中' },
      matching: { color: 'purple', text: '匹配中' },
      active: { color: 'green', text: '进行中' },
      completed: { color: 'cyan', text: '已结束' },
      archived: { color: 'gray', text: '已归档' },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const getCourseProgress = (course: LabRotationCourse) => {
    const now = new Date();
    const start = new Date(course.courseStartDate);
    const end = new Date(course.courseEndDate);
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    const total = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();
    return Math.round((elapsed / total) * 100);
  };

  if (!activeCourse && !loading) {
    return (
      <div>
        <Title level={2}>实验室轮转课程</Title>
        <Empty
          description="当前没有可用的轮转课程"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Button type="primary">查看所有课程</Button>
        </Empty>
      </div>
    );
  }

  return (
    <div>
      {/* Course Header */}
      {activeCourse && (
        <Card style={{ marginBottom: 24 }}>
          <Row align="middle" justify="space-between">
            <Col>
              <Space align="center">
                <Title level={2} style={{ margin: 0 }}>
                  {activeCourse.name}
                </Title>
                {getStatusTag(activeCourse.status)}
              </Space>
              <div style={{ marginTop: 8, color: '#666' }}>
                {activeCourse.semester} • {activeCourse.academicYear}
              </div>
              <div style={{ marginTop: 4, fontSize: '14px' }}>
                {activeCourse.description}
              </div>
            </Col>
          </Row>
          
          {/* Quick Stats */}
          <Row gutter={16} style={{ marginTop: 24 }}>
            <Col span={6}>
              <Statistic
                title="课程进度"
                value={getCourseProgress(activeCourse)}
                suffix="%"
                prefix={<CalendarOutlined />}
              />
              <Progress percent={getCourseProgress(activeCourse)} size="small" style={{ marginTop: 8 }} />
            </Col>
            <Col span={6}>
              <Statistic
                title="可选项目"
                value={activeCourse.projects?.length || 0}
                prefix={<ProjectOutlined />}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="已报名"
                value={activeCourse.currentStudents}
                suffix={`/ ${activeCourse.maxStudents}`}
                prefix={<CheckCircleOutlined />}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="报名截止"
                value={Math.max(0, Math.ceil(
                  (activeCourse.registrationDeadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                ))}
                suffix="天"
                prefix={<ClockCircleOutlined />}
                valueStyle={{ 
                  color: new Date() > activeCourse.registrationDeadline ? '#ff4d4f' : '#52c41a'
                }}
              />
            </Col>
          </Row>
        </Card>
      )}

      {/* Registration Alert */}
      {activeCourse && activeCourse.status === 'registration' && (
        <Alert
          message="报名阶段"
          description={`课程正在报名中，请在 ${activeCourse.registrationDeadline.toLocaleDateString('zh-CN')} 前完成项目申请。`}
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />
      )}

      {/* Content Tabs */}
      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab} size="large">
          <TabPane
            tab={
              <span>
                <ProjectOutlined />
                项目浏览
              </span>
            }
            key="projects"
          >
            {activeCourse && (
              <ProjectBrowsing 
                courseId={activeCourse.id} 
                course={activeCourse}
                onApplicationSubmit={() => setActiveTab('applications')}
              />
            )}
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <FormOutlined />
                申请管理
              </span>
            }
            key="applications"
          >
            {activeCourse && (
              <ApplicationManagement 
                courseId={activeCourse.id} 
                course={activeCourse}
              />
            )}
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <CalendarOutlined />
                学习进度
              </span>
            }
            key="progress"
          >
            {activeCourse && (
              <LearningProgress 
                courseId={activeCourse.id} 
                course={activeCourse}
              />
            )}
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <TrophyOutlined />
                成果展示
              </span>
            }
            key="achievements"
          >
            {activeCourse && (
              <Achievements 
                courseId={activeCourse.id} 
                course={activeCourse}
              />
            )}
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default LabRotation;