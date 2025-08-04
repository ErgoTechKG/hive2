import React, { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Switch,
  Select,
  InputNumber,
  Button,
  Space,
  Row,
  Col,
  Typography,
  Divider,
  message,
  Modal,
  Alert,
  List,
  Tag,
  Popconfirm,
} from 'antd';
import {
  SaveOutlined,
  PlusOutlined,
  DeleteOutlined,
  SettingOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { LabRotationCourse, CourseSettings as CourseSettingsType, CustomField } from '../../../../types/labRotation';
import labRotationService from '../../../../services/labRotationService';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface CourseSettingsProps {
  course: LabRotationCourse;
  onUpdate: () => void;
}

const CourseSettings: React.FC<CourseSettingsProps> = ({ course, onUpdate }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [customFieldModalVisible, setCustomFieldModalVisible] = useState(false);
  const [editingField, setEditingField] = useState<CustomField | null>(null);
  const [customFieldForm] = Form.useForm();
  const [customFields, setCustomFields] = useState<CustomField[]>(course.settings?.customFields || []);

  const handleSave = async (values: any) => {
    try {
      setLoading(true);
      
      const updatedSettings: CourseSettingsType = {
        ...values,
        customFields: customFields,
      };
      
      await labRotationService.updateCourse(course.id, {
        settings: updatedSettings,
      });
      
      message.success('保存设置成功');
      onUpdate();
    } catch (error) {
      message.error('保存设置失败');
      console.error('Failed to save settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomField = () => {
    setEditingField(null);
    setCustomFieldModalVisible(true);
    customFieldForm.resetFields();
  };

  const handleEditCustomField = (field: CustomField) => {
    setEditingField(field);
    setCustomFieldModalVisible(true);
    customFieldForm.setFieldsValue(field);
  };

  const handleDeleteCustomField = (fieldId: string) => {
    setCustomFields(prev => prev.filter(field => field.id !== fieldId));
  };

  const handleCustomFieldSubmit = (values: Omit<CustomField, 'id'>) => {
    if (editingField) {
      // Edit existing field
      setCustomFields(prev => 
        prev.map(field => 
          field.id === editingField.id 
            ? { ...field, ...values }
            : field
        )
      );
    } else {
      // Add new field
      const newField: CustomField = {
        ...values,
        id: `field_${Date.now()}`,
      };
      setCustomFields(prev => [...prev, newField]);
    }
    setCustomFieldModalVisible(false);
  };

  const getFieldTypeText = (type: string) => {
    const types: { [key: string]: string } = {
      text: '单行文本',
      textarea: '多行文本',
      select: '单选下拉',
      multiselect: '多选下拉',
      file: '文件上传',
    };
    return types[type] || type;
  };

  return (
    <div>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>课程设置</Title>
          <Text type="secondary">配置课程参数和规则</Text>
        </Col>
      </Row>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={{
          ...course.settings,
          allowMultipleProjects: course.settings?.allowMultipleProjects ?? false,
          enableAutoMatching: course.settings?.enableAutoMatching ?? true,
          requireMotivationLetter: course.settings?.requireMotivationLetter ?? true,
          enableInterviews: course.settings?.enableInterviews ?? false,
          maxPreferences: course.settings?.maxPreferences ?? 3,
          matchingAlgorithm: course.settings?.matchingAlgorithm ?? 'preference',
        }}
      >
        {/* Basic Settings */}
        <Card title="基本设置" style={{ marginBottom: 24 }}>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="最大志愿数"
                name="maxPreferences"
                tooltip="学生可以选择的最大项目志愿数量"
                rules={[{ required: true, message: '请输入最大志愿数' }]}
              >
                <InputNumber min={1} max={10} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="匹配算法"
                name="matchingAlgorithm"
                tooltip="用于自动匹配学生和项目的算法"
                rules={[{ required: true, message: '请选择匹配算法' }]}
              >
                <Select>
                  <Option value="preference">志愿优先</Option>
                  <Option value="gpa">成绩优先</Option>
                  <Option value="lottery">随机抽签</Option>
                  <Option value="custom">自定义算法</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Application Settings */}
        <Card title="申请设置" style={{ marginBottom: 24 }}>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="允许申请多个项目"
                name="allowMultipleProjects"
                valuePropName="checked"
                tooltip="学生是否可以同时申请多个项目"
              >
                <Switch />
              </Form.Item>
              
              <Form.Item
                label="要求动机信"
                name="requireMotivationLetter"
                valuePropName="checked"
                tooltip="学生申请时是否必须提交动机信"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="启用面试环节"
                name="enableInterviews"
                valuePropName="checked"
                tooltip="是否在申请流程中包含面试环节"
              >
                <Switch />
              </Form.Item>
              
              <Form.Item
                label="启用自动匹配"
                name="enableAutoMatching"
                valuePropName="checked"
                tooltip="是否使用算法自动匹配学生和项目"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Custom Fields */}
        <Card 
          title="自定义字段" 
          style={{ marginBottom: 24 }}
          extra={
            <Button 
              type="primary" 
              size="small" 
              icon={<PlusOutlined />}
              onClick={handleAddCustomField}
            >
              添加字段
            </Button>
          }
        >
          {customFields.length > 0 ? (
            <List
              dataSource={customFields}
              renderItem={(field) => (
                <List.Item
                  actions={[
                    <Button
                      type="text"
                      size="small"
                      onClick={() => handleEditCustomField(field)}
                    >
                      编辑
                    </Button>,
                    <Popconfirm
                      title="确定要删除这个字段吗？"
                      onConfirm={() => handleDeleteCustomField(field.id)}
                    >
                      <Button type="text" size="small" danger>
                        删除
                      </Button>
                    </Popconfirm>,
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <Space>
                        <span>{field.name}</span>
                        <Tag color="blue">{getFieldTypeText(field.type)}</Tag>
                        {field.required && <Tag color="red">必填</Tag>}
                      </Space>
                    }
                    description={field.description}
                  />
                </List.Item>
              )}
            />
          ) : (
            <div style={{ textAlign: 'center', color: '#999', padding: '20px 0' }}>
              暂无自定义字段
            </div>
          )}
        </Card>

        {/* Advanced Settings */}
        <Card title="高级设置" style={{ marginBottom: 24 }}>
          <Alert
            message="警告"
            description="以下设置会影响课程的核心功能，请谨慎修改。"
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
          
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item
                label="课程描述模板"
                name="descriptionTemplate"
                tooltip="新项目创建时使用的默认描述模板"
              >
                <TextArea
                  placeholder="请输入课程描述模板..."
                  rows={4}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Save Button */}
        <Card>
          <Form.Item style={{ textAlign: 'right', margin: 0 }}>
            <Space>
              <Button onClick={() => form.resetFields()}>
                重置
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                icon={<SaveOutlined />}
              >
                保存设置
              </Button>
            </Space>
          </Form.Item>
        </Card>
      </Form>

      {/* Custom Field Modal */}
      <Modal
        title={editingField ? '编辑自定义字段' : '添加自定义字段'}
        open={customFieldModalVisible}
        onCancel={() => setCustomFieldModalVisible(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={customFieldForm}
          layout="vertical"
          onFinish={handleCustomFieldSubmit}
          initialValues={{
            type: 'text',
            required: false,
          }}
        >
          <Form.Item
            label="字段名称"
            name="name"
            rules={[{ required: true, message: '请输入字段名称' }]}
          >
            <Input placeholder="请输入字段名称" />
          </Form.Item>

          <Form.Item
            label="字段类型"
            name="type"
            rules={[{ required: true, message: '请选择字段类型' }]}
          >
            <Select placeholder="选择字段类型">
              <Option value="text">单行文本</Option>
              <Option value="textarea">多行文本</Option>
              <Option value="select">单选下拉</Option>
              <Option value="multiselect">多选下拉</Option>
              <Option value="file">文件上传</Option>
            </Select>
          </Form.Item>

          <Form.Item label="字段描述" name="description">
            <TextArea
              placeholder="字段描述（可选）"
              rows={2}
            />
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => 
              prevValues.type !== currentValues.type
            }
          >
            {({ getFieldValue }) => {
              const type = getFieldValue('type');
              return (type === 'select' || type === 'multiselect') ? (
                <Form.Item
                  label="选项列表"
                  name="options"
                  rules={[{ required: true, message: '请输入选项列表' }]}
                >
                  <Select
                    mode="tags"
                    placeholder="输入选项，按回车键添加"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              ) : null;
            }}
          </Form.Item>

          <Form.Item label="必填字段" name="required" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Divider />

          <Form.Item style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setCustomFieldModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingField ? '更新字段' : '添加字段'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CourseSettings;