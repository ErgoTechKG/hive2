import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, Select, message, Tabs } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';
import { LoginCredentials } from '../../types';

const { Option } = Select;
const { TabPane } = Tabs;

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('account');
  const { login } = useAuth();
  const [form] = Form.useForm();

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const credentials: LoginCredentials = {
        username: values.username,
        password: values.password,
        rememberMe: values.remember,
      };
      await login(credentials);
    } catch (error) {
      // Error is handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  // Demo quick login for different roles
  const quickLogin = (role: string) => {
    const demoAccounts = {
      professor: { username: 'professor_demo', password: 'demo123' },
      student: { username: 'student_demo', password: 'demo123' },
      secretary: { username: 'secretary_demo', password: 'demo123' },
      leader: { username: 'leader_demo', password: 'demo123' },
    };

    const account = demoAccounts[role as keyof typeof demoAccounts];
    if (account) {
      form.setFieldsValue({
        username: account.username,
        password: account.password,
        remember: true,
      });
      form.submit();
    }
  };

  return (
    <div>
      <h2 style={{ textAlign: 'center', marginBottom: 24 }}>用户登录</h2>
      
      <Tabs activeKey={activeTab} onChange={setActiveTab} centered>
        <TabPane tab="账号密码登录" key="account">
          <Form
            form={form}
            name="login"
            onFinish={handleSubmit}
            size="large"
            autoComplete="off"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名！' }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="用户名"
                autoComplete="username"
              />
            </Form.Item>
            
            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码！' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="密码"
                autoComplete="current-password"
              />
            </Form.Item>
            
            <Form.Item>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>记住我</Checkbox>
              </Form.Item>
              <a style={{ float: 'right' }} href="#forgot">
                忘记密码？
              </a>
            </Form.Item>
            
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
              >
                登录
              </Button>
            </Form.Item>
          </Form>
        </TabPane>
        
        <TabPane tab="手机号登录" key="mobile" disabled>
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
            手机号登录功能开发中...
          </div>
        </TabPane>
      </Tabs>

      {/* Demo quick login section */}
      <div style={{ marginTop: 32, borderTop: '1px solid #f0f0f0', paddingTop: 24 }}>
        <p style={{ textAlign: 'center', color: '#8c8c8c', marginBottom: 16 }}>
          快速体验（演示账号）
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <Button onClick={() => quickLogin('professor')} block>
            教授登录
          </Button>
          <Button onClick={() => quickLogin('student')} block>
            学生登录
          </Button>
          <Button onClick={() => quickLogin('secretary')} block>
            秘书登录
          </Button>
          <Button onClick={() => quickLogin('leader')} block>
            领导登录
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Login;