import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Space,
  Button,
  Tag,
  Modal,
  Form,
  Select,
  Input,
  message,
  Popconfirm,
  Row,
  Col,
  Typography,
  Tabs,
  Badge,
  Statistic,
  Progress,
  Avatar,
  List,
  Empty,
} from 'antd';
import {
  UserOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  TeamOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { StudentApplication, LabRotationCourse, MatchingResult } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { TabPane } = Tabs;
const { Option } = Select;

interface StudentManagementProps {
  courseId: string;
  course: LabRotationCourse;
}

const StudentManagement: React.FC<StudentManagementProps> = ({ courseId, course }) => {
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviewingApplication, setReviewingApplication] = useState<StudentApplication | null>(null);
  const [matchingModalVisible, setMatchingModalVisible] = useState(false);
  const [matchingResult, setMatchingResult] = useState<MatchingResult | null>(null);
  const [activeTab, setActiveTab] = useState('applications');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchApplications();
  }, [courseId]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await labRotationService.getApplications({ project: [courseId] });
      setApplications(response.applications);
    } catch (error) {
      message.error('获取申请列表失败');
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = (application: StudentApplication) => {
    setReviewingApplication(application);
    setReviewModalVisible(true);
    form.setFieldsValue({
      status: application.status,
      reviewNotes: application.reviewNotes || '',
    });
  };

  const handleReviewSubmit = async (values: { status: string; reviewNotes: string }) => {
    if (!reviewingApplication) return;

    try {
      await labRotationService.reviewApplication(
        reviewingApplication.id,
        values.status as 'accepted' | 'rejected' | 'waitlisted',
        values.reviewNotes
      );
      message.success('审核完成');
      setReviewModalVisible(false);
      fetchApplications();
    } catch (error) {
      message.error('审核失败');
      console.error('Failed to review application:', error);
    }
  };

  const handleRunMatching = async () => {
    try {
      setMatchingModalVisible(true);
      const result = await labRotationService.runMatching(courseId, 'preference');
      setMatchingResult(result);
      message.success('匹配算法运行完成');
    } catch (error) {
      message.error('运行匹配算法失败');
      console.error('Failed to run matching:', error);
    }
  };

  const getStatusTag = (status: string) => {
    const config = {
      submitted: { color: 'blue', text: '已提交' },
      under_review: { color: 'orange', text: '审核中' },
      accepted: { color: 'green', text: '已录取' },
      rejected: { color: 'red', text: '已拒绝' },
      waitlisted: { color: 'purple', text: '候补' },
    };
    const { color, text } = config[status as keyof typeof config] || config.submitted;
    return <Tag color={color}>{text}</Tag>;
  };

  const getPreferenceTag = (preference: number) => {
    const colors = ['red', 'orange', 'green', 'blue', 'purple'];
    return (
      <Tag color={colors[preference - 1] || 'default'}>
        第{preference}志愿
      </Tag>
    );
  };

  const applicationColumns: ColumnsType<StudentApplication> = [
    {
      title: '学生信息',
      key: 'student',
      render: (record: StudentApplication) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.studentName}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.studentEmail}
          </Text>
        </div>
      ),
    },
    {
      title: '申请项目',
      dataIndex: 'projectId',
      key: 'projectId',
      render: (projectId: string) => {
        // In real app, you'd look up project name
        return <Text>项目 {projectId.slice(-1)}</Text>;
      },
    },
    {
      title: '志愿排序',
      dataIndex: 'preference',
      key: 'preference',
      render: (preference: number) => getPreferenceTag(preference),
    },
    {
      title: '申请时间',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: (date: Date) => new Date(date).toLocaleString('zh-CN'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'actions',
      render: (record: StudentApplication) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleReview(record)}
          >
            审核
          </Button>
        </Space>
      ),
    },
  ];

  const getStatistics = () => {
    const total = applications.length;
    const submitted = applications.filter(app => app.status === 'submitted').length;
    const accepted = applications.filter(app => app.status === 'accepted').length;
    const rejected = applications.filter(app => app.status === 'rejected').length;
    const waitlisted = applications.filter(app => app.status === 'waitlisted').length;

    return { total, submitted, accepted, rejected, waitlisted };
  };

  const stats = getStatistics();

  return (
    <div>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>学生管理</Title>
          <Text type="secondary">管理学生申请和匹配结果</Text>
        </Col>
        <Col>
          <Space>
            <Button type="primary" onClick={handleRunMatching}>
              运行匹配算法
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="申请总数"
              value={stats.total}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待审核"
              value={stats.submitted}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已录取"
              value={stats.accepted}
              prefix={<CheckOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="录取率"
              value={stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0}
              suffix="%"
              prefix={<TrophyOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Content Tabs */}
      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab={<Badge count={stats.submitted} offset={[10, 0]}>申请管理</Badge>} key="applications">
            <Table
              dataSource={applications}
              columns={applicationColumns}
              loading={loading}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => `共 ${total} 份申请`,
              }}
            />
          </TabPane>
          
          <TabPane tab="匹配结果" key="matching">
            {matchingResult ? (
              <div>
                <Row gutter={16} style={{ marginBottom: 16 }}>
                  <Col span={6}>
                    <Statistic title="总学生数" value={matchingResult.statistics.totalStudents} />
                  </Col>
                  <Col span={6}>
                    <Statistic title="匹配成功" value={matchingResult.statistics.matchedStudents} />
                  </Col>
                  <Col span={6}>
                    <Statistic 
                      title="第一志愿匹配" 
                      value={matchingResult.statistics.firstChoiceMatches} 
                    />
                  </Col>
                  <Col span={6}>
                    <Statistic 
                      title="满意度" 
                      value={Math.round(matchingResult.statistics.satisfactionRate * 100)} 
                      suffix="%"
                    />
                  </Col>
                </Row>
                
                <Row gutter={16}>
                  <Col span={12}>
                    <Card title="匹配成功">
                      <List
                        dataSource={matchingResult.matches}
                        renderItem={(match) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={<Avatar icon={<UserOutlined />} />}
                              title={`学生 ${match.studentId}`}
                              description={`匹配项目 ${match.projectId} - ${match.reason}`}
                            />
                            <div>匹配分数: {(match.matchScore * 100).toFixed(0)}%</div>
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card title="未匹配学生">
                      {matchingResult.unmatched.length > 0 ? (
                        <List
                          dataSource={matchingResult.unmatched}
                          renderItem={(unmatched) => (
                            <List.Item>
                              <List.Item.Meta
                                avatar={<Avatar icon={<UserOutlined />} style={{ backgroundColor: '#ff4d4f' }} />}
                                title={unmatched.studentName}
                                description={unmatched.reason}
                              />
                            </List.Item>
                          )}
                        />
                      ) : (
                        <Empty description="所有学生都已成功匹配" />
                      )}
                    </Card>
                  </Col>
                </Row>
              </div>
            ) : (
              <Empty
                description="暂未运行匹配算法"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Button type="primary" onClick={handleRunMatching}>
                  运行匹配算法
                </Button>
              </Empty>
            )}
          </TabPane>
          
          <TabPane tab="学生进度" key="progress">
            <Empty
              description="学生进度跟踪功能正在开发中"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </TabPane>
        </Tabs>
      </Card>

      {/* Review Modal */}
      <Modal
        title="审核学生申请"
        open={reviewModalVisible}
        onCancel={() => setReviewModalVisible(false)}
        footer={null}
        width={600}
      >
        {reviewingApplication && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 8 }}>
                <strong>学生：</strong>{reviewingApplication.studentName}
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>邮箱：</strong>{reviewingApplication.studentEmail}
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>志愿排序：</strong>{getPreferenceTag(reviewingApplication.preference)}
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>申请时间：</strong>{new Date(reviewingApplication.submittedAt).toLocaleString('zh-CN')}
              </div>
            </Card>
            
            <Card size="small" style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 8 }}>
                <strong>申请动机：</strong>
              </div>
              <div style={{ padding: 8, backgroundColor: '#f5f5f5', borderRadius: 4 }}>
                {reviewingApplication.motivation}
              </div>
            </Card>
            
            <Card size="small" style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 8 }}>
                <strong>相关经验：</strong>
              </div>
              <div style={{ padding: 8, backgroundColor: '#f5f5f5', borderRadius: 4 }}>
                {reviewingApplication.experience}
              </div>
            </Card>
            
            <Form
              form={form}
              layout="vertical"
              onFinish={handleReviewSubmit}
            >
              <Form.Item
                label="审核结果"
                name="status"
                rules={[{ required: true, message: '请选择审核结果' }]}
              >
                <Select placeholder="选择审核结果">
                  <Option value="accepted">录取</Option>
                  <Option value="waitlisted">候补</Option>
                  <Option value="rejected">拒绝</Option>
                </Select>
              </Form.Item>
              
              <Form.Item label="审核意见" name="reviewNotes">
                <TextArea
                  placeholder="请输入审核意见（可选）"
                  rows={3}
                />
              </Form.Item>
              
              <Form.Item style={{ textAlign: 'right' }}>
                <Space>
                  <Button onClick={() => setReviewModalVisible(false)}>
                    取消
                  </Button>
                  <Button type="primary" htmlType="submit">
                    提交审核
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>

      {/* Matching Modal */}
      <Modal
        title="匹配算法结果"
        open={matchingModalVisible}
        onCancel={() => setMatchingModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setMatchingModalVisible(false)}>
            关闭
          </Button>,
          <Button key="apply" type="primary">
            应用匹配结果
          </Button>,
        ]}
        width={800}
      >
        {/* Matching modal content would be similar to the matching tab */}
      </Modal>
    </div>
  );
};

export default StudentManagement;