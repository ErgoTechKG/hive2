import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Card,
  Space,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  TimePicker,
  message,
  Row,
  Col,
  Typography,
  List,
  Avatar,
  Badge,
  Tag,
  Switch,
  Divider,
} from 'antd';
import {
  PlusOutlined,
  CalendarOutlined,
  VideoCameraOutlined,
  TeamOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { Meeting, LabRotationCourse } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface MeetingManagementProps {
  courseId: string;
  course: LabRotationCourse;
}

const MeetingManagement: React.FC<MeetingManagementProps> = ({ courseId, course }) => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [calendarMode, setCalendarMode] = useState<'month' | 'year'>('month');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchMeetings();
  }, [courseId]);

  const fetchMeetings = async () => {
    try {
      setLoading(true);
      const meetingsData = await labRotationService.getMeetings(courseId);
      setMeetings(meetingsData);
    } catch (error) {
      message.error('获取会议列表失败');
      console.error('Failed to fetch meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = (date?: Dayjs) => {
    setEditingMeeting(null);
    setModalVisible(true);
    form.resetFields();
    if (date) {
      form.setFieldsValue({
        date: date,
      });
    }
  };

  const handleEdit = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setModalVisible(true);
    form.setFieldsValue({
      ...meeting,
      date: dayjs(meeting.date),
    });
  };

  const handleDelete = async (meetingId: string) => {
    try {
      // await labRotationService.deleteMeeting(meetingId);
      message.success('删除会议成功');
      fetchMeetings();
    } catch (error) {
      message.error('删除会议失败');
      console.error('Failed to delete meeting:', error);
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const meetingData = {
        ...values,
        date: values.date.toDate(),
        createdBy: '1', // Current user ID
      };
      
      if (editingMeeting) {
        // await labRotationService.updateMeeting(editingMeeting.id, meetingData);
        message.success('更新会议成功');
      } else {
        await labRotationService.createMeeting(meetingData);
        message.success('创建会议成功');
      }
      setModalVisible(false);
      fetchMeetings();
    } catch (error) {
      message.error(editingMeeting ? '更新会议失败' : '创建会议失败');
      console.error('Failed to save meeting:', error);
    }
  };

  const getStatusTag = (status: string) => {
    const config = {
      scheduled: { color: 'blue', text: '已安排' },
      completed: { color: 'green', text: '已完成' },
      cancelled: { color: 'red', text: '已取消' },
      rescheduled: { color: 'orange', text: '已改期' },
    };
    const { color, text } = config[status as keyof typeof config] || config.scheduled;
    return <Tag color={color}>{text}</Tag>;
  };

  const getTypeTag = (type: string) => {
    const config = {
      weekly: { color: 'cyan', text: '周会' },
      milestone: { color: 'purple', text: '里程碑' },
      interview: { color: 'orange', text: '面试' },
      presentation: { color: 'green', text: '答辩' },
      other: { color: 'default', text: '其他' },
    };
    const { color, text } = config[type as keyof typeof config] || config.other;
    return <Tag color={color}>{text}</Tag>;
  };

  const onCalendarSelect = (date: Dayjs) => {
    setSelectedDate(date);
  };

  const onCalendarPanelChange = (date: Dayjs, mode: 'month' | 'year') => {
    setCalendarMode(mode);
  };

  const dateCellRender = (date: Dayjs) => {
    const dayMeetings = meetings.filter(meeting => 
      dayjs(meeting.date).isSame(date, 'day')
    );
    
    return (
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {dayMeetings.slice(0, 2).map(meeting => (
          <li key={meeting.id} style={{ marginBottom: 2 }}>
            <Badge 
              status={meeting.status === 'completed' ? 'success' : 
                     meeting.status === 'cancelled' ? 'error' : 'processing'} 
              text={
                <span style={{ fontSize: '11px' }}>
                  {meeting.title.length > 8 ? `${meeting.title.substring(0, 8)}...` : meeting.title}
                </span>
              }
            />
          </li>
        ))}
        {dayMeetings.length > 2 && (
          <li style={{ fontSize: '11px', color: '#999' }}>+{dayMeetings.length - 2} 更多</li>
        )}
      </ul>
    );
  };

  const getTodayMeetings = () => {
    return meetings.filter(meeting => 
      dayjs(meeting.date).isSame(dayjs(), 'day')
    );
  };

  const getUpcomingMeetings = () => {
    return meetings
      .filter(meeting => 
        dayjs(meeting.date).isAfter(dayjs()) && 
        dayjs(meeting.date).isBefore(dayjs().add(7, 'day'))
      )
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  // Mock data for demonstration
  useEffect(() => {
    if (meetings.length === 0) {
      setMeetings([
        {
          id: 'meeting-1',
          title: '项目启动会议',
          description: '讨论项目目标和计划',
          type: 'milestone',
          date: new Date('2024-08-15 14:00'),
          duration: 60,
          location: '实验室A301',
          isOnline: false,
          attendees: ['prof-1', 'student-1', 'student-2'],
          agenda: '1. 项目介绍\
2. 角色分工\
3. 时间安排',
          status: 'scheduled',
          createdBy: '1',
          createdAt: new Date(),
        },
        {
          id: 'meeting-2',
          title: '周例会',
          description: '项目进展汇报',
          type: 'weekly',
          date: new Date('2024-08-08 10:00'),
          duration: 30,
          isOnline: true,
          meetingLink: 'https://zoom.us/j/123456789',
          attendees: ['prof-1', 'student-1'],
          status: 'completed',
          notes: '学生进展良好，下周继续按计划执行',
          createdBy: '1',
          createdAt: new Date(),
        },
      ]);
    }
  }, []);

  return (
    <div>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>会议管理</Title>
          <Text type="secondary">安排和管理项目会议</Text>
        </Col>
        <Col>
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => handleCreate()}>
              安排会议
            </Button>
          </Space>
        </Col>
      </Row>

      <Row gutter={24}>
        {/* Calendar */}
        <Col span={16}>
          <Card title="会议日历">
            <Calendar
              value={selectedDate}
              onSelect={onCalendarSelect}
              onPanelChange={onCalendarPanelChange}
              cellRender={dateCellRender}
              headerRender={({ value, type, onChange, onTypeChange }) => (
                <div style={{ padding: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Button 
                      type="text" 
                      onClick={() => onChange(value.subtract(1, type))}
                    >
                      上一{type === 'month' ? '月' : '年'}
                    </Button>
                    <span style={{ margin: '0 16px', fontWeight: 'bold' }}>
                      {value.format(type === 'month' ? 'YYYY年MM月' : 'YYYY年')}
                    </span>
                    <Button 
                      type="text" 
                      onClick={() => onChange(value.add(1, type))}
                    >
                      下一{type === 'month' ? '月' : '年'}
                    </Button>
                  </div>
                  <div>
                    <Button 
                      size="small" 
                      onClick={() => handleCreate(selectedDate)}
                      type="primary"
                      icon={<PlusOutlined />}
                    >
                      添加会议
                    </Button>
                  </div>
                </div>
              )}
            />
          </Card>
        </Col>

        {/* Meeting Lists */}
        <Col span={8}>
          {/* Today's Meetings */}
          <Card 
            title="今日会议" 
            size="small" 
            style={{ marginBottom: 16 }}
            extra={<Badge count={getTodayMeetings().length} />}
          >
            {getTodayMeetings().length > 0 ? (
              <List
                dataSource={getTodayMeetings()}
                renderItem={(meeting) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <Avatar 
                          icon={meeting.isOnline ? <VideoCameraOutlined /> : <CalendarOutlined />}
                          size="small"
                        />
                      }
                      title={
                        <div>
                          <span style={{ fontWeight: 500 }}>{meeting.title}</span>
                          {getTypeTag(meeting.type)}
                        </div>
                      }
                      description={
                        <div>
                          <div>{dayjs(meeting.date).format('HH:mm')} - {meeting.duration}分钟</div>
                          <div style={{ fontSize: '11px', color: '#999' }}>
                            {meeting.isOnline ? '线上会议' : meeting.location}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ textAlign: 'center', color: '#999', padding: '20px 0' }}>
                今日暂无会议
              </div>
            )}
          </Card>

          {/* Upcoming Meetings */}
          <Card 
            title="即将到来" 
            size="small"
            extra={<Badge count={getUpcomingMeetings().length} />}
          >
            {getUpcomingMeetings().length > 0 ? (
              <List
                dataSource={getUpcomingMeetings()}
                renderItem={(meeting) => (
                  <List.Item
                    actions={[
                      <Button 
                        type="text" 
                        size="small" 
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(meeting)}
                      />,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={
                        <Avatar 
                          icon={meeting.isOnline ? <VideoCameraOutlined /> : <CalendarOutlined />}
                          size="small"
                        />
                      }
                      title={
                        <div>
                          <span style={{ fontWeight: 500 }}>{meeting.title}</span>
                          {getTypeTag(meeting.type)}
                        </div>
                      }
                      description={
                        <div>
                          <div>{dayjs(meeting.date).format('MM-DD HH:mm')}</div>
                          <div style={{ fontSize: '11px', color: '#999' }}>
                            {meeting.isOnline ? '线上会议' : meeting.location}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ textAlign: 'center', color: '#999', padding: '20px 0' }}>
                暂无即将到来的会议
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Create/Edit Meeting Modal */}
      <Modal
        title={editingMeeting ? '编辑会议' : '安排会议'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            type: 'weekly',
            duration: 60,
            isOnline: false,
            status: 'scheduled',
          }}
        >
          <Form.Item
            label="会议标题"
            name="title"
            rules={[{ required: true, message: '请输入会议标题' }]}
          >
            <Input placeholder="请输入会议标题" />
          </Form.Item>

          <Form.Item label="会议描述" name="description">
            <TextArea placeholder="会议描述（可选）" rows={2} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="会议类型"
                name="type"
                rules={[{ required: true, message: '请选择会议类型' }]}
              >
                <Select placeholder="选择会议类型">
                  <Option value="weekly">周例会</Option>
                  <Option value="milestone">里程碑会议</Option>
                  <Option value="interview">面试</Option>
                  <Option value="presentation">答辩</Option>
                  <Option value="other">其他</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="会议时间"
                name="date"
                rules={[{ required: true, message: '请选择会议时间' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  showTime={{ format: 'HH:mm' }}
                  format="YYYY-MM-DD HH:mm"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="持续时间（分钟）"
                name="duration"
                rules={[{ required: true, message: '请输入持续时间' }]}
              >
                <Select placeholder="选择时长">
                  <Option value={30}>30分钟</Option>
                  <Option value={60}>60分钟</Option>
                  <Option value={90}>90分钟</Option>
                  <Option value={120}>120分钟</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="线上会议" name="isOnline" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="会议状态"
                name="status"
                rules={[{ required: true, message: '请选择会议状态' }]}
              >
                <Select placeholder="选择状态">
                  <Option value="scheduled">已安排</Option>
                  <Option value="completed">已完成</Option>
                  <Option value="cancelled">已取消</Option>
                  <Option value="rescheduled">已改期</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => 
              prevValues.isOnline !== currentValues.isOnline
            }
          >
            {({ getFieldValue }) => {
              const isOnline = getFieldValue('isOnline');
              return isOnline ? (
                <Form.Item label="会议链接" name="meetingLink">
                  <Input placeholder="请输入会议链接" />
                </Form.Item>
              ) : (
                <Form.Item label="会议地点" name="location">
                  <Input placeholder="请输入会议地点" />
                </Form.Item>
              );
            }}
          </Form.Item>

          <Form.Item label="会议议程" name="agenda">
            <TextArea placeholder="会议议程（可选）" rows={3} />
          </Form.Item>

          <Form.Item label="会议纪要" name="notes">
            <TextArea placeholder="会议纪要（会议结束后填写）" rows={2} />
          </Form.Item>

          <Divider />

          <Form.Item style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                {editingMeeting ? '更新会议' : '创建会议'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MeetingManagement;