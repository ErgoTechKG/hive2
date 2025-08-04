import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Progress,
  Timeline,
  Tag,
  Button,
  Space,
  Modal,
  Upload,
  Form,
  Input,
  message,
  List,
  Avatar,
  Divider,
  Statistic,
  Alert,
  Empty,
  Badge,
} from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  UploadOutlined,
  EyeOutlined,
  TeamOutlined,
  TrophyOutlined,
  BookOutlined,
  EditOutlined,
} from '@ant-design/icons';
import { StudentProgress, Milestone, Assignment, Meeting, LabRotationCourse } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

interface LearningProgressProps {
  courseId: string;
  course: LabRotationCourse;
}

const LearningProgress: React.FC<LearningProgressProps> = ({ courseId, course }) => {
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [loading, setLoading] = useState(false);
  const [submissionModalVisible, setSubmissionModalVisible] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [assignmentModalVisible, setAssignmentModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchProgress();
  }, [courseId]);

  const fetchProgress = async () => {
    try {
      setLoading(true);
      // Mock student ID - in real app, get from auth context
      const progressData = await labRotationService.getStudentProgress('student-1', courseId);
      setProgress(progressData);
    } catch (error) {
      message.error('获取学习进度失败');
      console.error('Failed to fetch progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMilestoneSubmission = (milestone: Milestone) => {
    setSelectedMilestone(milestone);
    setSubmissionModalVisible(true);
    form.resetFields();
  };

  const handleAssignmentView = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setAssignmentModalVisible(true);
  };

  const handleSubmissionSubmit = async (values: any) => {
    if (!selectedMilestone) return;

    try {
      // In real app, submit milestone
      message.success('里程碑提交成功');
      setSubmissionModalVisible(false);
      fetchProgress();
    } catch (error) {
      message.error('里程碑提交失败');
      console.error('Failed to submit milestone:', error);
    }
  };

  const getStatusTag = (status: string) => {
    const config = {
      pending: { color: 'default', text: '待完成', icon: <ClockCircleOutlined /> },
      submitted: { color: 'blue', text: '已提交', icon: <FileTextOutlined /> },
      approved: { color: 'green', text: '已通过', icon: <CheckCircleOutlined /> },
      revision_needed: { color: 'orange', text: '需修改', icon: <EditOutlined /> },
      assigned: { color: 'blue', text: '已分配', icon: <CalendarOutlined /> },
      graded: { color: 'green', text: '已评分', icon: <TrophyOutlined /> },
      returned: { color: 'purple', text: '已返回', icon: <BookOutlined /> },
    };
    const { color, text, icon } = config[status as keyof typeof config] || config.pending;
    return (
      <Tag color={color} icon={icon}>
        {text}
      </Tag>
    );
  };

  const getOverallProgress = () => {
    if (!progress) return 0;
    
    const totalItems = progress.milestones.length + progress.assignments.length;
    if (totalItems === 0) return 0;
    
    const completedItems = [
      ...progress.milestones.filter(m => m.status === 'approved'),
      ...progress.assignments.filter(a => a.status === 'graded'),
    ].length;
    
    return Math.round((completedItems / totalItems) * 100);
  };

  const getMilestoneProgress = () => {
    if (!progress || progress.milestones.length === 0) return 0;
    
    const completed = progress.milestones.filter(m => m.status === 'approved').length;
    return Math.round((completed / progress.milestones.length) * 100);
  };

  const getAssignmentProgress = () => {
    if (!progress || progress.assignments.length === 0) return 0;
    
    const completed = progress.assignments.filter(a => a.status === 'graded').length;
    return Math.round((completed / progress.assignments.length) * 100);
  };

  const getUpcomingDeadlines = () => {
    if (!progress) return [];
    
    const now = new Date();
    const upcoming = [
      ...progress.milestones.filter(m => 
        m.status === 'pending' && new Date(m.dueDate) > now
      ).map(m => ({ ...m, type: 'milestone' })),
      ...progress.assignments.filter(a => 
        a.status === 'assigned' && new Date(a.dueDate) > now
      ).map(a => ({ ...a, type: 'assignment' })),
    ].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    
    return upcoming.slice(0, 5);
  };

  const getRecentMeetings = () => {
    if (!progress) return [];
    
    return progress.meetings
      .filter(m => m.status === 'completed')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
  };

  // Mock data for demonstration
  useEffect(() => {
    if (!progress) {
      setProgress({
        id: 'progress-1',
        studentId: 'student-1',
        courseId: courseId,
        projectId: 'project-1',
        professorId: 'prof-1',
        milestones: [
          {
            id: 'milestone-1',
            name: '文献调研',
            description: '完成相关领域文献调研，提交综述报告',
            dueDate: new Date('2024-10-15'),
            status: 'approved',
            submissionDate: new Date('2024-10-10'),
            feedback: '调研深入，分析到位，继续保持',
            grade: 85,
            weight: 20,
          },
          {
            id: 'milestone-2',
            name: '实验方案设计',
            description: '设计实验方案并获得导师确认',
            dueDate: new Date('2024-11-15'),
            status: 'pending',
            weight: 30,
          },
          {
            id: 'milestone-3',
            name: '中期答辩',
            description: '进行中期进展汇报和答辪',
            dueDate: new Date('2024-12-15'),
            status: 'pending',
            weight: 25,
          },
        ],
        assignments: [
          {
            id: 'assignment-1',
            title: '实验数据分析',
            description: '对实验数据进行统计分析',
            instructions: '使用Python或MATLAB进行数据分析，提交分析代码和结果报告',
            dueDate: new Date('2024-11-01'),
            maxPoints: 100,
            submissionType: 'file',
            allowLateSubmission: true,
            status: 'assigned',
            weight: 15,
          },
        ],
        meetings: [
          {
            id: 'meeting-1',
            title: '周例会',
            description: '项目进展汇报',
            type: 'weekly',
            date: new Date('2024-10-28'),
            duration: 30,
            isOnline: true,
            attendees: ['prof-1', 'student-1'],
            status: 'completed',
            notes: '进展良好，下周继续推进实验方案设计',
            createdBy: 'prof-1',
            createdAt: new Date(),
          },
        ],
        status: 'active',
        startDate: new Date('2024-09-20'),
      });
    }
  }, [courseId]);

  if (!progress) {
    return (
      <Empty
        description="暂无学习进度数据"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    );
  }

  return (
    <div>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>学习进度</Title>
          <Text type="secondary">跟踪您的项目学习进展</Text>
        </Col>
      </Row>

      {/* Progress Overview */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总体进度"
              value={getOverallProgress()}
              suffix="%"
              prefix={<TrophyOutlined />}
            />
            <Progress percent={getOverallProgress()} size="small" style={{ marginTop: 8 }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="里程碑进度"
              value={getMilestoneProgress()}
              suffix="%"
              prefix={<CheckCircleOutlined />}
            />
            <Progress percent={getMilestoneProgress()} size="small" style={{ marginTop: 8 }} strokeColor="#52c41a" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="作业进度"
              value={getAssignmentProgress()}
              suffix="%"
              prefix={<FileTextOutlined />}
            />
            <Progress percent={getAssignmentProgress()} size="small" style={{ marginTop: 8 }} strokeColor="#1890ff" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="会议次数"
              value={progress.meetings.filter(m => m.status === 'completed').length}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={24}>
        {/* Main Content */}
        <Col span={16}>
          {/* Milestones */}
          <Card title="里程碑进度" style={{ marginBottom: 16 }}>
            <Timeline>
              {progress.milestones.map((milestone) => (
                <Timeline.Item
                  key={milestone.id}
                  dot={
                    milestone.status === 'approved' ? (
                      <CheckCircleOutlined style={{ color: '#52c41a' }} />
                    ) : milestone.status === 'submitted' ? (
                      <ClockCircleOutlined style={{ color: '#1890ff' }} />
                    ) : milestone.status === 'revision_needed' ? (
                      <EditOutlined style={{ color: '#faad14' }} />
                    ) : (
                      <ClockCircleOutlined style={{ color: '#d9d9d9' }} />
                    )
                  }
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, marginBottom: 4 }}>
                        {milestone.name}
                        <span style={{ marginLeft: 8 }}>{getStatusTag(milestone.status)}</span>
                      </div>
                      <div style={{ color: '#666', marginBottom: 8 }}>
                        {milestone.description}
                      </div>
                      <div style={{ fontSize: '12px', color: '#999' }}>
                        截止时间：{new Date(milestone.dueDate).toLocaleDateString('zh-CN')}
                        {milestone.weight && ` • 权重：${milestone.weight}%`}
                        {milestone.grade && ` • 得分：${milestone.grade}分`}
                      </div>
                      {milestone.feedback && (
                        <div style={{ marginTop: 8, padding: 8, backgroundColor: '#f5f5f5', borderRadius: 4, fontSize: '12px' }}>
                          <strong>反馈：</strong>{milestone.feedback}
                        </div>
                      )}
                    </div>
                    <div>
                      {milestone.status === 'pending' && (
                        <Button
                          type="primary"
                          size="small"
                          onClick={() => handleMilestoneSubmission(milestone)}
                        >
                          提交
                        </Button>
                      )}
                    </div>
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>

          {/* Assignments */}
          <Card title="作业任务">
            <List
              dataSource={progress.assignments}
              renderItem={(assignment) => (
                <List.Item
                  actions={[
                    <Button
                      type="text"
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => handleAssignmentView(assignment)}
                    >
                      查看
                    </Button>,
                    assignment.status === 'assigned' && (
                      <Button type="primary" size="small">
                        提交
                      </Button>
                    ),
                  ].filter(Boolean)}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        icon={
                          assignment.status === 'graded' ? <TrophyOutlined /> :
                          assignment.status === 'submitted' ? <FileTextOutlined /> :
                          <CalendarOutlined />
                        }
                        style={{
                          backgroundColor:
                            assignment.status === 'graded' ? '#52c41a' :
                            assignment.status === 'submitted' ? '#1890ff' :
                            '#d9d9d9'
                        }}
                      />
                    }
                    title={
                      <div>
                        <span style={{ fontWeight: 500 }}>{assignment.title}</span>
                        <span style={{ marginLeft: 8 }}>{getStatusTag(assignment.status)}</span>
                      </div>
                    }
                    description={
                      <div>
                        <div style={{ marginBottom: 4 }}>{assignment.description}</div>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          截止时间：{new Date(assignment.dueDate).toLocaleDateString('zh-CN')}
                          • 满分：{assignment.maxPoints}分
                          • 权重：{assignment.weight}%
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* Sidebar */}
        <Col span={8}>
          {/* Upcoming Deadlines */}
          <Card title="即将到期" size="small" style={{ marginBottom: 16 }}>
            {getUpcomingDeadlines().length > 0 ? (
              <List
                dataSource={getUpcomingDeadlines()}
                renderItem={(item: any) => {
                  const daysLeft = Math.ceil(
                    (new Date(item.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <List.Item style={{ padding: '8px 0' }}>
                      <List.Item.Meta
                        avatar={
                          <Badge count={daysLeft} offset={[-5, 5]}>
                            <Avatar
                              size="small"
                              icon={item.type === 'milestone' ? <CheckCircleOutlined /> : <FileTextOutlined />}
                              style={{ backgroundColor: daysLeft <= 3 ? '#ff4d4f' : '#1890ff' }}
                            />
                          </Badge>
                        }
                        title={<span style={{ fontSize: '13px' }}>{item.name || item.title}</span>}
                        description={
                          <span style={{ fontSize: '11px', color: '#999' }}>
                            {new Date(item.dueDate).toLocaleDateString('zh-CN')}
                          </span>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            ) : (
              <div style={{ textAlign: 'center', color: '#999', padding: '20px 0' }}>
                暂无即将到期任务
              </div>
            )}
          </Card>

          {/* Recent Meetings */}
          <Card title="最近会议" size="small">
            {getRecentMeetings().length > 0 ? (
              <List
                dataSource={getRecentMeetings()}
                renderItem={(meeting) => (
                  <List.Item style={{ padding: '8px 0' }}>
                    <List.Item.Meta
                      avatar={
                        <Avatar
                          size="small"
                          icon={<TeamOutlined />}
                          style={{ backgroundColor: '#52c41a' }}
                        />
                      }
                      title={<span style={{ fontSize: '13px' }}>{meeting.title}</span>}
                      description={
                        <div>
                          <div style={{ fontSize: '11px', color: '#999' }}>
                            {new Date(meeting.date).toLocaleDateString('zh-CN')}
                          </div>
                          {meeting.notes && (
                            <div style={{ fontSize: '11px', color: '#666', marginTop: 2 }}>
                              {meeting.notes.length > 30 ? `${meeting.notes.substring(0, 30)}...` : meeting.notes}
                            </div>
                          )}
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ textAlign: 'center', color: '#999', padding: '20px 0' }}>
                暂无会议记录
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Milestone Submission Modal */}
      <Modal
        title="提交里程碑"
        open={submissionModalVisible}
        onCancel={() => setSubmissionModalVisible(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        {selectedMilestone && (
          <div>
            <div style={{ marginBottom: 16, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 6 }}>
              <div style={{ fontWeight: 500 }}>{selectedMilestone.name}</div>
              <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                {selectedMilestone.description}
              </div>
              <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                截止时间：{new Date(selectedMilestone.dueDate).toLocaleDateString('zh-CN')}
              </div>
            </div>
            
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmissionSubmit}
            >
              <Form.Item
                label="提交说明"
                name="description"
                rules={[{ required: true, message: '请输入提交说明' }]}
              >
                <TextArea
                  placeholder="请简要说明完成情况和主要内容..."
                  rows={3}
                />
              </Form.Item>
              
              <Form.Item label="附件上传" name="files">
                <Upload
                  multiple
                  showUploadList={{ showRemoveIcon: true }}
                  beforeUpload={() => false}
                >
                  <Button icon={<UploadOutlined />}>上传文件</Button>
                </Upload>
                <div style={{ color: '#666', fontSize: '12px', marginTop: 4 }}>
                  支持上传PDF、Word、PPT等格式文件，单个文件不超过10MB
                </div>
              </Form.Item>
              
              <Form.Item style={{ textAlign: 'right', marginTop: 24 }}>
                <Space>
                  <Button onClick={() => setSubmissionModalVisible(false)}>
                    取消
                  </Button>
                  <Button type="primary" htmlType="submit">
                    提交里程碑
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>

      {/* Assignment Detail Modal */}
      <Modal
        title="作业详情"
        open={assignmentModalVisible}
        onCancel={() => setAssignmentModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setAssignmentModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={700}
      >
        {selectedAssignment && (
          <div>
            <Title level={4}>{selectedAssignment.title}</Title>
            
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={8}>
                <Card size="small">
                  <Statistic title="满分" value={selectedAssignment.maxPoints} suffix="分" />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic title="权重" value={selectedAssignment.weight} suffix="%" />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <div style={{ textAlign: 'center' }}>
                    <div>截止时间</div>
                    <div style={{ marginTop: 4, fontSize: '12px' }}>
                      {new Date(selectedAssignment.dueDate).toLocaleString('zh-CN')}
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>
            
            <Card title="作业描述" size="small" style={{ marginBottom: 16 }}>
              <p>{selectedAssignment.description}</p>
            </Card>
            
            <Card title="详细要求" size="small">
              <p style={{ whiteSpace: 'pre-wrap' }}>{selectedAssignment.instructions}</p>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LearningProgress;