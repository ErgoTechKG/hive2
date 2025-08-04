import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Modal,
  Upload,
  Form,
  Input,
  message,
  List,
  Avatar,
  Tag,
  Statistic,
  Empty,
  Image,
  Divider,
  Badge,
  Timeline,
  Progress,
} from 'antd';
import {
  TrophyOutlined,
  UploadOutlined,
  FileTextOutlined,
  StarOutlined,
  DownloadOutlined,
  EyeOutlined,
  CalendarOutlined,
  BookOutlined,
  CertificateOutlined,
  ProjectOutlined,
  ExportOutlined,
} from '@ant-design/icons';
import { Grade, LabRotationCourse } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

interface AchievementsProps {
  courseId: string;
  course: LabRotationCourse;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  type: 'poster' | 'report' | 'certificate' | 'project' | 'publication';
  file?: {
    name: string;
    url: string;
    size: number;
    uploadedAt: Date;
  };
  grade?: number;
  feedback?: string;
  createdAt: Date;
  isPublic: boolean;
}

const Achievements: React.FC<AchievementsProps> = ({ courseId, course }) => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchAchievements();
    fetchGrade();
  }, [courseId]);

  const fetchAchievements = async () => {
    try {
      setLoading(true);
      // Mock data - in real app, fetch from API
      setAchievements(mockAchievements);
    } catch (error) {
      message.error('获取成果列表失败');
      console.error('Failed to fetch achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGrade = async () => {
    try {
      // Mock grade data
      setGrade(mockGrade);
    } catch (error) {
      console.error('Failed to fetch grade:', error);
    }
  };

  const handleUpload = () => {
    setUploadModalVisible(true);
    form.resetFields();
  };

  const handleView = (achievement: Achievement) => {
    setSelectedAchievement(achievement);
    setViewModalVisible(true);
  };

  const handleUploadSubmit = async (values: any) => {
    try {
      // In real app, upload achievement
      message.success('成果上传成功');
      setUploadModalVisible(false);
      fetchAchievements();
    } catch (error) {
      message.error('成果上传失败');
      console.error('Failed to upload achievement:', error);
    }
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      poster: <ProjectOutlined />,
      report: <FileTextOutlined />,
      certificate: <CertificateOutlined />,
      project: <BookOutlined />,
      publication: <StarOutlined />,
    };
    return icons[type as keyof typeof icons] || <FileTextOutlined />;
  };

  const getTypeText = (type: string) => {
    const texts = {
      poster: '研究海报',
      report: '研究报告',
      certificate: '获奖证书',
      project: '项目作品',
      publication: '发表论文',
    };
    return texts[type as keyof typeof texts] || type;
  };

  const getTypeColor = (type: string) => {
    const colors = {
      poster: 'blue',
      report: 'green',
      certificate: 'gold',
      project: 'purple',
      publication: 'red',
    };
    return colors[type as keyof typeof colors] || 'default';
  };

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return '#52c41a';
    if (grade >= 80) return '#1890ff';
    if (grade >= 70) return '#faad14';
    return '#ff4d4f';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Mock data
  const mockAchievements: Achievement[] = [
    {
      id: 'ach-1',
      title: '智能制造系统研究海报',
      description: '基于机器学习的制造过程优化研究海报，参加学院学术年会展示',
      type: 'poster',
      file: {
        name: 'research_poster.pdf',
        url: '/files/poster.pdf',
        size: 2048000,
        uploadedAt: new Date('2024-12-01'),
      },
      grade: 92,
      feedback: '海报设计精美，研究内容充实，展示效果良好',
      createdAt: new Date('2024-12-01'),
      isPublic: true,
    },
    {
      id: 'ach-2',
      title: '项目最终报告',
      description: '智能制造系统研究项目的最终技术报告，包含完整的研究过程和成果',
      type: 'report',
      file: {
        name: 'final_report.docx',
        url: '/files/report.docx',
        size: 5242880,
        uploadedAt: new Date('2024-12-15'),
      },
      grade: 88,
      feedback: '报告结构完整，技术路线清晰，实验数据详实',
      createdAt: new Date('2024-12-15'),
      isPublic: false,
    },
    {
      id: 'ach-3',
      title: '优秀学生证书',
      description: '获得课程优秀学生称号',
      type: 'certificate',
      createdAt: new Date('2024-12-20'),
      isPublic: true,
    },
  ];

  const mockGrade: Grade = {
    id: 'grade-1',
    studentId: 'student-1',
    courseId: courseId,
    projectId: 'project-1',
    components: [
      {
        name: '文献调研',
        score: 85,
        maxScore: 100,
        weight: 20,
        feedback: '调研深入，分析到位',
      },
      {
        name: '实验设计',
        score: 90,
        maxScore: 100,
        weight: 30,
        feedback: '设计合理，考虑周全',
      },
      {
        name: '实验执行',
        score: 88,
        maxScore: 100,
        weight: 25,
        feedback: '执行规范',
      },
      {
        name: '报告撰写',
        score: 92,
        maxScore: 100,
        weight: 25,
        feedback: '报告清晰，逻辑性强',
      },
    ],
    finalGrade: 88,
    letterGrade: 'A-',
    feedback: '整体表现优秀，具有良好的科研潜质。建议在实验数据分析方面进一步提升。',
    gradedBy: '1',
    gradedAt: new Date('2024-12-20'),
    isPublished: true,
  };

  return (
    <div>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>成果展示</Title>
          <Text type="secondary">展示您的学习成果和获得的荣誉</Text>
        </Col>
        <Col>
          <Space>
            <Button icon={<ExportOutlined />}>导出成果集</Button>
            <Button type="primary" icon={<UploadOutlined />} onClick={handleUpload}>
              上传成果
            </Button>
          </Space>
        </Col>
      </Row>

      <Row gutter={24}>
        {/* Main Content */}
        <Col span={16}>
          {/* Final Grade Card */}
          {grade && grade.isPublished && (
            <Card 
              title={
                <Space>
                  <TrophyOutlined style={{ color: '#faad14' }} />
                  <span>最终成绩</span>
                </Space>
              }
              style={{ marginBottom: 24 }}
            >
              <Row gutter={16}>
                <Col span={6}>
                  <div style={{ textAlign: 'center' }}>
                    <div 
                      style={{ 
                        fontSize: '36px', 
                        fontWeight: 'bold', 
                        color: getGradeColor(grade.finalGrade),
                        marginBottom: 8 
                      }}
                    >
                      {grade.finalGrade}
                    </div>
                    <div style={{ color: '#666' }}>总分</div>
                  </div>
                </Col>
                <Col span={6}>
                  <div style={{ textAlign: 'center' }}>
                    <div 
                      style={{ 
                        fontSize: '24px', 
                        fontWeight: 'bold', 
                        color: getGradeColor(grade.finalGrade),
                        marginBottom: 8 
                      }}
                    >
                      {grade.letterGrade}
                    </div>
                    <div style={{ color: '#666' }}>等级</div>
                  </div>
                </Col>
                <Col span={12}>
                  <div>
                    <div style={{ marginBottom: 8, fontWeight: 500 }}>导师评语：</div>
                    <div style={{ 
                      padding: 12, 
                      backgroundColor: '#f5f5f5', 
                      borderRadius: 6,
                      fontSize: '14px',
                      lineHeight: '1.5'
                    }}>
                      {grade.feedback}
                    </div>
                  </div>
                </Col>
              </Row>
              
              {/* Grade Components */}
              <Divider orientation="left">分项成绩</Divider>
              <Row gutter={16}>
                {grade.components.map((component, index) => (
                  <Col span={6} key={index}>
                    <Card size="small">
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 500, marginBottom: 4 }}>{component.name}</div>
                        <div style={{ fontSize: '18px', fontWeight: 'bold', color: getGradeColor(component.score) }}>
                          {component.score}/{component.maxScore}
                        </div>
                        <div style={{ fontSize: '12px', color: '#666' }}>权重：{component.weight}%</div>
                        {component.feedback && (
                          <div style={{ fontSize: '11px', color: '#999', marginTop: 4 }}>
                            {component.feedback}
                          </div>
                        )}
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          )}

          {/* Achievements List */}
          <Card title="成果作品">
            {achievements.length > 0 ? (
              <List
                grid={{ gutter: 16, column: 2 }}
                dataSource={achievements}
                renderItem={(achievement) => (
                  <List.Item>
                    <Card
                      hoverable
                      actions={[
                        <Button
                          type="text"
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() => handleView(achievement)}
                        >
                          查看
                        </Button>,
                        achievement.file && (
                          <Button type="text" size="small" icon={<DownloadOutlined />}>
                            下载
                          </Button>
                        ),
                        <Button type="text" size="small">
                          {achievement.isPublic ? '公开' : '私密'}
                        </Button>,
                      ].filter(Boolean)}
                    >
                      <Card.Meta
                        avatar={
                          <Badge count={achievement.grade || 0} offset={[10, 10]} showZero={false}>
                            <Avatar
                              size={48}
                              icon={getTypeIcon(achievement.type)}
                              style={{ backgroundColor: getTypeColor(achievement.type) }}
                            />
                          </Badge>
                        }
                        title={
                          <div>
                            <div style={{ fontWeight: 500, marginBottom: 4 }}>
                              {achievement.title}
                            </div>
                            <Space size="small">
                              <Tag color={getTypeColor(achievement.type)}>
                                {getTypeText(achievement.type)}
                              </Tag>
                              {achievement.grade && (
                                <Tag color={getGradeColor(achievement.grade)}>
                                  {achievement.grade}分
                                </Tag>
                              )}
                            </Space>
                          </div>
                        }
                        description={
                          <div>
                            <Paragraph
                              ellipsis={{ rows: 2, expandable: false }}
                              style={{ marginBottom: 8 }}
                            >
                              {achievement.description}
                            </Paragraph>
                            
                            {achievement.file && (
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                <Space size="small">
                                  <FileTextOutlined />
                                  <span>{achievement.file.name}</span>
                                  <span>({formatFileSize(achievement.file.size)})</span>
                                </Space>
                              </div>
                            )}
                            
                            <div style={{ fontSize: '11px', color: '#999', marginTop: 8 }}>
                              {new Date(achievement.createdAt).toLocaleDateString('zh-CN')}
                            </div>
                          </div>
                        }
                      />
                    </Card>
                  </List.Item>
                )}
              />
            ) : (
              <Empty
                description="暂无成果作品"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              >
                <Button type="primary" onClick={handleUpload}>
                  上传首个成果
                </Button>
              </Empty>
            )}
          </Card>
        </Col>

        {/* Sidebar */}
        <Col span={8}>
          {/* Statistics */}
          <Card title="成果统计" size="small" style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="成果总数"
                  value={achievements.length}
                  prefix={<BookOutlined />}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="平均得分"
                  value={
                    achievements.filter(a => a.grade).length > 0
                      ? Math.round(
                          achievements
                            .filter(a => a.grade)
                            .reduce((sum, a) => sum + (a.grade || 0), 0) /
                          achievements.filter(a => a.grade).length
                        )
                      : 0
                  }
                  prefix={<TrophyOutlined />}
                />
              </Col>
            </Row>
            <Divider style={{ margin: '12px 0' }} />
            {Object.entries(
              achievements.reduce((acc: { [key: string]: number }, ach) => {
                const type = getTypeText(ach.type);
                acc[type] = (acc[type] || 0) + 1;
                return acc;
              }, {})
            ).map(([type, count]) => (
              <div key={type} style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: '12px' }}>{type}</span>
                  <span style={{ fontSize: '12px' }}>{count}</span>
                </div>
                <Progress
                  percent={Math.round((count / achievements.length) * 100)}
                  size="small"
                  showInfo={false}
                />
              </div>
            ))}
          </Card>

          {/* Achievement Timeline */}
          <Card title="成果时间线" size="small">
            <Timeline size="small">
              {achievements
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((achievement) => (
                  <Timeline.Item
                    key={achievement.id}
                    dot={
                      <Avatar
                        size={20}
                        icon={getTypeIcon(achievement.type)}
                        style={{ backgroundColor: getTypeColor(achievement.type) }}
                      />
                    }
                  >
                    <div>
                      <div style={{ fontWeight: 500, fontSize: '13px' }}>
                        {achievement.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#999', marginTop: 2 }}>
                        {new Date(achievement.createdAt).toLocaleDateString('zh-CN')}
                      </div>
                      {achievement.grade && (
                        <Tag size="small" color={getGradeColor(achievement.grade)} style={{ marginTop: 4 }}>
                          {achievement.grade}分
                        </Tag>
                      )}
                    </div>
                  </Timeline.Item>
                ))
              }
            </Timeline>
          </Card>
        </Col>
      </Row>

      {/* Upload Modal */}
      <Modal
        title="上传成果"
        open={uploadModalVisible}
        onCancel={() => setUploadModalVisible(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUploadSubmit}
          initialValues={{
            type: 'report',
            isPublic: false,
          }}
        >
          <Form.Item
            label="成果标题"
            name="title"
            rules={[{ required: true, message: '请输入成果标题' }]}
          >
            <Input placeholder="请输入成果标题" />
          </Form.Item>

          <Form.Item
            label="成果类型"
            name="type"
            rules={[{ required: true, message: '请选择成果类型' }]}
          >
            <select style={{ width: '100%', padding: '4px 8px', border: '1px solid #d9d9d9', borderRadius: '4px' }}>
              <option value="poster">研究海报</option>
              <option value="report">研究报告</option>
              <option value="certificate">获奖证书</option>
              <option value="project">项目作品</option>
              <option value="publication">发表论文</option>
            </select>
          </Form.Item>

          <Form.Item
            label="成果描述"
            name="description"
            rules={[{ required: true, message: '请输入成果描述' }]}
          >
            <TextArea
              placeholder="请详细描述您的成果内容、创新点和价值..."
              rows={4}
            />
          </Form.Item>

          <Form.Item label="文件上传" name="file">
            <Upload
              showUploadList={{ showRemoveIcon: true }}
              beforeUpload={() => false}
              maxCount={1}
            >
              <Button icon={<UploadOutlined />}>选择文件</Button>
            </Upload>
            <div style={{ color: '#666', fontSize: '12px', marginTop: 4 }}>
              支持上传PDF、PPT、Word、图片等格式，单个文件不超过20MB
            </div>
          </Form.Item>

          <Form.Item label="公开设置" name="isPublic" valuePropName="checked">
            <input type="checkbox" /> 允许其他同学查看这个成果
          </Form.Item>

          <Form.Item style={{ textAlign: 'right', marginTop: 24 }}>
            <Space>
              <Button onClick={() => setUploadModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                上传成果
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Achievement Modal */}
      <Modal
        title="成果详情"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalVisible(false)}>
            关闭
          </Button>,
          selectedAchievement?.file && (
            <Button key="download" type="primary" icon={<DownloadOutlined />}>
              下载文件
            </Button>
          ),
        ].filter(Boolean)}
        width={700}
      >
        {selectedAchievement && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Title level={4}>{selectedAchievement.title}</Title>
              <Space>
                <Tag color={getTypeColor(selectedAchievement.type)}>
                  {getTypeText(selectedAchievement.type)}
                </Tag>
                {selectedAchievement.grade && (
                  <Tag color={getGradeColor(selectedAchievement.grade)}>
                    {selectedAchievement.grade}分
                  </Tag>
                )}
                <Tag color={selectedAchievement.isPublic ? 'green' : 'default'}>
                  {selectedAchievement.isPublic ? '公开' : '私密'}
                </Tag>
              </Space>
            </div>
            
            <Card title="成果描述" size="small" style={{ marginBottom: 16 }}>
              <p>{selectedAchievement.description}</p>
            </Card>
            
            {selectedAchievement.file && (
              <Card title="附件信息" size="small" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>{selectedAchievement.file.name}</div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
                      大小：{formatFileSize(selectedAchievement.file.size)} • 
                      上传时间：{new Date(selectedAchievement.file.uploadedAt).toLocaleString('zh-CN')}
                    </div>
                  </div>
                  <Button type="primary" icon={<DownloadOutlined />}>
                    下载
                  </Button>
                </div>
              </Card>
            )}
            
            {selectedAchievement.feedback && (
              <Card title="导师反馈" size="small">
                <div style={{ padding: 8, backgroundColor: '#f5f5f5', borderRadius: 4 }}>
                  {selectedAchievement.feedback}
                </div>
              </Card>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Achievements;