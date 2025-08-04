import React from 'react';
import { Outlet } from 'react-router-dom';
import { Layout, Row, Col } from 'antd';
import { BookOutlined } from '@ant-design/icons';

const { Content } = Layout;

const AuthLayout: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Content>
        <Row justify="center" align="middle" style={{ minHeight: '100vh' }}>
          <Col xs={22} sm={20} md={16} lg={12} xl={8}>
            <div style={{
              textAlign: 'center',
              marginBottom: 32,
            }}>
              <BookOutlined style={{ fontSize: 48, color: '#1890ff' }} />
              <h1 style={{ 
                fontSize: 32, 
                marginTop: 16,
                marginBottom: 8,
                color: '#001529' 
              }}>
                科研实验班课程管理系统
              </h1>
              <p style={{ 
                fontSize: 16, 
                color: '#595959',
                margin: 0 
              }}>
                华中科技大学机械科学与工程学院
              </p>
            </div>
            <div style={{
              background: '#fff',
              padding: 32,
              borderRadius: 8,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
            }}>
              <Outlet />
            </div>
            <div style={{
              textAlign: 'center',
              marginTop: 24,
              color: '#8c8c8c',
              fontSize: 14,
            }}>
              <p>© 2025 华中科技大学机械科学与工程学院</p>
            </div>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default AuthLayout;