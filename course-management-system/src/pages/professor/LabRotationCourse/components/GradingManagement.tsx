import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Space,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Row,
  Col,
  Typography,
  Progress,
  Statistic,
  Tag,
  Tabs,
  List,
  Avatar,
  Divider,
  Switch,
  Alert,
} from 'antd';
import {
  EditOutlined,
  EyeOutlined,
  TrophyOutlined,
  BarChartOutlined,
  UserOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExportOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { Grade, GradeComponent, LabRotationCourse } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

interface GradingManagementProps {
  courseId: string;
  course: LabRotationCourse;
}

const GradingManagement: React.FC<GradingManagementProps> = ({ courseId, course }) => {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [activeTab, setActiveTab] = useState('grades');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchGrades();
  }, [courseId]);

  const fetchGrades = async () => {
    try {
      setLoading(true);
      const gradesData = await labRotationService.getGrades(courseId);
      setGrades(gradesData);
    } catch (error) {
      message.error('获取成绩列表失败');
      console.error('Failed to fetch grades:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (grade: Grade) => {
    setEditingGrade(grade);
    setModalVisible(true);
    
    // Convert grade components to form fields
    const componentFields: any = {};
    grade.components.forEach((component, index) => {
      componentFields[`component_${index}_name`] = component.name;
      componentFields[`component_${index}_score`] = component.score;
      componentFields[`component_${index}_maxScore`] = component.maxScore;
      componentFields[`component_${index}_weight`] = component.weight;
      componentFields[`component_${index}_feedback`] = component.feedback;
    });
    
    form.setFieldsValue({
      finalGrade: grade.finalGrade,
      letterGrade: grade.letterGrade,
      feedback: grade.feedback,
      isPublished: grade.isPublished,
      ...componentFields,
    });
  };

  const handleSubmit = async (values: any) => {
    if (!editingGrade) return;

    try {
      // Convert form values back to grade components
      const components: GradeComponent[] = [];
      let index = 0;
      while (values[`component_${index}_name`]) {
        components.push({
          name: values[`component_${index}_name`],
          score: values[`component_${index}_score`],
          maxScore: values[`component_${index}_maxScore`],
          weight: values[`component_${index}_weight`],
          feedback: values[`component_${index}_feedback`],
        });
        index++;
      }

      const gradeData = {
        components,
        finalGrade: values.finalGrade,
        letterGrade: values.letterGrade,
        feedback: values.feedback,
        isPublished: values.isPublished,
        gradedBy: '1', // Current professor ID
        gradedAt: new Date(),
      };

      await labRotationService.updateGrade(editingGrade.id, gradeData);
      message.success('更新成绩成功');
      setModalVisible(false);
      fetchGrades();
    } catch (error) {
      message.error('更新成绩失败');
      console.error('Failed to update grade:', error);
    }
  };

  const getLetterGradeColor = (letterGrade: string) => {
    const colors: { [key: string]: string } = {
      'A+': '#52c41a',
      'A': '#52c41a',
      'A-': '#73d13d',
      'B+': '#faad14',
      'B': '#faad14',
      'B-': '#faad14',
      'C+': '#fa8c16',
      'C': '#fa8c16',
      'C-': '#fa8c16',
      'D': '#ff4d4f',
      'F': '#ff4d4f',
    };
    return colors[letterGrade] || '#d9d9d9';
  };

  const getGradeStatistics = () => {
    const total = grades.length;
    const published = grades.filter(g => g.isPublished).length;
    const pending = total - published;
    const averageGrade = grades.length > 0 
      ? grades.reduce((sum, grade) => sum + grade.finalGrade, 0) / grades.length 
      : 0;
    
    const gradeDistribution = grades.reduce((acc: { [key: string]: number }, grade) => {
      const letter = grade.letterGrade;
      acc[letter] = (acc[letter] || 0) + 1;
      return acc;
    }, {});

    return { total, published, pending, averageGrade, gradeDistribution };
  };

  const stats = getGradeStatistics();

  const gradeColumns: ColumnsType<Grade> = [
    {
      title: '学生信息',
      key: 'student',
      render: (record: Grade) => (
        <div>
          <div style={{ fontWeight: 500 }}>学生 {record.studentId}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            项目 {record.projectId}
          </Text>
        </div>
      ),
    },
    {
      title: '最终成绩',
      dataIndex: 'finalGrade',
      key: 'finalGrade',
      width: 100,
      render: (grade: number) => (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{grade}</div>
        </div>
      ),
    },
    {
      title: '等级',
      dataIndex: 'letterGrade',
      key: 'letterGrade',
      width: 80,
      render: (letterGrade: string) => (
        <Tag color={getLetterGradeColor(letterGrade)} style={{ fontWeight: 'bold' }}>
          {letterGrade}
        </Tag>
      ),
    },
    {
      title: '评分时间',
      dataIndex: 'gradedAt',
      key: 'gradedAt',
      width: 120,
      render: (date: Date) => date ? new Date(date).toLocaleDateString('zh-CN') : '-',
    },
    {
      title: '状态',
      dataIndex: 'isPublished',
      key: 'isPublished',
      width: 80,
      render: (isPublished: boolean) => (
        <Tag color={isPublished ? 'green' : 'orange'}>
          {isPublished ? '已发布' : '草稿'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (record: Grade) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
        </Space>
      ),
    },
  ];

  // Mock data for demonstration
  useEffect(() => {
    if (grades.length === 0) {
      setGrades([
        {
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
          gradedAt: new Date('2024-08-01'),
          isPublished: true,
        },
        {
          id: 'grade-2',
          studentId: 'student-2',
          courseId: courseId,
          projectId: 'project-2',
          components: [
            {
              name: '文献调研',
              score: 78,
              maxScore: 100,
              weight: 20,
              feedback: '调研范围可以更广',
            },
            {
              name: '实验设计',
              score: 82,
              maxScore: 100,
              weight: 30,
              feedback: '基本合理',
            },
            {
              name: '实验执行',
              score: 85,
              maxScore: 100,
              weight: 25,
              feedback: '执行认真',
            },
            {
              name: '报告撰写',
              score: 80,
              maxScore: 100,
              weight: 25,
              feedback: '报告结构清晰',
            },
          ],
          finalGrade: 81,
          letterGrade: 'B+',
          feedback: '表现良好，建议在理论分析深度方面进一步加强。',
          gradedBy: '1',
          gradedAt: new Date('2024-08-02'),
          isPublished: false,
        },
      ]);
    }
  }, [courseId]);

  return (
    <div>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>成绩管理</Title>
          <Text type="secondary">管理学生成绩和评价</Text>
        </Col>
        <Col>
          <Space>
            <Button icon={<ExportOutlined />}>导出成绩单</Button>
          </Space>
        </Col>
      </Row>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="成绩列表" key="grades">
          {/* Statistics */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card>
                <Statistic
                  title="总人数"
                  value={stats.total}
                  prefix={<UserOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="已发布"
                  value={stats.published}
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="待发布"
                  value={stats.pending}
                  prefix={<ClockCircleOutlined />}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="平均分"
                  value={stats.averageGrade.toFixed(1)}
                  prefix={<TrophyOutlined />}
                />
              </Card>
            </Col>
          </Row>

          {/* Grades Table */}
          <Card>
            <Table
              dataSource={grades}
              columns={gradeColumns}
              loading={loading}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showTotal: (total) => `共 ${total} 个成绩`,
              }}
            />
          </Card>
        </TabPane>

        <TabPane tab="成绩分析" key="analysis">
          <Row gutter={24}>
            <Col span={12}>
              <Card title="成绩分布">
                <List
                  dataSource={Object.entries(stats.gradeDistribution).sort()}
                  renderItem={([grade, count]) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <Tag color={getLetterGradeColor(grade)} style={{ fontWeight: 'bold' }}>
                            {grade}
                          </Tag>
                        }
                        title={`${count} 人`}
                        description={
                          <Progress 
                            percent={stats.total > 0 ? Math.round((count / stats.total) * 100) : 0} 
                            size="small"
                            format={(percent) => `${percent}%`}
                          />
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card title="评分进度">
                <div style={{ marginBottom: 16 }}>
                  <Text>评分完成度</Text>
                  <Progress 
                    percent={stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0}
                    strokeColor="#52c41a"
                  />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <Text>班级平均分</Text>
                  <Progress 
                    percent={Math.round(stats.averageGrade)}
                    strokeColor="#1890ff"
                    format={(percent) => `${stats.averageGrade.toFixed(1)}分`}
                  />
                </div>
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>

      {/* Edit Grade Modal */}
      <Modal
        title="编辑成绩"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        {editingGrade && (
          <div>
            <Alert
              message={`学生：学生 ${editingGrade.studentId} | 项目：项目 ${editingGrade.projectId}`}
              type="info"
              style={{ marginBottom: 16 }}
            />
            
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
            >
              {/* Grade Components */}
              <Card title="评分细项" size="small" style={{ marginBottom: 16 }}>
                {editingGrade.components.map((component, index) => (
                  <div key={index} style={{ marginBottom: 16 }}>
                    <Row gutter={16}>
                      <Col span={6}>
                        <Form.Item
                          label={index === 0 ? '评分项目' : ''}
                          name={`component_${index}_name`}
                          rules={[{ required: true, message: '请输入评分项目' }]}
                        >
                          <Input placeholder="评分项目" />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          label={index === 0 ? '得分' : ''}
                          name={`component_${index}_score`}
                          rules={[{ required: true, message: '请输入得分' }]}
                        >
                          <InputNumber min={0} max={100} placeholder="得分" style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          label={index === 0 ? '满分' : ''}
                          name={`component_${index}_maxScore`}
                          rules={[{ required: true, message: '请输入满分' }]}
                        >
                          <InputNumber min={1} max={100} placeholder="满分" style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          label={index === 0 ? '权重(%)' : ''}
                          name={`component_${index}_weight`}
                          rules={[{ required: true, message: '请输入权重' }]}
                        >
                          <InputNumber min={1} max={100} placeholder="权重" style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item
                          label={index === 0 ? '评语' : ''}
                          name={`component_${index}_feedback`}
                        >
                          <Input placeholder="评语" />
                        </Form.Item>
                      </Col>
                    </Row>
                    {index < editingGrade.components.length - 1 && <Divider style={{ margin: '8px 0' }} />}
                  </div>
                ))}
              </Card>

              {/* Final Grade */}
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    label="最终成绩"
                    name="finalGrade"
                    rules={[{ required: true, message: '请输入最终成绩' }]}
                  >
                    <InputNumber min={0} max={100} placeholder="最终成绩" style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    label="等级"
                    name="letterGrade"
                    rules={[{ required: true, message: '请选择等级' }]}
                  >
                    <Select placeholder="选择等级">
                      <Option value="A+">A+</Option>
                      <Option value="A">A</Option>
                      <Option value="A-">A-</Option>
                      <Option value="B+">B+</Option>
                      <Option value="B">B</Option>
                      <Option value="B-">B-</Option>
                      <Option value="C+">C+</Option>
                      <Option value="C">C</Option>
                      <Option value="C-">C-</Option>
                      <Option value="D">D</Option>
                      <Option value="F">F</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item label="发布状态" name="isPublished" valuePropName="checked">
                    <Switch checkedChildren="已发布" unCheckedChildren="草稿" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="总体评语" name="feedback">
                <TextArea
                  placeholder="请输入对学生的总体评价和建议"
                  rows={4}
                />
              </Form.Item>

              <Divider />

              <Form.Item style={{ textAlign: 'right' }}>
                <Space>
                  <Button onClick={() => setModalVisible(false)}>取消</Button>
                  <Button type="primary" htmlType="submit">
                    保存成绩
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

export default GradingManagement;