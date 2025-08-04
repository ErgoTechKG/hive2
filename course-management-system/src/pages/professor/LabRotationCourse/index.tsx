import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Tabs,
  Button,
  Space,
  Typography,
  Spin,
  message,
  Tag,
  Statistic,
  Row,
  Col,
  Alert,
} from 'antd';
import {
  PlusOutlined,
  TeamOutlined,
  ProjectOutlined,
  CalendarOutlined,
  BarChartOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { LabRotationCourse as CourseType } from '../../../types/labRotation';
import labRotationService from '../../../services/labRotationService';
import CourseOverview from './components/CourseOverview';
import ProjectManagement from './components/ProjectManagement';
import StudentManagement from './components/StudentManagement';
import TaskManagement from './components/TaskManagement';
import MeetingManagement from './components/MeetingManagement';
import GradingManagement from './components/GradingManagement';
import CourseSettings from './components/CourseSettings';

const { Title } = Typography;
const { TabPane } = Tabs;

const LabRotationCourse: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<CourseType | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (courseId) {
      fetchCourse();
    }
  }, [courseId]);

  const fetchCourse = async () => {
    if (!courseId) return;
    
    try {
      setLoading(true);
      const courseData = await labRotationService.getCourse(courseId);
      setCourse(courseData);
    } catch (error) {
      message.error('获取课程信息失败');
      console.error('Failed to fetch course:', error);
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

  const handleTabChange = (key: string) => {
    setActiveTab(key);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" tip="加载课程信息中..." />
      </div>
    );
  }

  if (!course) {
    return (
      <Alert
        message="课程未找到"
        description="请检查课程ID是否正确，或返回课程列表重新选择。"
        type="error"
        showIcon
        action={
          <Button size="small" onClick={() => navigate('/professor/courses')}>
            返回课程列表
          </Button>
        }
      />
    );
  }

  return (
    <div>
      {/* Course Header */}
      <Card style={{ marginBottom: 24 }}>
        <Row align="middle" justify="space-between">
          <Col>
            <Space align="center">
              <Title level={2} style={{ margin: 0 }}>
                {course.name}
              </Title>
              {getStatusTag(course.status)}
            </Space>
            <div style={{ marginTop: 8, color: '#666' }}>
              {course.semester} • {course.academicYear}
            </div>
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setActiveTab('projects')}
              >
                发布新项目
              </Button>
              <Button
                icon={<SettingOutlined />}
                onClick={() => setActiveTab('settings')}
              >
                课程设置
              </Button>
            </Space>
          </Col>
        </Row>
        
        {/* Quick Stats */}
        <Row gutter={16} style={{ marginTop: 24 }}>
          <Col span={6}>
            <Statistic
              title="注册学生"
              value={course.currentStudents}
              suffix={`/ ${course.maxStudents}`}
              prefix={<TeamOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="发布项目"
              value={course.projects?.length || 0}
              prefix={<ProjectOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="参与导师"
              value={course.professors?.length || 0}
              prefix={<TeamOutlined />}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="课程天数"
              value={Math.ceil(
                (course.courseEndDate.getTime() - course.courseStartDate.getTime()) / (1000 * 60 * 60 * 24)
              )}
              suffix="天"
              prefix={<CalendarOutlined />}
            />
          </Col>
        </Row>
      </Card>

      {/* Course Content Tabs */}
      <Card>
        <Tabs activeKey={activeTab} onChange={handleTabChange} size="large">
          <TabPane
            tab={
              <span>
                <BarChartOutlined />
                课程概览
              </span>
            }
            key="overview"
          >
            <CourseOverview course={course} onRefresh={fetchCourse} />
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <ProjectOutlined />
                项目管理
              </span>
            }
            key="projects"
          >
            <ProjectManagement courseId={course.id} course={course} onRefresh={fetchCourse} />
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <TeamOutlined />
                学生管理
              </span>
            }
            key="students"
          >
            <StudentManagement courseId={course.id} course={course} />
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <CalendarOutlined />
                任务管理
              </span>
            }
            key="tasks"
          >
            <TaskManagement courseId={course.id} course={course} />
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <CalendarOutlined />
                会议管理
              </span>
            }
            key="meetings"
          >
            <MeetingManagement courseId={course.id} course={course} />
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <BarChartOutlined />
                成绩管理
              </span>
            }
            key="grading"
          >
            <GradingManagement courseId={course.id} course={course} />
          </TabPane>
          
          <TabPane
            tab={
              <span>
                <SettingOutlined />
                课程设置
              </span>
            }
            key="settings"
          >
            <CourseSettings course={course} onUpdate={fetchCourse} />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default LabRotationCourse;