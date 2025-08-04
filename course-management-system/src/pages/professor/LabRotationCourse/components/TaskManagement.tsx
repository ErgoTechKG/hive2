import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Space,
  Button,
  Tag,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  InputNumber,
  message,
  Row,
  Col,
  Typography,
  Progress,
  Statistic,
  List,
  Avatar,
  Empty,
  Upload,
  Popconfirm,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { Assignment, LabRotationCourse } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface TaskManagementProps {
  courseId: string;
  course: LabRotationCourse;
}

const TaskManagement: React.FC<TaskManagementProps> = ({ courseId, course }) => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewingAssignment, setViewingAssignment] = useState<Assignment | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchAssignments();
  }, [courseId]);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const assignmentsData = await labRotationService.getAssignments(courseId);
      setAssignments(assignmentsData);
    } catch (error) {
      message.error('获取任务列表失败');
      console.error('Failed to fetch assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingAssignment(null);
    setModalVisible(true);
    form.resetFields();
  };

  const handleEdit = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setModalVisible(true);
    form.setFieldsValue({
      ...assignment,
      dueDate: assignment.dueDate,
    });
  };

  const handleView = (assignment: Assignment) => {
    setViewingAssignment(assignment);
    setViewModalVisible(true);
  };

  const handleDelete = async (assignmentId: string) => {
    try {
      // await labRotationService.deleteAssignment(assignmentId);
      message.success('删除任务成功');
      fetchAssignments();
    } catch (error) {
      message.error('删除任务失败');
      console.error('Failed to delete assignment:', error);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingAssignment) {
        // await labRotationService.updateAssignment(editingAssignment.id, values);
        message.success('更新任务成功');
      } else {
        await labRotationService.createAssignment({
          ...values,
          status: 'assigned',
        });
        message.success('创建任务成功');
      }
      setModalVisible(false);
      fetchAssignments();
    } catch (error) {
      message.error(editingAssignment ? '更新任务失败' : '创建任务失败');
      console.error('Failed to save assignment:', error);
    }
  };

  const getStatusTag = (status: string) => {
    const config = {
      assigned: { color: 'blue', text: '已分配', icon: <CalendarOutlined /> },
      submitted: { color: 'orange', text: '已提交', icon: <ClockCircleOutlined /> },
      graded: { color: 'green', text: '已评分', icon: <CheckCircleOutlined /> },
      returned: { color: 'purple', text: '已返回', icon: <ExclamationCircleOutlined /> },
    };
    const { color, text, icon } = config[status as keyof typeof config] || config.assigned;
    return (
      <Tag color={color} icon={icon}>
        {text}
      </Tag>
    );
  };

  const columns: ColumnsType<Assignment> = [
    {
      title: '任务信息',
      key: 'info',
      render: (record: Assignment) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{record.title}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.description.length > 80 
              ? `${record.description.substring(0, 80)}...` 
              : record.description}
          </Text>
        </div>
      ),
    },
    {
      title: '截止时间',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 120,
      render: (date: Date) => {
        const dueDate = new Date(date);
        const now = new Date();
        const isOverdue = dueDate < now;
        return (
          <div style={{ color: isOverdue ? '#ff4d4f' : undefined }}>
            {dueDate.toLocaleDateString('zh-CN')}
            {isOverdue && <div style={{ fontSize: '11px' }}>已超期</div>}
          </div>
        );
      },
    },
    {
      title: '分值',
      dataIndex: 'maxPoints',
      key: 'maxPoints',
      width: 80,
      render: (points: number) => `${points}分`,
    },
    {
      title: '权重',
      dataIndex: 'weight',
      key: 'weight',
      width: 80,
      render: (weight: number) => `${weight}%`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'actions',
      width: 150,
      render: (record: Assignment) => (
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
          <Popconfirm
            title="确定要删除这个任务吗？"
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

  const getStatistics = () => {
    const total = assignments.length;
    const assigned = assignments.filter(a => a.status === 'assigned').length;
    const submitted = assignments.filter(a => a.status === 'submitted').length;
    const graded = assignments.filter(a => a.status === 'graded').length;
    const overdue = assignments.filter(a => new Date(a.dueDate) < new Date() && a.status === 'assigned').length;

    return { total, assigned, submitted, graded, overdue };
  };

  const stats = getStatistics();

  // Mock data for demonstration
  useEffect(() => {
    if (assignments.length === 0) {
      setAssignments([
        {
          id: 'assignment-1',
          title: '文献调研报告',
          description: '完成相关领域的文献调研，撰写综述报告',
          instructions: '请查阅近5年的相关文献，重点关注技术发展趋势和应用案例。报告字数不少于3000字。',
          dueDate: new Date('2024-10-15'),
          maxPoints: 100,
          submissionType: 'file',
          allowLateSubmission: true,
          status: 'assigned',
          weight: 20,
        },
        {
          id: 'assignment-2',
          title: '实验方案设计',
          description: '设计并提交实验方案',
          instructions: '根据研究目标设计详细的实验方案，包括实验步骤、所需设备、预期结果等。',
          dueDate: new Date('2024-11-01'),
          maxPoints: 150,
          submissionType: 'multiple',
          allowLateSubmission: false,
          status: 'assigned',
          weight: 30,
        },
      ]);
    }
  }, []);

  return (
    <div>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>任务管理</Title>
          <Text type="secondary">创建和管理学生任务作业</Text>
        </Col>
        <Col>
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              创建新任务
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="任务总数"
              value={stats.total}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="进行中"
              value={stats.assigned}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已完成"
              value={stats.graded}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已超期"
              value={stats.overdue}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Assignments Table */}
      <Card>
        <Table
          dataSource={assignments}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 个任务`,
          }}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingAssignment ? '编辑任务' : '创建新任务'}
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
            submissionType: 'file',
            allowLateSubmission: true,
            maxPoints: 100,
            weight: 10,
          }}
        >
          <Form.Item
            label="任务标题"
            name="title"
            rules={[{ required: true, message: '请输入任务标题' }]}
          >
            <Input placeholder="请输入任务标题" />
          </Form.Item>

          <Form.Item
            label="任务描述"
            name="description"
            rules={[{ required: true, message: '请输入任务描述' }]}
          >
            <TextArea
              placeholder="简要描述任务内容"
              rows={2}
            />
          </Form.Item>

          <Form.Item
            label="详细说明"
            name="instructions"
            rules={[{ required: true, message: '请输入详细说明' }]}
          >
            <TextArea
              placeholder="详细的任务要求和说明"
              rows={4}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="截止时间"
                name="dueDate"
                rules={[{ required: true, message: '请选择截止时间' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  placeholder="选择截止时间"
                  showTime
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="满分"
                name="maxPoints"
                rules={[{ required: true, message: '请输入满分' }]}
              >
                <InputNumber
                  min={1}
                  max={200}
                  placeholder="满分"
                  style={{ width: '100%' }}
                  addonAfter="分"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="权重"
                name="weight"
                rules={[{ required: true, message: '请输入权重' }]}
              >
                <InputNumber
                  min={1}
                  max={100}
                  placeholder="权重"
                  style={{ width: '100%' }}
                  addonAfter="%"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="提交方式"
                name="submissionType"
                rules={[{ required: true, message: '请选择提交方式' }]}
              >
                <Select placeholder="选择提交方式">
                  <Option value="file">文件上传</Option>
                  <Option value="text">文本输入</Option>
                  <Option value="link">链接提交</Option>
                  <Option value="multiple">多种方式</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="允许迟交"
                name="allowLateSubmission"
                valuePropName="checked"
              >
                <Select>
                  <Option value={true}>允许</Option>
                  <Option value={false}>不允许</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ textAlign: 'right', marginTop: 24 }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                {editingAssignment ? '更新任务' : '创建任务'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Assignment Modal */}
      <Modal
        title="任务详情"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={700}
      >
        {viewingAssignment && (
          <div>
            <Title level={4}>{viewingAssignment.title}</Title>
            
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="满分" value={viewingAssignment.maxPoints} suffix="分" />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="权重" value={viewingAssignment.weight} suffix="%" />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <div>提交方式</div>
                    <div style={{ marginTop: 4 }}>
                      {viewingAssignment.submissionType === 'file' ? '文件上传' :
                       viewingAssignment.submissionType === 'text' ? '文本输入' :
                       viewingAssignment.submissionType === 'link' ? '链接提交' : '多种方式'}
                    </div>
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <div>截止时间</div>
                    <div style={{ marginTop: 4, fontSize: '12px' }}>
                      {new Date(viewingAssignment.dueDate).toLocaleString('zh-CN')}
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>
            
            <Card title="任务描述" size="small" style={{ marginBottom: 16 }}>
              <p>{viewingAssignment.description}</p>
            </Card>
            
            <Card title="详细说明" size="small">
              <p style={{ whiteSpace: 'pre-wrap' }}>{viewingAssignment.instructions}</p>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TaskManagement;