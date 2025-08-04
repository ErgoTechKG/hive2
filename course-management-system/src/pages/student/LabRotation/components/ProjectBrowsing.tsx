import React, { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Typography,
  Tag,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  List,
  Avatar,
  Divider,
  Badge,
  Empty,
  Tooltip,
  Progress,
} from 'antd';
import {
  UserOutlined,
  ProjectOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  BookOutlined,
  FormOutlined,
  EyeOutlined,
  HeartOutlined,
  HeartFilled,
} from '@ant-design/icons';
import { LabProject, LabRotationCourse, ApplicationForm } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface ProjectBrowsingProps {
  courseId: string;
  course: LabRotationCourse;
  onApplicationSubmit: () => void;
}

const ProjectBrowsing: React.FC<ProjectBrowsingProps> = ({ courseId, course, onApplicationSubmit }) => {
  const [projects, setProjects] = useState<LabProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState<LabProject | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [applicationModalVisible, setApplicationModalVisible] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [filters, setFilters] = useState<any>({});
  const [form] = Form.useForm();

  useEffect(() => {
    fetchProjects();
  }, [courseId, filters]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await labRotationService.getProjects(courseId, filters);
      setProjects(response.projects);
    } catch (error) {
      message.error('获取项目列表失败');
      console.error('Failed to fetch projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (project: LabProject) => {
    setSelectedProject(project);
    setDetailModalVisible(true);
  };

  const handleApply = (project: LabProject) => {
    setSelectedProject(project);
    setApplicationModalVisible(true);
    form.resetFields();
  };

  const handleToggleFavorite = (projectId: string) => {
    setFavorites(prev => 
      prev.includes(projectId) 
        ? prev.filter(id => id !== projectId)
        : [...prev, projectId]
    );
  };

  const handleApplicationSubmit = async (values: any) => {
    if (!selectedProject) return;

    try {
      const applicationData: ApplicationForm = {
        projectPreferences: [{ projectId: selectedProject.id, preference: 1 }],
        motivation: values.motivation,
        experience: values.experience,
        customFields: {},
      };

      await labRotationService.submitApplication(applicationData);
      message.success('申请提交成功');
      setApplicationModalVisible(false);
      onApplicationSubmit();
    } catch (error) {
      message.error('申请提交失败');
      console.error('Failed to submit application:', error);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      beginner: 'green',
      intermediate: 'orange',
      advanced: 'red',
    };
    return colors[difficulty as keyof typeof colors] || 'default';
  };

  const getDifficultyText = (difficulty: string) => {
    const texts = {
      beginner: '初级',
      intermediate: '中级',
      advanced: '高级',
    };
    return texts[difficulty as keyof typeof texts] || difficulty;
  };

  const getApplicationProgress = (project: LabProject) => {
    return Math.round((project.currentApplications / project.capacity) * 100);
  };

  const isApplicationDeadlinePassed = (project: LabProject) => {
    return new Date() > new Date(project.applicationDeadline);
  };

  const canApply = (project: LabProject) => {
    return project.status === 'published' && 
           !isApplicationDeadlinePassed(project) &&
           project.currentApplications < project.capacity;
  };

  return (
    <div>
      {/* Filters */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Select
              placeholder="研究领域"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => setFilters({ ...filters, researchArea: value ? [value] : undefined })}
            >
              <Option value="智能制造">智能制造</Option>
              <Option value="新能源技术">新能源技术</Option>
              <Option value="机器人技术">机器人技术</Option>
              <Option value="材料科学">材料科学</Option>
              <Option value="生物医学工程">生物医学工程</Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select
              placeholder="项目难度"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => setFilters({ ...filters, difficulty: value ? [value] : undefined })}
            >
              <Option value="beginner">初级</Option>
              <Option value="intermediate">中级</Option>
              <Option value="advanced">高级</Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select
              placeholder="容量筛选"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) => {
                if (value === 'available') {
                  setFilters({ ...filters, capacity: { min: 1 } });
                } else {
                  setFilters({ ...filters, capacity: undefined });
                }
              }}
            >
              <Option value="available">有名额</Option>
              <Option value="full">已满员</Option>
            </Select>
          </Col>
          <Col span={6}>
            <Input.Search
              placeholder="搜索项目"
              allowClear
              onSearch={(value) => setFilters({ ...filters, search: value || undefined })}
            />
          </Col>
        </Row>
      </Card>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <Row gutter={[16, 16]}>
          {projects.map((project) => (
            <Col span={12} key={project.id}>
              <Card
                hoverable
                actions={[
                  <Tooltip title="查看详情">
                    <Button
                      type="text"
                      icon={<EyeOutlined />}
                      onClick={() => handleViewDetails(project)}
                    >
                      详情
                    </Button>
                  </Tooltip>,
                  <Tooltip title={favorites.includes(project.id) ? '取消收藏' : '收藏项目'}>
                    <Button
                      type="text"
                      icon={favorites.includes(project.id) ? <HeartFilled /> : <HeartOutlined />}
                      onClick={() => handleToggleFavorite(project.id)}
                      style={{ color: favorites.includes(project.id) ? '#ff4d4f' : undefined }}
                    >
                      收藏
                    </Button>
                  </Tooltip>,
                  canApply(project) ? (
                    <Button
                      type="primary"
                      size="small"
                      icon={<FormOutlined />}
                      onClick={() => handleApply(project)}
                    >
                      申请
                    </Button>
                  ) : (
                    <Button
                      disabled
                      size="small"
                      title={isApplicationDeadlinePassed(project) ? '申请已截止' : '名额已满'}
                    >
                      {isApplicationDeadlinePassed(project) ? '已截止' : '已满员'}
                    </Button>
                  ),
                ]}
              >
                <Card.Meta
                  avatar={
                    <Avatar
                      size={48}
                      icon={<UserOutlined />}
                      style={{ backgroundColor: '#1890ff' }}
                    >
                      {project.professorName.charAt(0)}
                    </Avatar>
                  }
                  title={
                    <div>
                      <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: 4 }}>
                        {project.title}
                      </div>
                      <Space size="small">
                        <Tag color="blue">{project.researchArea}</Tag>
                        <Tag color={getDifficultyColor(project.difficulty)}>
                          {getDifficultyText(project.difficulty)}
                        </Tag>
                      </Space>
                    </div>
                  }
                  description={
                    <div>
                      <div style={{ marginBottom: 8 }}>
                        <Text type="secondary">导师：{project.professorName}</Text>
                      </div>
                      <Paragraph
                        ellipsis={{ rows: 2, expandable: false }}
                        style={{ marginBottom: 12 }}
                      >
                        {project.description}
                      </Paragraph>
                      
                      {/* Application Progress */}
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <Text style={{ fontSize: '12px' }}>申请进度</Text>
                          <Text style={{ fontSize: '12px' }}>
                            {project.currentApplications}/{project.capacity}
                          </Text>
                        </div>
                        <Progress
                          percent={getApplicationProgress(project)}
                          size="small"
                          strokeColor={getApplicationProgress(project) >= 100 ? '#ff4d4f' : '#52c41a'}
                        />
                      </div>
                      
                      {/* Deadline */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Space size="small">
                          <ClockCircleOutlined style={{ color: '#666' }} />
                          <Text
                            style={{
                              fontSize: '12px',
                              color: isApplicationDeadlinePassed(project) ? '#ff4d4f' : '#666'
                            }}
                          >
                            截止：{new Date(project.applicationDeadline).toLocaleDateString('zh-CN')}
                          </Text>
                        </Space>
                        <Space size="small">
                          <TeamOutlined style={{ color: '#666' }} />
                          <Text style={{ fontSize: '12px', color: '#666' }}>
                            {project.duration}周
                          </Text>
                        </Space>
                      </div>
                      
                      {/* Tags */}
                      <div style={{ marginTop: 8 }}>
                        {project.tags.slice(0, 3).map(tag => (
                          <Tag key={tag} size="small">{tag}</Tag>
                        ))}
                        {project.tags.length > 3 && (
                          <Tag size="small">+{project.tags.length - 3}</Tag>
                        )}
                      </div>
                    </div>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <Empty
          description="暂无可申请的项目"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      )}

      {/* Project Detail Modal */}
      <Modal
        title="项目详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
          selectedProject && canApply(selectedProject) && (
            <Button
              key="apply"
              type="primary"
              onClick={() => {
                setDetailModalVisible(false);
                handleApply(selectedProject);
              }}
            >
              申请项目
            </Button>
          ),
        ]}
        width={800}
      >
        {selectedProject && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Title level={4}>{selectedProject.title}</Title>
              <Space>
                <Tag color="blue">{selectedProject.researchArea}</Tag>
                <Tag color={getDifficultyColor(selectedProject.difficulty)}>
                  {getDifficultyText(selectedProject.difficulty)}
                </Tag>
                <Tag>{selectedProject.duration}周</Tag>
              </Space>
            </div>
            
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={8}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <UserOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontWeight: 500 }}>{selectedProject.professorName}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>导师</div>
                    </div>
                  </div>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <TeamOutlined style={{ fontSize: '24px', color: '#52c41a' }} />
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontWeight: 500 }}>
                        {selectedProject.currentApplications}/{selectedProject.capacity}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666' }}>申请情况</div>
                    </div>
                  </div>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <ClockCircleOutlined style={{ fontSize: '24px', color: '#faad14' }} />
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontWeight: 500, fontSize: '12px' }}>
                        {new Date(selectedProject.applicationDeadline).toLocaleDateString('zh-CN')}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666' }}>申请截止</div>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>
            
            <Divider orientation="left">项目描述</Divider>
            <Paragraph>{selectedProject.description}</Paragraph>
            
            <Divider orientation="left">项目要求</Divider>
            <Paragraph>{selectedProject.requirements}</Paragraph>
            
            <Divider orientation="left">项目标签</Divider>
            <Space wrap>
              {selectedProject.tags.map(tag => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </Space>
            
            {selectedProject.resources.length > 0 && (
              <>
                <Divider orientation="left">相关资料</Divider>
                <List
                  dataSource={selectedProject.resources}
                  renderItem={(resource) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={<BookOutlined />}
                        title={resource.name}
                        description={resource.description}
                      />
                      <Button type="link" size="small">下载</Button>
                    </List.Item>
                  )}
                />
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Application Modal */}
      <Modal
        title="申请项目"
        open={applicationModalVisible}
        onCancel={() => setApplicationModalVisible(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        {selectedProject && (
          <div>
            <div style={{ marginBottom: 16, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 6 }}>
              <div style={{ fontWeight: 500 }}>{selectedProject.title}</div>
              <div style={{ fontSize: '12px', color: '#666' }}>导师：{selectedProject.professorName}</div>
            </div>
            
            <Form
              form={form}
              layout="vertical"
              onFinish={handleApplicationSubmit}
            >
              <Form.Item
                label="申请动机"
                name="motivation"
                rules={[{ required: true, message: '请输入申请动机' }]}
              >
                <TextArea
                  placeholder="请说明您为什么选择这个项目，您的兴趣点和期望收获是什么..."
                  rows={4}
                />
              </Form.Item>
              
              <Form.Item
                label="相关经验"
                name="experience"
                rules={[{ required: true, message: '请输入相关经验' }]}
              >
                <TextArea
                  placeholder="请描述您在相关领域的学习经历、项目经验或技能背景..."
                  rows={3}
                />
              </Form.Item>
              
              <Form.Item style={{ textAlign: 'right', marginTop: 24 }}>
                <Space>
                  <Button onClick={() => setApplicationModalVisible(false)}>
                    取消
                  </Button>
                  <Button type="primary" htmlType="submit">
                    提交申请
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ProjectBrowsing;