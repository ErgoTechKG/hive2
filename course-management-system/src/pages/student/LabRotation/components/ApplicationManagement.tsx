import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Tag,
  Button,
  Space,
  Typography,
  Row,
  Col,
  Statistic,
  Timeline,
  Modal,
  Form,
  Input,
  message,
  Alert,
  Progress,
  Empty,
  Badge,
} from 'antd';
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  EditOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { StudentApplication, LabRotationCourse, ApplicationForm } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text } = Typography;
const { TextArea } = Input;

interface ApplicationManagementProps {
  courseId: string;
  course: LabRotationCourse;
}

const ApplicationManagement: React.FC<ApplicationManagementProps> = ({ courseId, course }) => {
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<StudentApplication | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchApplications();
  }, [courseId]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      // Mock student ID - in real app, get from auth context
      const studentApplications = await labRotationService.getStudentApplications('student-1');
      setApplications(studentApplications.filter(app => app.courseId === courseId));
    } catch (error) {
      message.error('获取申请列表失败');
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (application: StudentApplication) => {
    setSelectedApplication(application);
    setDetailModalVisible(true);
  };

  const handleEdit = (application: StudentApplication) => {
    if (application.status !== 'submitted') {
      message.warning('只能修改待审核状态的申请');
      return;
    }
    
    setSelectedApplication(application);
    setEditModalVisible(true);
    form.setFieldsValue({
      motivation: application.motivation,
      experience: application.experience,
    });
  };

  const handleEditSubmit = async (values: any) => {
    if (!selectedApplication) return;

    try {
      // In real app, call update API
      message.success('申请更新成功');
      setEditModalVisible(false);
      fetchApplications();
    } catch (error) {
      message.error('申请更新失败');
      console.error('Failed to update application:', error);
    }
  };

  const getStatusTag = (status: string) => {
    const config = {
      submitted: { color: 'blue', text: '已提交', icon: <ClockCircleOutlined /> },
      under_review: { color: 'orange', text: '审核中', icon: <ExclamationCircleOutlined /> },
      accepted: { color: 'green', text: '已录取', icon: <CheckCircleOutlined /> },
      rejected: { color: 'red', text: '已拒绝', icon: <CloseCircleOutlined /> },
      waitlisted: { color: 'purple', text: '候补', icon: <ClockCircleOutlined /> },
    };
    const { color, text, icon } = config[status as keyof typeof config] || config.submitted;
    return (
      <Tag color={color} icon={icon}>
        {text}
      </Tag>
    );
  };

  const getPreferenceTag = (preference: number) => {
    const colors = ['red', 'orange', 'green', 'blue', 'purple'];
    return (
      <Tag color={colors[preference - 1] || 'default'}>
        第{preference}志愿
      </Tag>
    );
  };

  const getApplicationProgress = () => {
    const total = applications.length;
    const submitted = applications.filter(app => app.status === 'submitted').length;
    const underReview = applications.filter(app => app.status === 'under_review').length;
    const accepted = applications.filter(app => app.status === 'accepted').length;
    const rejected = applications.filter(app => app.status === 'rejected').length;
    const waitlisted = applications.filter(app => app.status === 'waitlisted').length;

    return { total, submitted, underReview, accepted, rejected, waitlisted };
  };

  const stats = getApplicationProgress();

  const columns: ColumnsType<StudentApplication> = [
    {
      title: '项目信息',
      key: 'project',
      render: (record: StudentApplication) => (
        <div>
          <div style={{ fontWeight: 500 }}>项目 {record.projectId}</div>
          <div style={{ fontSize: '12px', color: '#666', marginTop: 2 }}>
            导师信息 • 研究领域
          </div>
        </div>
      ),
    },
    {
      title: '志愿排序',
      dataIndex: 'preference',
      key: 'preference',
      width: 100,
      render: (preference: number) => getPreferenceTag(preference),
    },
    {
      title: '申请时间',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      width: 120,
      render: (date: Date) => new Date(date).toLocaleDateString('zh-CN'),
    },
    {
      title: '审核状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (record: StudentApplication) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetails(record)}
          >
            查看
          </Button>
          {record.status === 'submitted' && (
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              修改
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // Mock data for demonstration
  useEffect(() => {
    if (applications.length === 0) {
      setApplications([
        {
          id: 'app-1',
          studentId: 'student-1',
          studentName: '李同学',
          studentEmail: 'student@hust.edu.cn',
          courseId: courseId,
          projectId: 'project-1',
          preference: 1,
          motivation: '我对智能制造非常感兴趣，希望能够在这个项目中学习到先进的制造技术和人工智能应用。',
          experience: '具备Python和MATLAB基础，参与过机器学习相关课程项目，对工业4.0有一定了解。',
          status: 'accepted',
          submittedAt: new Date('2024-09-05'),
          reviewedAt: new Date('2024-09-08'),
          reviewNotes: '申请材料完整，动机明确，录取。',
        },
        {
          id: 'app-2',
          studentId: 'student-1',
          studentName: '李同学',
          studentEmail: 'student@hust.edu.cn',
          courseId: courseId,
          projectId: 'project-2',
          preference: 2,
          motivation: '对新能源汽车技术很有兴趣，希望深入了解电动车控制系统。',
          experience: '学过电气工程相关课程，有电路分析基础。',
          status: 'waitlisted',
          submittedAt: new Date('2024-09-05'),
          reviewedAt: new Date('2024-09-09'),
          reviewNotes: '申请条件良好，但名额有限，列入候补名单。',
        },
      ]);
    }
  }, [courseId]);

  return (
    <div>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>申请管理</Title>
          <Text type="secondary">查看和管理您的项目申请</Text>
        </Col>
      </Row>

      {/* Application Status Alert */}
      {stats.accepted > 0 && (
        <Alert
          message="恭喜！您已被录取"
          description={`您已成功录取到 ${stats.accepted} 个项目，请及时关注后续通知和安排。`}
          type="success"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {stats.total === 0 && (
        <Alert
          message="尚未提交申请"
          description="您还没有提交任何项目申请，请前往项目浏览页面选择感兴趣的项目。"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          action={
            <Button size="small" type="primary">
              浏览项目
            </Button>
          }
        />
      )}

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="申请总数"
              value={stats.total}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已录取"
              value={stats.accepted}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="审核中"
              value={stats.submitted + stats.underReview}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="候补"
              value={stats.waitlisted}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={24}>
        {/* Applications Table */}
        <Col span={16}>
          <Card title="申请列表">
            {applications.length > 0 ? (
              <Table
                dataSource={applications}
                columns={columns}
                loading={loading}
                rowKey="id"
                pagination={false}
                size="small"
              />
            ) : (
              <Empty
                description="暂无申请记录"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Button type="primary">去申请项目</Button>
              </Empty>
            )}
          </Card>
        </Col>

        {/* Application Timeline */}
        <Col span={8}>
          <Card title="申请时间线">
            {applications.length > 0 ? (
              <Timeline
                items={applications
                  .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
                  .map(app => ({
                    dot: app.status === 'accepted' ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> :
                         app.status === 'rejected' ? <CloseCircleOutlined style={{ color: '#ff4d4f' }} /> :
                         app.status === 'waitlisted' ? <ExclamationCircleOutlined style={{ color: '#722ed1' }} /> :
                         <ClockCircleOutlined style={{ color: '#1890ff' }} />,
                    children: (
                      <div>
                        <div style={{ fontWeight: 500 }}>项目 {app.projectId}</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          {getPreferenceTag(app.preference)}
                          {getStatusTag(app.status)}
                        </div>
                        <div style={{ fontSize: '11px', color: '#999', marginTop: 4 }}>
                          {new Date(app.submittedAt).toLocaleString('zh-CN')}
                        </div>
                        {app.reviewNotes && (
                          <div style={{ fontSize: '12px', marginTop: 4, padding: 4, backgroundColor: '#f5f5f5', borderRadius: 2 }}>
                            {app.reviewNotes}
                          </div>
                        )}
                      </div>
                    ),
                  }))}
              />
            ) : (
              <Empty
                description="暂无申请时间线"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Application Detail Modal */}
      <Modal
        title="申请详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={600}
      >
        {selectedApplication && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <div><strong>项目ID：</strong>项目 {selectedApplication.projectId}</div>
                  <div><strong>志愿排序：</strong>{getPreferenceTag(selectedApplication.preference)}</div>
                </Col>
                <Col span={12}>
                  <div><strong>申请状态：</strong>{getStatusTag(selectedApplication.status)}</div>
                  <div><strong>申请时间：</strong>{new Date(selectedApplication.submittedAt).toLocaleString('zh-CN')}</div>
                </Col>
              </Row>
            </Card>
            
            <Card title="申请动机" size="small" style={{ marginBottom: 16 }}>
              <p>{selectedApplication.motivation}</p>
            </Card>
            
            <Card title="相关经验" size="small" style={{ marginBottom: 16 }}>
              <p>{selectedApplication.experience}</p>
            </Card>
            
            {selectedApplication.reviewNotes && (
              <Card title="审核意见" size="small">
                <div style={{ padding: 8, backgroundColor: '#f5f5f5', borderRadius: 4 }}>
                  {selectedApplication.reviewNotes}
                </div>
                <div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>
                  审核时间：{selectedApplication.reviewedAt && new Date(selectedApplication.reviewedAt).toLocaleString('zh-CN')}
                </div>
              </Card>
            )}
          </div>
        )}
      </Modal>

      {/* Edit Application Modal */}
      <Modal
        title="修改申请"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        {selectedApplication && (
          <div>
            <Alert
              message="注意"
              description="修改申请后需要重新审核，请谨慎操作。"
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
            
            <div style={{ marginBottom: 16, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 6 }}>
              <strong>项目：</strong>项目 {selectedApplication.projectId}
            </div>
            
            <Form
              form={form}
              layout="vertical"
              onFinish={handleEditSubmit}
            >
              <Form.Item
                label="申请动机"
                name="motivation"
                rules={[{ required: true, message: '请输入申请动机' }]}
              >
                <TextArea
                  placeholder="请说明您为什么选择这个项目..."
                  rows={4}
                />
              </Form.Item>
              
              <Form.Item
                label="相关经验"
                name="experience"
                rules={[{ required: true, message: '请输入相关经验' }]}
              >
                <TextArea
                  placeholder="请描述您的相关经验..."
                  rows={3}
                />
              </Form.Item>
              
              <Form.Item style={{ textAlign: 'right', marginTop: 24 }}>
                <Space>
                  <Button onClick={() => setEditModalVisible(false)}>
                    取消
                  </Button>
                  <Button type="primary" htmlType="submit">
                    保存修改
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

export default ApplicationManagement;