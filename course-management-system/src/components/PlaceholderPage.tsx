import React from 'react';
import { Card, Empty, Typography } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface PlaceholderPageProps {
  title: string;
  description?: string;
}

const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ title, description }) => {
  return (
    <div>
      <Title level={2}>{title}</Title>
      <Card>
        <Empty
          image={<FileTextOutlined style={{ fontSize: 64, color: '#8c8c8c' }} />}
          description={
            <div>
              <Text type="secondary">{description || '该页面正在开发中...'}</Text>
            </div>
          }
        />
      </Card>
    </div>
  );
};

export default PlaceholderPage;