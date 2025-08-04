import React from 'react';
import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Unauthorized: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGoBack = () => {
    if (user) {
      // Navigate to user's dashboard based on role
      switch (user.role) {
        case 'professor':
          navigate('/professor/dashboard');
          break;
        case 'student':
          navigate('/student/dashboard');
          break;
        case 'secretary':
          navigate('/secretary/dashboard');
          break;
        case 'leader':
          navigate('/leader/dashboard');
          break;
        default:
          navigate('/dashboard');
      }
    } else {
      navigate('/login');
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
    }}>
      <Result
        status="403"
        title="403"
        subTitle="抱歉，您没有权限访问此页面。"
        extra={
          <Button type="primary" onClick={handleGoBack}>
            返回首页
          </Button>
        }
      />
    </div>
  );
};

export default Unauthorized;