import React, { useState, useEffect } from 'react';
import {
  Button,
  Table,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  DatePicker,
  Upload,
  message,
  Popconfirm,
  Card,
  Row,
  Col,
  Typography,
  Divider,
  Badge,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
  ExportOutlined,
  PublishedWithChangesOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { LabProject, CreateProjectForm, LabRotationCourse } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

interface ProjectManagementProps {
  courseId: string;
  course: LabRotationCourse;
  onRefresh: () => void;
}

const ProjectManagement: React.FC<ProjectManagementProps> = ({ courseId, course, onRefresh }) => {
  const [projects, setProjects] = useState<LabProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProject, setEditingProject] = useState<LabProject | null>(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewingProject, setViewingProject] = useState<LabProject | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchProjects();
  }, [courseId]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await labRotationService.getProjects(courseId);
      setProjects(response.projects);
    } catch (error) {
      message.error('获取项目列表失败');
      console.error('Failed to fetch projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingProject(null);
    setModalVisible(true);
    form.resetFields();
  };

  const handleEdit = (project: LabProject) => {
    setEditingProject(project);
    setModalVisible(true);
    form.setFieldsValue({
      ...project,
      applicationDeadline: project.applicationDeadline,
      tags: project.tags,
    });
  };

  const handleView = (project: LabProject) => {
    setViewingProject(project);
    setViewModalVisible(true);
  };

  const handleDelete = async (projectId: string) => {
    try {
      await labRotationService.deleteProject(projectId);
      message.success('删除项目成功');
      fetchProjects();
    } catch (error) {
      message.error('删除项目失败');
      console.error('Failed to delete project:', error);
    }
  };

  const handlePublish = async (projectId: string) => {
    try {
      await labRotationService.publishProject(projectId);
      message.success('发布项目成功');
      fetchProjects();
    } catch (error) {
      message.error('发布项目失败');
      console.error('Failed to publish project:', error);
    }
  };

  const handleSubmit = async (values: CreateProjectForm) => {
    try {
      if (editingProject) {
        await labRotationService.updateProject(editingProject.id, values);
        message.success('更新项目成功');
      } else {
        await labRotationService.createProject(courseId, values);
        message.success('创建项目成功');
      }
      setModalVisible(false);
      fetchProjects();
      onRefresh();
    } catch (error) {
      message.error(editingProject ? '更新项目失败' : '创建项目失败');
      console.error('Failed to save project:', error);
    }
  };

  const columns: ColumnsType<LabProject> = [
    {
      title: '项目信息',
      key: 'info',
      render: (record: LabProject) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{record.title}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.description.length > 100 
              ? `${record.description.substring(0, 100)}...` 
              : record.description}
          </Text>
          <div style={{ marginTop: 4 }}>
            {record.tags.map(tag => (
              <Tag key={tag} size="small">{tag}</Tag>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: '研究领域',
      dataIndex: 'researchArea',
      key: 'researchArea',
      width: 120,
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      width: 80,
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
      width: 100,
      render: (record: LabProject) => (
        <div>
          <Badge count={record.currentApplications} offset={[10, 0]}>
            <span>{record.capacity}人</span>
          </Badge>
        </div>
      ),
    },
    {
      title: '申请截止',
      dataIndex: 'applicationDeadline',
      key: 'applicationDeadline',
      width: 120,
      render: (date: Date) => new Date(date).toLocaleDateString('zh-CN'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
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
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (record: LabProject) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            查看
          </Button>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          {record.status === 'draft' && (
            <Button
              type="text"
              size="small"
              icon={<PublishedWithChangesOutlined />}
              onClick={() => handlePublish(record.id)}
            >
              发布
            </Button>
          )}
          <Popconfirm
            title="确定要删除这个项目吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>项目管理</Title>
          <Text type="secondary">发布和管理课程项目</Text>
        </Col>
        <Col>
          <Space>
            <Button icon={<ExportOutlined />}>导出项目</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              发布新项目
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Projects Table */}
      <Card>
        <Table
          dataSource={projects}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 个项目`,
          }}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingProject ? '编辑项目' : '发布新项目'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            difficulty: 'intermediate',
            duration: 16,
            capacity: 3,
          }}
        >
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label="项目标题"
                name="title"
                rules={[{ required: true, message: '请输入项目标题' }]}
              >
                <Input placeholder="请输入项目标题" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="项目描述"
            name="description"
            rules={[{ required: true, message: '请输入项目描述' }]}
          >
            <TextArea
              placeholder="详细描述项目内容、目标和预期成果"
              rows={4}
            />
          </Form.Item>

          <Form.Item
            label="项目要求"
            name="requirements"
            rules={[{ required: true, message: '请输入项目要求' }]}
          >
            <TextArea
              placeholder="描述对学生的技能要求、先修课程等"
              rows={3}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="研究领域"
                name="researchArea"
                rules={[{ required: true, message: '请选择研究领域' }]}
              >
                <Select placeholder="选择研究领域">
                  <Option value="智能制造">智能制造</Option>
                  <Option value="新能源技术">新能源技术</Option>
                  <Option value="机器人技术">机器人技术</Option>
                  <Option value="材料科学">材料科学</Option>
                  <Option value="生物医学工程">生物医学工程</Option>
                  <Option value="其他">其他</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="项目难度"
                name="difficulty"
                rules={[{ required: true, message: '请选择项目难度' }]}
              >
                <Select placeholder="选择项目难度">
                  <Option value="beginner">初级</Option>
                  <Option value="intermediate">中级</Option>
                  <Option value="advanced">高级</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="招生人数"
                name="capacity"
                rules={[{ required: true, message: '请输入招生人数' }]}
              >
                <InputNumber min={1} max={10} placeholder="招生人数" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="项目周期（周）"
                name="duration"
                rules={[{ required: true, message: '请输入项目周期' }]}
              >
                <InputNumber min={1} max={20} placeholder="项目周期" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="申请截止时间"
                name="applicationDeadline"
                rules={[{ required: true, message: '请选择申请截止时间' }]}
              >
                <DatePicker style={{ width: '100%' }} placeholder="选择截止时间" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="项目标签" name="tags">
            <Select
              mode="tags"
              placeholder="添加项目标签，按回车键确认"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item label="项目资料">
            <Upload
              multiple
              showUploadList={{ showRemoveIcon: true }}
              beforeUpload={() => false}
            >
              <Button icon={<UploadOutlined />}>上传文件</Button>
            </Upload>
            <div style={{ color: '#666', fontSize: '12px', marginTop: 4 }}>
              支持上传PDF、PPT、Word等格式文件，单个文件不超过10MB
            </div>
          </Form.Item>

          <Divider />

          <Form.Item style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                {editingProject ? '更新项目' : '创建项目'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Project Modal */}
      <Modal
        title="项目详情"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        {viewingProject && (
          <div>
            <Title level={4}>{viewingProject.title}</Title>
            <Space style={{ marginBottom: 16 }}>
              <Tag color="blue">{viewingProject.researchArea}</Tag>
              <Tag color={viewingProject.difficulty === 'advanced' ? 'red' : viewingProject.difficulty === 'intermediate' ? 'orange' : 'green'}>
                {viewingProject.difficulty === 'advanced' ? '高级' : viewingProject.difficulty === 'intermediate' ? '中级' : '初级'}
              </Tag>
              <Tag>{viewingProject.capacity}人</Tag>
            </Space>
            
            <Divider orientation="left">项目描述</Divider>
            <p>{viewingProject.description}</p>
            
            <Divider orientation="left">项目要求</Divider>
            <p>{viewingProject.requirements}</p>
            
            <Divider orientation="left">项目标签</Divider>
            <Space>
              {viewingProject.tags.map(tag => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </Space>
            
            <Divider orientation="left">申请情况</Divider>
            <Row gutter={16}>
              <Col span={8}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>
                      {viewingProject.currentApplications}
                    </div>
                    <div style={{ color: '#666' }}>当前申请</div>
                  </div>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a' }}>
                      {viewingProject.capacity}
                    </div>
                    <div style={{ color: '#666' }}>招生容量</div>
                  </div>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#faad14' }}>
                      {Math.max(0, viewingProject.currentApplications - viewingProject.capacity)}
                    </div>
                    <div style={{ color: '#666' }}>排队等待</div>
                  </div>
                </Card>
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ProjectManagement;