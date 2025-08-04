import React from 'react';
import { Card, Button, Table, Tag, Space, Typography } from 'antd';
import { PlusOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;

const CourseManagement: React.FC = () => {
  const navigate = useNavigate();

  const columns = [
    {
      title: '课程名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '课程类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag color={type === 'lab-rotation' ? 'blue' : 'green'}>
          {type === 'lab-rotation' ? '实验室轮转' : '综合素质评价'}
        </Tag>
      ),
    },
    {
      title: '学生人数',
      dataIndex: 'studentCount',
      key: 'studentCount',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? '进行中' : '已结束'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button 
            type="link" 
            icon={<EyeOutlined />}
            onClick={() => navigate(`/professor/courses/${record.type}/${record.id}`)}
          >
            查看
          </Button>
          <Button type="link" icon={<EditOutlined />}>编辑</Button>
        </Space>
      ),
    },
  ];

  const data = [
    {
      id: '1',
      name: 'AI与机器学习实验室',
      type: 'lab-rotation',
      studentCount: 12,
      status: 'active',
    },
    {
      id: '2',
      name: '机器人技术实验室',
      type: 'lab-rotation',
      studentCount: 8,
      status: 'active',
    },
    {
      id: '3',
      name: '2025年春季综合素质评价',
      type: 'comprehensive-eval',
      studentCount: 45,
      status: 'active',
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <Title level={2}>课程管理</Title>
        <Button type="primary" icon={<PlusOutlined />}>
          创建新课程
        </Button>
      </div>
      
      <Card>
        <Table 
          columns={columns} 
          dataSource={data} 
          rowKey="id"
        />
      </Card>
    </div>
  );
};

export default CourseManagement;